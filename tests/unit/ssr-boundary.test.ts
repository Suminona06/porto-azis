import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC_ROOT = path.resolve(process.cwd(), 'src');

function collectFiles(dir: string, ext: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

function extractFrontmatter(source: string): string {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match?.[1] ?? '';
}

function extractValueImports(source: string): string[] {
  const specifiers: string[] = [];
  const staticImportRe = /^\s*import\s+(?!type\b)(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/gm;
  for (const match of source.matchAll(staticImportRe)) {
    if (match[1]) specifiers.push(match[1]);
  }
  const reExportRe = /^\s*export\s+(?!type\b)[\s\S]*?\s+from\s+['"]([^'"]+)['"]/gm;
  for (const match of source.matchAll(reExportRe)) {
    if (match[1]) specifiers.push(match[1]);
  }
  return specifiers;
}

function resolveLocalModule(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [base, `${base}.ts`, `${base}.mts`, `${base}.js`, `${base}.mjs`, path.join(base, 'index.ts')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

function findGsapImportChain(
  filePath: string,
  source: string,
  visited = new Set<string>(),
): string[] | null {
  if (visited.has(filePath)) return null;
  visited.add(filePath);

  const relFile = path.relative(process.cwd(), filePath);
  for (const specifier of extractValueImports(source)) {
    if (specifier === 'gsap' || specifier.startsWith('gsap/')) {
      return [relFile, specifier];
    }

    const resolved = resolveLocalModule(filePath, specifier);
    if (!resolved || resolved.endsWith('.astro')) continue;

    const childSource = fs.readFileSync(resolved, 'utf8');
    const childChain = findGsapImportChain(resolved, childSource, visited);
    if (childChain) {
      return [relFile, ...childChain];
    }
  }

  return null;
}

describe('Astro SSR frontmatter boundary', () => {
  it('never imports gsap or gsap plugins into server-rendered frontmatter modules', () => {
    const astroFiles = collectFiles(SRC_ROOT, '.astro');
    const violations: string[] = [];

    for (const filePath of astroFiles) {
      const source = fs.readFileSync(filePath, 'utf8');
      const frontmatter = extractFrontmatter(source);
      const chain = findGsapImportChain(filePath, frontmatter);
      if (chain) {
        violations.push(chain.join(' -> '));
      }
    }

    expect(violations).toEqual([]);
  });

  it('bundles sanitize-html, htmlparser2, and all CJS sub-dependencies in Vite SSR noExternal', async () => {
    const configMod = await import('../../astro.config.mjs');
    const noExternal = configMod.default?.vite?.ssr?.noExternal;
    expect(Array.isArray(noExternal)).toBe(true);

    const bundled = new Set<string>(noExternal as string[]);
    const required = new Set<string>(['sanitize-html', 'htmlparser2']);
    const visited = new Set<string>();

    const walkCjsDeps = (pkgName: string) => {
      if (visited.has(pkgName)) return;
      visited.add(pkgName);

      const pkgJsonPath = path.resolve(process.cwd(), 'node_modules', pkgName, 'package.json');
      if (!fs.existsSync(pkgJsonPath)) return;
      const pkg = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8')) as {
        type?: string;
        main?: string;
        dependencies?: Record<string, string>;
      };

      const isEsmOnly = pkg.type === 'module' && !pkg.main?.endsWith('.cjs');
      if (isEsmOnly && pkgName !== 'htmlparser2') return;

      required.add(pkgName);
      for (const dep of Object.keys(pkg.dependencies ?? {})) {
        if (pkgName === 'htmlparser2') continue;
        walkCjsDeps(dep);
      }
    };

    walkCjsDeps('sanitize-html');

    const missing = [...required].filter((pkg) => !bundled.has(pkg));
    expect(missing).toEqual([]);
  });
});
