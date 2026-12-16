import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const cssPath = path.resolve(process.cwd(), 'src/styles/global.css');
const baseLayoutPath = path.resolve(process.cwd(), 'src/layouts/BaseLayout.astro');
const preloaderPath = path.resolve(
  process.cwd(),
  'src/components/portfolio/PreloaderCurtain.astro',
);

const globalCss = fs.readFileSync(cssPath, 'utf8');
const baseLayoutSource = fs.readFileSync(baseLayoutPath, 'utf8');
const preloaderSource = fs.readFileSync(preloaderPath, 'utf8');

function extractTokenBlock(css: string, selector: string): Record<string, string> {
  const pattern = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{([^}]*)\\}`);
  const match = css.match(pattern);
  if (!match) return {};
  const tokens: Record<string, string> = {};
  for (const line of match[1].split(';')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key.startsWith('--') && val) tokens[key] = val;
  }
  return tokens;
}

function hexToLuminance(hex: string): number {
  const normalized = hex.replace('#', '');
  const r = Number.parseInt(normalized.slice(0, 2), 16) / 255;
  const g = Number.parseInt(normalized.slice(2, 4), 16) / 255;
  const b = Number.parseInt(normalized.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const lumA = hexToLuminance(hexA);
  const lumB = hexToLuminance(hexB);
  return (Math.max(lumA, lumB) + 0.05) / (Math.min(lumA, lumB) + 0.05);
}

describe('Theme-aware Preloader & upward curtain transition', () => {
  const lightTokens = extractTokenBlock(globalCss, ':root');
  const darkTokens = extractTokenBlock(globalCss, '[data-theme="dark"]');

  it('defines Light and Dark preloader CSS custom properties with high WCAG contrast', () => {
    expect(lightTokens['--preloader-bg']).toBe('#fafafa');
    expect(lightTokens['--preloader-ink']).toBe('#0a0a0a');
    expect(lightTokens['--preloader-track']).toBe('#e5e5e5');
    expect(lightTokens['--preloader-bar']).toBe('#0a0a0a');
    expect(lightTokens['--preloader-curtain']).toBe('#0a0a0a');

    expect(darkTokens['--preloader-bg']).toBe('#000000');
    expect(darkTokens['--preloader-ink']).toBe('#ffffff');
    expect(darkTokens['--preloader-track']).toBe('#000000');
    expect(darkTokens['--preloader-bar']).toBe('#ffffff');
    expect(darkTokens['--preloader-curtain']).toBe('#ffffff');

    // Light mode contrast (>= 4.5:1)
    expect(
      contrastRatio(lightTokens['--preloader-ink'], lightTokens['--preloader-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--preloader-bar'], lightTokens['--preloader-track']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--preloader-curtain'], lightTokens['--preloader-bg']),
    ).toBeGreaterThanOrEqual(4.5);

    // Dark mode contrast (>= 4.5:1)
    expect(
      contrastRatio(darkTokens['--preloader-ink'], darkTokens['--preloader-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTokens['--preloader-bar'], darkTokens['--preloader-track']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTokens['--preloader-curtain'], darkTokens['--preloader-bg']),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('styles html.preloader-active with theme-aware color-scheme and scrollbar-color', () => {
    expect(globalCss).toContain('html.preloader-active {\n  overscroll-behavior: none;\n  color-scheme: light;\n  scrollbar-color: var(--preloader-bg) var(--preloader-bg);\n}');
    expect(globalCss).toContain('html[data-theme="dark"].preloader-active {\n  color-scheme: dark;\n}');
    expect(globalCss).not.toContain('scrollbar-color: #000000 #000000;');
    expect(globalCss).toContain('background-color: var(--preloader-bg);');
    expect(globalCss).toContain('color: var(--preloader-ink);');
  });

  it('resolves persisted theme in BaseLayout <head> synchronously before adding preloader-active', () => {
    const headStart = baseLayoutSource.indexOf('<head>');
    const headEnd = baseLayoutSource.indexOf('</head>');
    expect(headStart).toBeGreaterThan(-1);
    expect(headEnd).toBeGreaterThan(headStart);

    const headHtml = baseLayoutSource.slice(headStart, headEnd);
    const themeReadIdx = headHtml.indexOf("localStorage.getItem('theme')");
    const setThemeAttrIdx = headHtml.indexOf("root.setAttribute('data-theme', theme)");
    const toggleLightIdx = headHtml.indexOf("root.classList.toggle('light', theme === 'light')");
    const toggleDarkIdx = headHtml.indexOf("root.classList.toggle('dark', theme === 'dark')");
    const preloaderActiveIdx = headHtml.indexOf("document.documentElement.classList.add('preloader-active')");

    expect(themeReadIdx).toBeGreaterThan(-1);
    expect(setThemeAttrIdx).toBeGreaterThan(themeReadIdx);
    expect(toggleLightIdx).toBeGreaterThan(themeReadIdx);
    expect(toggleDarkIdx).toBeGreaterThan(themeReadIdx);
    expect(preloaderActiveIdx).toBeGreaterThan(setThemeAttrIdx);
    expect(preloaderActiveIdx).toBeGreaterThan(toggleLightIdx);

    // Runtime theme toggle also keeps data-theme and light/dark classes in sync
    expect(baseLayoutSource).toContain("document.documentElement.setAttribute('data-theme', resolved)");
    expect(baseLayoutSource).toContain("document.documentElement.classList.toggle('light', resolved === 'light')");
    expect(baseLayoutSource).toContain("document.documentElement.classList.toggle('dark', resolved === 'dark')");
  });

  it('binds PreloaderCurtain markup to theme tokens and syncs active theme synchronously', () => {
    const templateEnd = preloaderSource.indexOf('<script>');
    expect(templateEnd).toBeGreaterThan(0);
    const markup = preloaderSource.slice(0, templateEnd);

    // Zero hardcoded dark-only palette classes in markup
    expect(markup).not.toContain('bg-[#000000]');
    expect(markup).not.toContain('text-[#FFFFFF]');
    expect(markup).not.toContain('bg-[#FFFFFF]');

    // Semantic theme token bindings + 3px track/bar
    expect(markup).toContain('bg-[var(--preloader-bg)]');
    expect(markup).toContain('text-[var(--preloader-ink)]');
    expect(markup).toContain('data-preloader-track');
    expect(markup).toContain('h-[3px]');
    expect(markup).toContain('bg-[var(--preloader-track)]');
    expect(markup).toContain('bg-[var(--preloader-bar)]');
    expect(markup).toContain('bg-[var(--preloader-curtain)]');

    // Synchronous theme detection, reduced-motion bypass, curtain wipe, and completion event
    expect(preloaderSource).toContain('function resolvePreloaderTheme()');
    expect(preloaderSource).toContain("root.getAttribute('data-theme')");
    expect(preloaderSource).toContain("root.classList.contains('light')");
    expect(preloaderSource).toContain("localStorage.getItem('theme')");
    expect(preloaderSource).toContain('syncPreloaderTheme(overlay)');
    expect(preloaderSource).toContain("const LABELS = ['LOADING', 'MEMUAT', '로딩 중'] as const;");
    expect(preloaderSource).toContain('duration: 0.6');
    expect(preloaderSource).toContain('ease: editorialEase');
    expect(preloaderSource).toContain('yPercent: -100');
    expect(preloaderSource).toContain('if (!active || prefersReducedMotion())');
    expect(preloaderSource).toContain("new CustomEvent('azis:preloader-complete')");
  });
});
