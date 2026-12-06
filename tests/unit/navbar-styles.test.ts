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
const globalCss = fs.readFileSync(cssPath, 'utf8');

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
  tokens: Record<string, string>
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

describe('navbar BLOG link contrast cascade', () => {
  const rules = parseTopLevelRules(globalCss);
  const lightTokens = extractTokens(rules, ':root');
  const darkTokens = { ...lightTokens, ...extractTokens(rules, '[data-theme="dark"]') };

  const states: Array<{ name: string; state: ElementState; expectedDarkText: string; expectedDarkBg: string }> = [
    {
      name: 'inactive resting',
      state: { classes: ['nav-link', 'nav-link-blog'] },
      expectedDarkText: '#000000',
      expectedDarkBg: '#ffffff',
    },
    {
      name: 'inactive hovered',
      state: { classes: ['nav-link', 'nav-link-blog'], hover: true },
      expectedDarkText: '#ffffff',
      expectedDarkBg: '#000000',
    },
    {
      name: 'active (aria-current="page") resting',
      state: { classes: ['nav-link', 'nav-link-blog'], ariaCurrent: 'page' },
      expectedDarkText: '#000000',
      expectedDarkBg: '#ffffff',
    },
    {
      name: 'active (aria-current="page") hovered',
      state: { classes: ['nav-link', 'nav-link-blog'], ariaCurrent: 'page', hover: true },
      expectedDarkText: '#ffffff',
      expectedDarkBg: '#000000',
    },
    {
      name: 'active (.is-active) resting',
      state: { classes: ['nav-link', 'nav-link-blog', 'is-active'] },
      expectedDarkText: '#000000',
      expectedDarkBg: '#ffffff',
    },
    {
      name: 'active (.is-active) hovered',
      state: { classes: ['nav-link', 'nav-link-blog', 'is-active'], hover: true },
      expectedDarkText: '#ffffff',
      expectedDarkBg: '#000000',
    },
    {
      name: 'active (aria-current="page") focus-visible',
      state: { classes: ['nav-link', 'nav-link-blog'], ariaCurrent: 'page', focusVisible: true },
      expectedDarkText: '#ffffff',
      expectedDarkBg: '#000000',
    },
  ];

  for (const scenario of states) {
    it(`maintains contrasting text and background in dark and light mode (${scenario.name})`, () => {
      const darkColor = resolveColorProp(rules, scenario.state, 'color', darkTokens);
      const darkBg = resolveColorProp(rules, scenario.state, 'background-color', darkTokens);
      expect(darkColor).toBe(scenario.expectedDarkText);
      expect(darkBg).toBe(scenario.expectedDarkBg);
      expect(darkColor).not.toBe(darkBg);

      const lightColor = resolveColorProp(rules, scenario.state, 'color', lightTokens);
      const lightBg = resolveColorProp(rules, scenario.state, 'background-color', lightTokens);
      expect(lightColor).toBeDefined();
      expect(lightBg).toBeDefined();
      expect(lightColor).not.toBe(lightBg);
    });
  }
});
