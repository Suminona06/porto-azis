import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const cssPath = path.resolve(process.cwd(), 'src/styles/global.css');
const contactBannerPath = path.resolve(
  process.cwd(),
  'src/components/portfolio/ContactBanner.astro',
);

const globalCss = fs.readFileSync(cssPath, 'utf8');
const contactBannerSource = fs.readFileSync(contactBannerPath, 'utf8');

function extractMediaBlock(css: string, query: string): string {
  const start = css.indexOf(query);
  if (start === -1) return '';
  const openBrace = css.indexOf('{', start);
  if (openBrace === -1) return '';
  let depth = 0;
  for (let i = openBrace; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1;
    else if (css[i] === '}') {
      depth -= 1;
      if (depth === 0) return css.slice(openBrace + 1, i);
    }
  }
  return '';
}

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

describe('Homepage ContactBanner CTA pill bottom-to-top fill', () => {
  const lightTokens = extractTokenBlock(globalCss, ':root');
  const darkTokens = extractTokenBlock(globalCss, '[data-theme="dark"]');
  const motionBlock = extractMediaBlock(globalCss, '@media (prefers-reduced-motion: no-preference)');
  const reducedMotionBlock = extractMediaBlock(globalCss, '@media (prefers-reduced-motion: reduce)');

  it('uses isolated .cta-fill-pill markup in ContactBanner without touching .button-primary', () => {
    expect(contactBannerSource).toContain('cta-fill-pill');
    expect(contactBannerSource).toContain('cta-fill-layer');
    expect(contactBannerSource).toContain('cta-fill-content');
    expect(contactBannerSource).toContain('cta-fill-arrow');
    expect(contactBannerSource).toContain('overflow-hidden');
    expect(contactBannerSource).toContain('rounded-full');
    expect(contactBannerSource).toContain('isolate');
    expect(contactBannerSource).not.toContain('button-primary');

    expect(globalCss).toContain('.button-primary {');
    expect(globalCss).toContain('.button-primary-arrow {');
  });

  it('defines exact monochrome dark and light CTA tokens with 21:1 contrast', () => {
    expect(darkTokens['--cta-pill-bg']).toBe('#000000');
    expect(darkTokens['--cta-pill-border']).toBe('rgba(255, 255, 255, 0.75)');
    expect(darkTokens['--cta-pill-fill']).toBe('#ffffff');
    expect(darkTokens['--cta-pill-ink-idle']).toBe('#ffffff');
    expect(darkTokens['--cta-pill-ink-active']).toBe('#000000');

    expect(lightTokens['--cta-pill-bg']).toBe('#ffffff');
    expect(lightTokens['--cta-pill-border']).toBe('rgba(0, 0, 0, 0.75)');
    expect(lightTokens['--cta-pill-fill']).toBe('#000000');
    expect(lightTokens['--cta-pill-ink-idle']).toBe('#000000');
    expect(lightTokens['--cta-pill-ink-active']).toBe('#ffffff');

    expect(contrastRatio(darkTokens['--cta-pill-ink-idle'], darkTokens['--cta-pill-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(darkTokens['--cta-pill-ink-active'], darkTokens['--cta-pill-fill'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(lightTokens['--cta-pill-ink-idle'], lightTokens['--cta-pill-bg'])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(lightTokens['--cta-pill-ink-active'], lightTokens['--cta-pill-fill'])).toBeGreaterThanOrEqual(4.5);
  });

  it('implements mix-blend-difference inversion and 350ms fill / 300ms arrow motion', () => {
    expect(globalCss).toMatch(/\.cta-fill-pill\s*\{[^}]*isolation:\s*isolate;/);
    expect(globalCss).toMatch(/\.cta-fill-layer\s*\{[^}]*transform:\s*translateY\(100%\);/);
    expect(globalCss).toMatch(/\.cta-fill-content\s*\{[^}]*color:\s*#ffffff;[^}]*mix-blend-mode:\s*difference;/);

    expect(motionBlock).toContain('350ms cubic-bezier(0.22, 1, 0.36, 1)');
    expect(motionBlock).toContain('transform: translateY(0);');
    expect(motionBlock).toContain('300ms cubic-bezier(0.22, 1, 0.36, 1)');
    expect(motionBlock).toContain('transform: translateX(0.25rem);');
  });

  it('disables fill curtain wipe and arrow translation under prefers-reduced-motion: reduce', () => {
    expect(reducedMotionBlock).toContain('.cta-fill-pill');
    expect(reducedMotionBlock).toContain('.cta-fill-layer');
    expect(reducedMotionBlock).toContain('display: none !important;');
    expect(reducedMotionBlock).toContain('mix-blend-mode: normal !important;');
    expect(reducedMotionBlock).toContain('background-color: var(--cta-pill-fill);');
    expect(reducedMotionBlock).toContain('color: var(--cta-pill-ink-active);');
    expect(reducedMotionBlock).toContain('.cta-fill-pill:hover .cta-fill-arrow');
    expect(reducedMotionBlock).toContain('transform: none !important;');
  });
});
