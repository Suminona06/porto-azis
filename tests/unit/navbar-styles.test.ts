import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

interface ElementState {
  classes: string[];
  ariaCurrent?: string;
  hover?: boolean;
  focusVisible?: boolean;
}

interface ParsedRule {
  selector: string;
  order: number;
  declarations: Record<string, string>;
}

const cssPath = path.resolve(process.cwd(), 'src/styles/global.css');
const navbarPath = path.resolve(process.cwd(), 'src/components/layout/Navbar.astro');
const localeTogglePath = path.resolve(process.cwd(), 'src/components/layout/LocaleToggle.astro');
const themeTogglePath = path.resolve(process.cwd(), 'src/components/layout/ThemeToggle.astro');

const globalCss = fs.readFileSync(cssPath, 'utf8');
const navbarSource = fs.readFileSync(navbarPath, 'utf8');
const localeToggleSource = fs.readFileSync(localeTogglePath, 'utf8');
const themeToggleSource = fs.readFileSync(themeTogglePath, 'utf8');

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseTopLevelRules(css: string): ParsedRule[] {
  const cleaned = stripComments(css);
  const rules: ParsedRule[] = [];
  let depth = 0;
  let selectorStart = 0;
  let blockStart = -1;
  let currentSelector = '';
  let order = 0;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (ch === ';' && depth === 0) {
      selectorStart = i + 1;
    } else if (ch === '{') {
      if (depth === 0) {
        currentSelector = cleaned.slice(selectorStart, i).trim();
        blockStart = i + 1;
      }
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        const body = cleaned.slice(blockStart, i);
        if (!currentSelector.startsWith('@')) {
          const declarations: Record<string, string> = {};
          for (const decl of body.split(';')) {
            const colonIdx = decl.indexOf(':');
            if (colonIdx === -1) continue;
            const prop = decl.slice(0, colonIdx).trim();
            const val = decl.slice(colonIdx + 1).trim();
            if (prop && val) declarations[prop] = val;
          }
          for (const rawSel of currentSelector.split(',')) {
            const selector = rawSel.trim();
            if (selector) {
              rules.push({ selector, order: order++, declarations });
            }
          }
        }
        selectorStart = i + 1;
      }
    }
  }

  return rules;
}

function extractTokens(rules: ParsedRule[], selector: string): Record<string, string> {
  const tokens: Record<string, string> = {};
  for (const rule of rules) {
    if (rule.selector !== selector) continue;
    for (const [prop, val] of Object.entries(rule.declarations)) {
      if (prop.startsWith('--')) tokens[prop] = val;
    }
  }
  return tokens;
}

function selectorMatches(selector: string, state: ElementState): boolean {
  if (/\s/.test(selector)) return false;

  const classMatches = selector.match(/\.[a-zA-Z0-9_-]+/g) ?? [];
  const attrMatches = selector.match(/\[[^\]]+\]/g) ?? [];
  const pseudoMatches = selector.match(/:[a-zA-Z-]+/g) ?? [];

  const consumed = [...classMatches, ...attrMatches, ...pseudoMatches].join('');
  if (consumed.length !== selector.length) return false;

  for (const cls of classMatches) {
    if (!state.classes.includes(cls.slice(1))) return false;
  }

  for (const attr of attrMatches) {
    const m = attr.match(/^\[aria-current="([^"]+)"\]$/);
    if (!m) return false;
    if (state.ariaCurrent !== m[1]) return false;
  }

  for (const pseudo of pseudoMatches) {
    if (pseudo === ':hover' && !state.hover) return false;
    if (pseudo === ':focus-visible' && !state.focusVisible) return false;
    if (pseudo !== ':hover' && pseudo !== ':focus-visible') return false;
  }

  return true;
}

function computeSpecificity(selector: string): number {
  const classes = (selector.match(/\.[a-zA-Z0-9_-]+/g) ?? []).length;
  const attrs = (selector.match(/\[[^\]]+\]/g) ?? []).length;
  const pseudos = (selector.match(/:[a-zA-Z-]+/g) ?? []).length;
  return classes + attrs + pseudos;
}

function resolveColorProp(
  rules: ParsedRule[],
  state: ElementState,
  prop: 'color' | 'background-color',
  tokens: Record<string, string>,
): string | undefined {
  let winner: { specificity: number; order: number; value: string } | null = null;

  for (const rule of rules) {
    const value = rule.declarations[prop];
    if (!value) continue;
    if (!selectorMatches(rule.selector, state)) continue;

    const specificity = computeSpecificity(rule.selector);
    if (
      !winner ||
      specificity > winner.specificity ||
      (specificity === winner.specificity && rule.order > winner.order)
    ) {
      winner = { specificity, order: rule.order, value };
    }
  }

  if (!winner) return undefined;
  const varMatch = winner.value.match(/^var\((--[a-zA-Z0-9_-]+)\)$/);
  return varMatch ? tokens[varMatch[1]] : winner.value;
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
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('unified header NavScrambleLink contrast and choreography cascade', () => {
  const rules = parseTopLevelRules(globalCss);
  const lightTokens = extractTokens(rules, ':root');
  const darkTokens = { ...lightTokens, ...extractTokens(rules, '[data-theme="dark"]') };

  const states: Array<{
    name: string;
    state: ElementState;
    expectedDarkText: string;
    expectedLightText: string;
  }> = [
    {
      name: 'resting',
      state: { classes: ['nav-scramble-link'] },
      expectedDarkText: '#a3a3a3',
      expectedLightText: '#52525b',
    },
    {
      name: 'hovered',
      state: { classes: ['nav-scramble-link'], hover: true },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
    {
      name: 'focus-visible',
      state: { classes: ['nav-scramble-link'], focusVisible: true },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
    {
      name: 'active (aria-current="page") resting',
      state: { classes: ['nav-scramble-link'], ariaCurrent: 'page' },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
    {
      name: 'active (.is-active) resting',
      state: { classes: ['nav-scramble-link', 'is-active'] },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
    {
      name: 'active (aria-current="page") hovered',
      state: { classes: ['nav-scramble-link'], ariaCurrent: 'page', hover: true },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
    {
      name: 'active (aria-current="page") focus-visible',
      state: { classes: ['nav-scramble-link'], ariaCurrent: 'page', focusVisible: true },
      expectedDarkText: '#ffffff',
      expectedLightText: '#000000',
    },
  ];

  for (const scenario of states) {
    it(`maintains WCAG AA text contrast in dark and light mode (${scenario.name})`, () => {
      const darkColor = resolveColorProp(rules, scenario.state, 'color', darkTokens);
      const darkBg = resolveColorProp(rules, scenario.state, 'background-color', darkTokens);
      const darkSurface = darkTokens['--bg-primary'];
      expect(darkColor).toBe(scenario.expectedDarkText);
      expect(darkBg).toBe('transparent');
      expect(darkSurface).toBe('#000000');
      expect(contrastRatio(darkColor!, darkSurface!)).toBeGreaterThanOrEqual(4.5);

      const lightColor = resolveColorProp(rules, scenario.state, 'color', lightTokens);
      const lightBg = resolveColorProp(rules, scenario.state, 'background-color', lightTokens);
      const lightSurface = lightTokens['--bg-primary'];
      expect(lightColor).toBe(scenario.expectedLightText);
      expect(lightBg).toBe('transparent');
      expect(lightSurface).toBe('#ffffff');
      expect(contrastRatio(lightColor!, lightSurface!)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('provides high-contrast underline tokens and reduced-motion override rules in both themes', () => {
    expect(darkTokens['--nav-link-underline']).toBe('#ffffff');
    expect(lightTokens['--nav-link-underline']).toBe('#000000');
    expect(contrastRatio(darkTokens['--nav-link-underline']!, darkTokens['--bg-primary']!)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(lightTokens['--nav-link-underline']!, lightTokens['--bg-primary']!)).toBeGreaterThanOrEqual(3);

    expect(globalCss).toContain('.nav-scramble-underline');
    expect(globalCss).toContain('transform-origin: left center;');
    expect(globalCss).toContain('transform: scaleX(0);');
    expect(globalCss).toContain('transform: scaleX(1);');
    expect(globalCss).toContain('transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);');
  });

  it('wires NavScrambleLink across brand and desktop nav items while excluding LocaleToggle and ThemeToggle', () => {
    expect(navbarSource).toContain('<NavScrambleLink href="/" label="AZIS" variant="brand" />');
    expect(navbarSource).toContain('<NavScrambleLink');
    expect(navbarSource).toContain('initNavScramble()');
    expect(navbarSource).not.toContain('nav-link-blog');

    expect(localeToggleSource).not.toContain('data-nav-scramble-link');
    expect(localeToggleSource).not.toContain('NavScrambleLink');
    expect(themeToggleSource).not.toContain('data-nav-scramble-link');
    expect(themeToggleSource).not.toContain('NavScrambleLink');
  });
});
