import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const cssPath = path.resolve(process.cwd(), 'src/styles/global.css');
const selectedWorkPath = path.resolve(
  process.cwd(),
  'src/components/portfolio/SelectedWorkList.astro',
);
const workPagePath = path.resolve(process.cwd(), 'src/pages/work.astro');
const blogPagePath = path.resolve(process.cwd(), 'src/pages/blog/index.astro');

const globalCss = fs.readFileSync(cssPath, 'utf8');
const selectedWorkSource = fs.readFileSync(selectedWorkPath, 'utf8');
const workPageSource = fs.readFileSync(workPagePath, 'utf8');
const blogPageSource = fs.readFileSync(blogPagePath, 'utf8');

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

describe('Homepage Selected Work mobile 3-tier parity and monochrome tokens', () => {
  const lightTokens = extractTokenBlock(globalCss, ':root');
  const darkTokens = extractTokenBlock(globalCss, '[data-theme="dark"]');

  it('defines exact dark and semantic light mobile work tokens meeting WCAG AA contrast', () => {
    expect(darkTokens['--work-mobile-card-bg']).toBe('#080808');
    expect(darkTokens['--work-mobile-divider']).toBe('#1f1f1f');
    expect(darkTokens['--work-mobile-index']).toBe('#8a8a8a');
    expect(darkTokens['--work-mobile-stack']).toBe('#a3a3a3');
    expect(darkTokens['--work-placeholder-bg']).toBe('#121212');
    expect(darkTokens['--work-placeholder-border']).toBe('#222222');
    expect(darkTokens['--work-placeholder-ink']).toBe('#a3a3a3');

    expect(lightTokens['--work-mobile-card-bg']).toBe('#fafafa');
    expect(lightTokens['--work-mobile-divider']).toBe('rgba(0, 0, 0, 0.12)');
    expect(lightTokens['--work-mobile-index']).toBe('#52525b');
    expect(lightTokens['--work-mobile-stack']).toBe('#3f3f46');
    expect(lightTokens['--work-placeholder-bg']).toBe('#f4f4f5');
    expect(lightTokens['--work-placeholder-border']).toBe('#d4d4d8');
    expect(lightTokens['--work-placeholder-ink']).toBe('#52525b');

    // Dark mode WCAG AA (>= 4.5:1)
    expect(
      contrastRatio(darkTokens['--work-mobile-index'], darkTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTokens['--work-mobile-stack'], darkTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTokens['--text-primary'], darkTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(darkTokens['--work-placeholder-ink'], darkTokens['--work-placeholder-bg']),
    ).toBeGreaterThanOrEqual(4.5);

    // Light mode WCAG AA (>= 4.5:1)
    expect(
      contrastRatio(lightTokens['--work-mobile-index'], lightTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--work-mobile-stack'], lightTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--text-primary'], lightTokens['--work-mobile-card-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--work-placeholder-ink'], lightTokens['--work-placeholder-bg']),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('defines structured .work-placeholder-surface styles with forced-colors support', () => {
    expect(globalCss).toContain('.work-placeholder-surface {');
    expect(globalCss).toContain('background-color: var(--work-placeholder-bg);');
    expect(globalCss).toContain('.work-placeholder-surface::before');
    expect(globalCss).toContain('.work-placeholder-surface::after');
    expect(globalCss).toContain('.work-placeholder-label {');
    expect(globalCss).toContain('.work-placeholder-surface--compact .work-placeholder-label {');
    expect(globalCss).toContain('@media (forced-colors: active)');
  });

  it('refactors homepage SelectedWorkList for 3-tier mobile cards with hideEmptyMobilePlaceholder flag', () => {
    expect(selectedWorkSource).toContain('export const DEFAULT_HIDE_EMPTY_MOBILE_PLACEHOLDER = false;');
    expect(selectedWorkSource).toContain('hideEmptyMobilePlaceholder?: boolean;');
    expect(selectedWorkSource).toContain(
      'hideEmptyMobilePlaceholder = DEFAULT_HIDE_EMPTY_MOBILE_PLACEHOLDER',
    );
    expect(selectedWorkSource).toContain('const showMobileTier3 = hasBanner || !hideEmptyMobilePlaceholder;');

    const splitMarker = '\n  ) : (\n    <section';
    const splitIndex = selectedWorkSource.indexOf(splitMarker);
    expect(splitIndex).toBeGreaterThan(0);
    const homeBranch = selectedWorkSource.slice(splitIndex);

    // Home branch separates mobile card styling from desktop mix-blend-difference curtain
    expect(homeBranch).toContain('data-hide-empty-mobile-placeholder={String(hideEmptyMobilePlaceholder)}');
    expect(homeBranch).toContain('bg-[var(--work-mobile-card-bg)]');
    expect(homeBranch).toContain('border-[var(--work-mobile-divider)]');
    expect(homeBranch).toContain('px-5 py-6');
    expect(homeBranch).toContain('flex min-w-0 items-start justify-between gap-4 md:hidden');
    expect(homeBranch).toContain('text-[var(--work-mobile-index)]');
    expect(homeBranch).toContain('text-[var(--work-mobile-stack)]');
    expect(homeBranch).toContain('text-2xl leading-[1.1] font-bold tracking-[-0.01em] uppercase');
    expect(homeBranch).toContain('sm:text-3xl');
    expect(homeBranch).toContain('class="block md:truncate"');
    expect(homeBranch).not.toContain('class="block truncate"');

    // Tier 3 panoramic banner slot + monochrome placeholder + collapse guard
    expect(homeBranch).toContain('aspect-[16/5]');
    expect(homeBranch).toContain('rounded-none');
    expect(homeBranch).toContain('alt={project.title}');
    expect(homeBranch).toContain('object-cover object-center');
    expect(homeBranch).toContain('[PREVIEW PLACEHOLDER]');
    expect(homeBranch).toContain('data-work-mobile-banner');
    expect(homeBranch).toContain('data-work-mobile-placeholder');

    // Desktop curtain stays hidden on mobile and uses monochrome placeholder when banner_url is absent
    expect(homeBranch).toContain('work-layer pointer-events-none absolute inset-0 z-10 hidden items-center justify-end px-4 md:flex');
    expect(homeBranch).toContain('md:mix-blend-difference');
    expect(homeBranch).toContain('data-work-desktop-placeholder');
  });

  it('gives /work hero generous mobile top clearance and 1:1 3-tier vertical mobile cards in variant="work"', () => {
    expect(workPageSource).toContain('pt-28 pb-14 sm:pt-36 sm:pb-16 lg:pt-44 lg:pb-20');

    const workStart = selectedWorkSource.indexOf('isWorkPage ? (');
    const workEnd = selectedWorkSource.indexOf('\n  ) : (\n    <section');
    expect(workStart).toBeGreaterThan(0);
    expect(workEnd).toBeGreaterThan(workStart);
    const workBranch = selectedWorkSource.slice(workStart, workEnd);

    expect(workBranch).toContain('data-hide-empty-mobile-placeholder={String(hideEmptyMobilePlaceholder)}');
    expect(workBranch).toContain('const showMobileTier3 = hasBanner || !hideEmptyMobilePlaceholder;');
    expect(workBranch).toContain('bg-[var(--work-mobile-card-bg)]');
    expect(workBranch).toContain('border-[var(--work-mobile-divider)]');
    expect(workBranch).toContain('px-5 py-6');

    // Tier 1: index left + wrapping right-aligned tech stack (no mobile truncation)
    expect(workBranch).toContain('flex min-w-0 items-start justify-between gap-4 md:hidden');
    expect(workBranch).toContain('text-[var(--work-mobile-index)]');
    expect(workBranch).toContain('text-[var(--work-mobile-stack)]');
    expect(workBranch).toContain('min-w-0 break-words text-right font-mono-tech text-[11px] leading-snug tracking-[0.06em] uppercase text-[var(--work-mobile-stack)]');

    // Tier 2: full wrapping ALL-CAPS bold title without mobile truncate
    expect(workBranch).toContain('text-2xl leading-[1.1] font-bold tracking-[-0.01em] uppercase');
    expect(workBranch).toContain('sm:text-3xl');
    expect(workBranch).toContain('class="block md:truncate"');
    expect(workBranch).not.toContain('class="block truncate"');

    // Tier 3: panoramic 16:5 banner or structured monochrome placeholder
    expect(workBranch).toContain('data-work-mobile-banner');
    expect(workBranch).toContain('aspect-[16/5]');
    expect(workBranch).toContain('rounded-none');
    expect(workBranch).toContain('alt={project.title}');
    expect(workBranch).toContain('object-cover object-center');
    expect(workBranch).toContain('[PREVIEW PLACEHOLDER]');
    expect(workBranch).toContain('data-work-mobile-placeholder');

    // Desktop curtain stays hidden on mobile
    expect(workBranch).toContain('work-layer pointer-events-none absolute inset-0 z-10 hidden items-center md:flex');
    expect(workBranch).toContain('md:mix-blend-difference');
  });
});

describe('Shared monumental editorial Serif scale (/work & /blog) and seamless desktop /work surface', () => {
  const lightTokens = extractTokenBlock(globalCss, ':root');
  const darkTokens = extractTokenBlock(globalCss, '[data-theme="dark"]');

  it('defines shared .editorial-display-hero, .editorial-hero-index, and .editorial-hero-meta styles and tokens', () => {
    expect(globalCss).toContain('.editorial-display-hero {');
    expect(globalCss).toContain('font-family: var(--font-display);');
    expect(globalCss).toContain('font-size: clamp(2.85rem, 8.4vw, 8rem);');
    expect(globalCss).toContain('line-height: 0.94;');
    expect(globalCss).toContain('letter-spacing: -0.02em;');
    expect(globalCss).toContain('.editorial-display-hero--wide {');
    expect(globalCss).toContain('.editorial-hero-index {');
    expect(globalCss).toContain('color: var(--editorial-hero-index);');
    expect(globalCss).toContain('.editorial-hero-meta {');
    expect(globalCss).toContain('color: var(--editorial-hero-meta);');

    expect(darkTokens['--editorial-hero-index']).toBe('#d4d4d8');
    expect(darkTokens['--editorial-hero-meta']).toBe('#595959');
    expect(lightTokens['--editorial-hero-index']).toBe('#52525b');
    expect(lightTokens['--editorial-hero-meta']).toBe('#52525b');

    expect(
      contrastRatio(lightTokens['--editorial-hero-index'], lightTokens['--bg-primary']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--editorial-hero-meta'], lightTokens['--bg-primary']),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('applies shared monumental display, micro-index, and metadata classes uniformly across /work and /blog', () => {
    expect(workPageSource).toContain('class="editorial-hero-index"');
    expect(workPageSource).toContain('class="editorial-display-hero m-0 text-[var(--text-primary)]"');
    expect(workPageSource).toContain('class="editorial-hero-meta"');
    expect(workPageSource).not.toContain('lg:text-[96px]">\n        <CipherText');

    expect(blogPageSource).toContain('class="editorial-hero-index"');
    expect(blogPageSource).toContain('editorial-display-hero editorial-display-hero--wide');
    expect(blogPageSource).toContain('editorial-hero-meta');
    expect(blogPageSource).not.toContain('lg:text-[88px]');
    expect(blogPageSource).not.toContain('lg:col-span-8');
    expect(blogPageSource).toContain('lg:ml-auto lg:text-right');
  });

  it('refines desktop /work project rows with seamless #050505 surface, #1a1a1a dividers, and preserved hover inversion', () => {
    expect(darkTokens['--work-page-row-bg']).toBe('#050505');
    expect(darkTokens['--work-page-divider']).toBe('#1a1a1a');
    expect(darkTokens['--work-page-index']).toBe('#e5e5e5');
    expect(darkTokens['--work-page-title']).toBe('#ffffff');
    expect(darkTokens['--work-page-stack']).toBe('#f0f0f0');
    expect(darkTokens['--work-page-row-hover-bg']).toBe('#ffffff');
    expect(darkTokens['--work-page-row-hover-ink']).toBe('#000000');

    expect(lightTokens['--work-page-row-bg']).toBe('#fafafa');
    expect(lightTokens['--work-page-divider']).toBe('rgba(0, 0, 0, 0.12)');
    expect(lightTokens['--work-page-index']).toBe('#52525b');
    expect(lightTokens['--work-page-title']).toBe('#0a0a0a');
    expect(lightTokens['--work-page-stack']).toBe('#52525b');
    expect(lightTokens['--work-page-row-hover-bg']).toBe('#000000');
    expect(lightTokens['--work-page-row-hover-ink']).toBe('#ffffff');

    expect(
      contrastRatio(lightTokens['--work-page-index'], lightTokens['--work-page-row-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--work-page-title'], lightTokens['--work-page-row-bg']),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrastRatio(lightTokens['--work-page-stack'], lightTokens['--work-page-row-bg']),
    ).toBeGreaterThanOrEqual(4.5);

    const workStart = selectedWorkSource.indexOf('isWorkPage ? (');
    const workEnd = selectedWorkSource.indexOf('\n  ) : (\n    <section');
    const workBranch = selectedWorkSource.slice(workStart, workEnd);

    expect(workBranch).toContain('md:divide-y md:divide-[var(--work-page-divider)] md:bg-[var(--work-page-row-bg)]');
    expect(workBranch).toContain('work-page-row-index');
    expect(workBranch).toContain('md:text-2xl md:leading-[1.15] md:font-semibold md:tracking-[-0.025em] md:text-[var(--work-page-title-blend)] lg:text-[26px] xl:text-[28px]');
    expect(workBranch).toContain('work-page-row-stack');
    expect(workBranch).toContain('data-work-layer');
    expect(workBranch).toContain('data-symbol-scramble={titleUpper}');
    expect(workBranch).toContain('md:mix-blend-difference');
  });
});
