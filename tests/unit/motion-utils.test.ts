import gsap from 'gsap';
import { describe, expect, it, vi } from 'vitest';
import {
  EDITORIAL_EASE_POINTS,
  TECH_ACCORDION_EASE_POINTS,
  createCubicBezierEase,
  editorialEase,
  prefersReducedMotion,
  techAccordionEase,
} from '../../src/lib/motion/easing';
import { formatJakartaTime12h } from '../../src/lib/motion/clock';
import {
  ALPHABET_CHARSET,
  CIPHER_ALPHABET,
  HEADER_CIPHER_CHARSET,
  HEADER_SCRAMBLE_DURATION_MS,
  HEADER_SCRAMBLE_FRAME_INTERVAL_MS,
  HEADER_SCRAMBLE_HOLD_PHASE,
  SYMBOL_CIPHER_CHARSET,
  WORK_ROW_CIPHER_CHARSET,
  computeAlphabetDecodeFrame,
  computeCipherFrame,
  computeHeaderScrambleFrame,
  computeSeededWordDelays,
  computeSymbolCipherFrame,
  computeTrailingScrambleFrame,
  computeWorkRowScrambleFrame,
  runHeaderScramble,
} from '../../src/lib/motion/text-scramble';
import { initNavScramble } from '../../src/lib/motion/nav-scramble';
import { resolveRowEdge } from '../../src/lib/motion/selected-work-motion';
import {
  BLOG_CURTAIN_ENTER_SEC,
  BLOG_CURTAIN_LEAVE_SEC,
  BLOG_INDEX_SCRAMBLE_DURATION_MS,
  initBlogListMotion,
} from '../../src/lib/motion/blog-list-motion';
import {
  BLOG_HERO_CIPHER_DURATION_MS,
  BLOG_HERO_FADE_DURATION_SEC,
  BLOG_HERO_LINE_STAGGER_SEC,
  BLOG_HERO_SUBTITLE_DURATION_MS,
  initBlogHeroMotion,
} from '../../src/lib/motion/blog-hero-motion';
import {
  DEFAULT_BLOCK_MASK_DURATION_MS,
  DEFAULT_CIPHER_DURATION_MS,
  DEFAULT_IMAGE_CURTAIN_DURATION_MS,
  DEFAULT_STAGGERED_WORDS_DURATION_MS,
  getBlockMaskPhaseDurations,
} from '../../src/lib/motion/primitives';
import {
  CERTIFICATE_DRAG_SUPPRESS_PX,
  CERTIFICATE_STEP_DURATION_SEC,
  CERTIFICATE_TRACK_SMOOTH_SEC,
  TECH_ACCORDION_DURATION_SEC,
  TECH_ACCORDION_ICON_DURATION_SEC,
  TECH_ACCORDION_STAGGER_SEC,
  computeActivityScrollTarget,
  computeCertificateActiveIndex,
  computeCertificateStepTarget,
  computeCertificateTrackProgress,
  computeJourneyWordOpacity,
} from '../../src/lib/motion/about-motion';
import {
  WORK_COUNTER_DURATION_SEC,
  WORK_ROW_SCRAMBLE_DURATION_MS,
  formatZeroPaddedCount,
} from '../../src/lib/motion/work-motion';

describe('editorial cubic-bezier easing', () => {
  it('uses [0.77, 0, 0.175, 1] control points and satisfies boundary and monotonic progression', () => {
    expect(EDITORIAL_EASE_POINTS).toEqual([0.77, 0, 0.175, 1]);
    expect(editorialEase(-0.2)).toBe(0);
    expect(editorialEase(0)).toBe(0);
    expect(editorialEase(1)).toBe(1);
    expect(editorialEase(1.4)).toBe(1);

    const early = editorialEase(0.2);
    const mid = editorialEase(0.5);
    const late = editorialEase(0.8);

    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(0.2);
    expect(mid).toBeGreaterThan(early);
    expect(mid).toBeLessThan(late);
    expect(late).toBeGreaterThan(0.8);
    expect(late).toBeLessThan(1);
  });

  it('matches linear progression for linear control points', () => {
    const linear = createCubicBezierEase(0, 0, 1, 1);
    expect(linear(0.25)).toBeCloseTo(0.25, 5);
    expect(linear(0.5)).toBeCloseTo(0.5, 5);
    expect(linear(0.75)).toBeCloseTo(0.75, 5);
  });

  it('safely defaults prefersReducedMotion to false in non-browser SSR/Node contexts', () => {
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('formatJakartaTime12h', () => {
  it('formats midnight, morning, noon, and late night in hh:mm A (GMT +7)', () => {
    expect(formatJakartaTime12h(new Date('2026-11-14T17:05:00Z'))).toBe('12:05 AM (GMT +7)');
    expect(formatJakartaTime12h(new Date('2026-11-15T00:09:00Z'))).toBe('07:09 AM (GMT +7)');
    expect(formatJakartaTime12h(new Date('2026-11-15T05:00:00Z'))).toBe('12:00 PM (GMT +7)');
    expect(formatJakartaTime12h(new Date('2026-11-15T12:45:00Z'))).toBe('07:45 PM (GMT +7)');
    expect(formatJakartaTime12h(new Date('2026-11-15T16:59:00Z'))).toBe('11:59 PM (GMT +7)');
  });

  it('supports zone-free hh:mm A formatting for the Work Hero metadata row', () => {
    expect(formatJakartaTime12h(new Date('2026-11-14T17:05:00Z'), { includeZone: false })).toBe('12:05 AM');
    expect(formatJakartaTime12h(new Date('2026-11-15T05:00:00Z'), { includeZone: false })).toBe('12:00 PM');
    expect(formatJakartaTime12h(new Date('2026-11-15T12:45:00Z'), { includeZone: false })).toBe('07:45 PM');
  });
});

describe('text scramble frames', () => {
  it('decodes left-to-right using A-Z0-9 glyphs while preserving whitespace and converging cleanly', () => {
    const target = 'AZIS MUHAMAD';
    const glyphPicker = (idx: number) => CIPHER_ALPHABET[idx % CIPHER_ALPHABET.length] ?? 'A';

    const startFrame = computeCipherFrame(target, 0, glyphPicker);
    expect(startFrame.length).toBe(target.length);
    expect(startFrame[4]).toBe(' ');
    expect(startFrame).toMatch(/^[A-Z0-9]{4} [A-Z0-9]{7}$/);

    const midFrame = computeCipherFrame(target, 0.5, glyphPicker);
    expect(midFrame.slice(0, 6)).toBe('AZIS M');
    expect(midFrame[4]).toBe(' ');
    expect(midFrame.length).toBe(target.length);

    expect(computeCipherFrame(target, 1, glyphPicker)).toBe(target);
    expect(computeCipherFrame(target, 1.3, glyphPicker)).toBe(target);
  });

  it('scrambles only trailing characters and resolves back to the exact original location string', () => {
    const location = 'BOGOR, INDONESIA';
    const numericGlyphs = (idx: number) => String((idx + 3) % 10);

    const midScramble = computeTrailingScrambleFrame(location, 0, numericGlyphs);
    expect(midScramble.startsWith('BOGOR, IND')).toBe(true);
    expect(midScramble.length).toBe(location.length);
    expect(midScramble).not.toBe(location);

    const lateScramble = computeTrailingScrambleFrame(location, 0.5, numericGlyphs);
    expect(lateScramble.startsWith('BOGOR, INDONE')).toBe(true);
    expect(lateScramble.length).toBe(location.length);

    expect(computeTrailingScrambleFrame(location, 1, numericGlyphs)).toBe(location);
  });

  it('decodes left-to-right using uppercase A-Z alphabet charset for Hero name', () => {
    const target = 'AZIS MUHAMAD FADLI';
    const alphaPicker = (idx: number) => ALPHABET_CHARSET[idx % ALPHABET_CHARSET.length] ?? 'A';

    const start = computeAlphabetDecodeFrame(target, 0, alphaPicker);
    expect(start.length).toBe(target.length);
    expect(start[4]).toBe(' ');
    expect(start[12]).toBe(' ');
    expect(start).toMatch(/^[A-Z]{4} [A-Z]{7} [A-Z]{5}$/);

    // During initial 15% shimmer hold, text stays scrambled while preserving spaces
    const hold = computeAlphabetDecodeFrame(target, 0.1, alphaPicker);
    expect(hold.length).toBe(target.length);
    expect(hold[4]).toBe(' ');

    // Mid-resolve progressively locks in left-to-right
    const mid = computeAlphabetDecodeFrame(target, 0.6, alphaPicker);
    expect(mid.startsWith('AZIS MUHAMAD')).toBe(true);
    expect(computeAlphabetDecodeFrame(target, 1, alphaPicker)).toBe(target);
  });

  it('scrambles all non-space characters with pure ASCII punctuation symbols and snaps 100% back on completion', () => {
    const target = 'DOCKER, PROMETHEUS, GRAFANA';
    const symbolPicker = (idx: number) =>
      SYMBOL_CIPHER_CHARSET[idx % SYMBOL_CIPHER_CHARSET.length] ?? '#';

    expect(SYMBOL_CIPHER_CHARSET).not.toMatch(/[A-Za-z0-9]/);

    const start = computeSymbolCipherFrame(target, 0, symbolPicker);
    expect(start.length).toBe(target.length);
    expect(start[7]).toBe(' ');
    expect(start[19]).toBe(' ');
    expect(start).not.toMatch(/[A-Za-z0-9]/);

    // Throughout the burst (progress < 1), all non-space characters stay scrambled simultaneously
    const lateBurst = computeSymbolCipherFrame(target, 0.9, symbolPicker);
    expect(lateBurst.length).toBe(target.length);
    expect(lateBurst[7]).toBe(' ');
    expect(lateBurst[19]).toBe(' ');
    expect(lateBurst).not.toMatch(/[A-Za-z0-9]/);

    // At progress >= 1 (t >= 400ms), snaps 100% back to the exact original text simultaneously
    expect(computeSymbolCipherFrame(target, 1, symbolPicker)).toBe(target);
  });

  it('computes Work Page dual row cipher frames using A-Z, 0-9, and symbolic glyphs while preserving spaces and converging cleanly', () => {
    const target = 'DOCKER OBSERVABILITY STACK';
    const picker = (idx: number) =>
      WORK_ROW_CIPHER_CHARSET[idx % WORK_ROW_CIPHER_CHARSET.length] ?? '#';

    expect(WORK_ROW_CIPHER_CHARSET).toContain('A');
    expect(WORK_ROW_CIPHER_CHARSET).toContain('9');
    for (const sym of '#@%&*[]/;:') {
      expect(WORK_ROW_CIPHER_CHARSET).toContain(sym);
    }

    const start = computeWorkRowScrambleFrame(target, 0, picker);
    expect(start.length).toBe(target.length);
    expect(start[6]).toBe(' ');
    expect(start[20]).toBe(' ');
    expect(start).not.toBe(target);

    const mid = computeWorkRowScrambleFrame(target, 0.625, picker);
    expect(mid.startsWith('DOCKER OBSERV')).toBe(true);
    expect(mid.length).toBe(target.length);
    expect(mid[6]).toBe(' ');
    expect(mid[20]).toBe(' ');

    expect(computeWorkRowScrambleFrame(target, 1, picker)).toBe(target);
    expect(computeWorkRowScrambleFrame(target, 1.5, picker)).toBe(target);
  });

  it('computes global header cipher frames with HEADER_CIPHER_CHARSET, initial shimmer hold, left-to-right resolution, whitespace preservation, and exact convergence', () => {
    const expectedCharset = '!#$%&*+,-./:;<=>?@[]^_{|}~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    expect(HEADER_CIPHER_CHARSET).toBe(expectedCharset);
    expect(HEADER_SCRAMBLE_DURATION_MS).toBe(350);
    expect(HEADER_SCRAMBLE_FRAME_INTERVAL_MS).toBe(32);
    expect(HEADER_SCRAMBLE_HOLD_PHASE).toBe(0.2);

    const target = 'AZIS HOME';
    const defaultStart = computeHeaderScrambleFrame(target, 0);
    expect(defaultStart.length).toBe(target.length);
    expect(defaultStart[4]).toBe(' ');
    for (let i = 0; i < defaultStart.length; i += 1) {
      if (i === 4) continue;
      expect(HEADER_CIPHER_CHARSET).toContain(defaultStart[i]!);
    }

    const picker = (idx: number) => HEADER_CIPHER_CHARSET[idx % HEADER_CIPHER_CHARSET.length] ?? '#';
    const start = computeHeaderScrambleFrame(target, 0, picker);
    expect(start).toBe('!#$% *+,-');

    // During initial 20% hold phase, all non-space glyphs remain scrambled so short words stay readable
    const duringHold = computeHeaderScrambleFrame(target, 0.15, picker);
    expect(duringHold).toBe('!#$% *+,-');

    // Mid-resolve (progress = 0.6 => 50% of resolve phase) locks left half progressively
    const mid = computeHeaderScrambleFrame(target, 0.6, picker);
    expect(mid.slice(0, 5)).toBe('AZIS ');
    expect(mid.slice(5)).toBe('*+,-');
    expect(mid.length).toBe(target.length);

    expect(computeHeaderScrambleFrame(target, 1, picker)).toBe(target);
    expect(computeHeaderScrambleFrame(target, 1.4, picker)).toBe(target);
    expect(computeHeaderScrambleFrame('', 0.3, picker)).toBe('');
  });

  it('runs GSAP header scramble safely under reduced motion, steps distinct glyphs, and restores exact target on cancellation', () => {
    const ssrNavCleanup = initNavScramble();
    expect(typeof ssrNavCleanup).toBe('function');
    ssrNavCleanup();

    const el = { textContent: 'WORK' as string | null };
    const onCompleteSsr = vi.fn();
    const cancelSsr = runHeaderScramble(el, 'WORK', { onComplete: onCompleteSsr });
    expect(el.textContent).toBe('WORK');
    expect(onCompleteSsr).toHaveBeenCalledTimes(1);
    cancelSsr();

    const capturedTweens: Array<{
      proxy: { progress: number };
      vars: { duration?: number; onUpdate?: () => void; onComplete?: () => void };
      kill: ReturnType<typeof vi.fn>;
    }> = [];

    const gsapToSpy = vi.spyOn(gsap, 'to').mockImplementation(((targetObj: unknown, vars: unknown) => {
      const kill = vi.fn();
      capturedTweens.push({
        proxy: targetObj as { progress: number },
        vars: vars as { duration?: number; onUpdate?: () => void; onComplete?: () => void },
        kill,
      });
      return { kill } as unknown as gsap.core.Tween;
    }) as typeof gsap.to);

    try {
      // Reduced-motion enabled: skips GSAP tween and keeps exact text
      vi.stubGlobal('window', {
        matchMedia: vi.fn(() => ({ matches: true })),
      });

      const reducedEl = { textContent: 'BLOG' as string | null };
      const onCompleteReduced = vi.fn();
      const cancelReduced = runHeaderScramble(reducedEl, 'BLOG', {
        onComplete: onCompleteReduced,
      });
      expect(reducedEl.textContent).toBe('BLOG');
      expect(gsapToSpy).not.toHaveBeenCalled();
      expect(onCompleteReduced).toHaveBeenCalledTimes(1);
      cancelReduced();

      // Normal motion: starts scrambled, steps glyphs on GSAP updates, and cancels cleanly mid-flight
      vi.stubGlobal('window', {
        matchMedia: vi.fn(() => ({ matches: false })),
      });

      const activeEl = { textContent: 'ABOUT' as string | null };
      const onCompleteCancelled = vi.fn();
      const cancelActive = runHeaderScramble(activeEl, 'ABOUT', {
        onComplete: onCompleteCancelled,
      });
      expect(gsapToSpy).toHaveBeenCalledTimes(1);
      expect(capturedTweens[0]!.vars.duration).toBeCloseTo(0.35, 5);
      const initialScrambled = activeEl.textContent ?? '';
      expect(initialScrambled.length).toBe(5);
      expect(initialScrambled).not.toBe('ABOUT');
      for (const ch of initialScrambled) {
        expect(HEADER_CIPHER_CHARSET).toContain(ch);
      }

      // Advance past one 32ms step inside the hold phase -> distinct scrambled frame
      capturedTweens[0]!.proxy.progress = 0.1;
      capturedTweens[0]!.vars.onUpdate?.();
      expect(activeEl.textContent).not.toBe(initialScrambled);
      expect(activeEl.textContent).not.toBe('ABOUT');

      // Cancel mid-scramble -> kills GSAP tween and immediately restores exact target
      cancelActive();
      expect(capturedTweens[0]!.kill).toHaveBeenCalledTimes(1);
      expect(activeEl.textContent).toBe('ABOUT');
      expect(onCompleteCancelled).not.toHaveBeenCalled();

      // Full completion -> restores exact target and calls onComplete
      const fullEl = { textContent: 'HOME' as string | null };
      const onCompleteFull = vi.fn();
      runHeaderScramble(fullEl, 'HOME', { onComplete: onCompleteFull });
      const fullTween = capturedTweens[1]!;
      fullTween.proxy.progress = 1;
      fullTween.vars.onUpdate?.();
      fullTween.vars.onComplete?.();
      expect(fullEl.textContent).toBe('HOME');
      expect(onCompleteFull).toHaveBeenCalledTimes(1);
    } finally {
      gsapToSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('binds initNavScramble DOM hover, focus, reduced-motion cancellation, and cleanup cleanly', () => {
    const linkListeners = new Map<string, Array<() => void>>();
    const windowListeners = new Map<string, Array<() => void>>();
    let reducedMotionMatches = false;
    const mqlState: { listener: ((event: MediaQueryListEvent) => void) | null } = {
      listener: null,
    };

    const textEl = {
      dataset: { navScrambleText: 'WORK' } as Record<string, string | undefined>,
      textContent: 'WORK' as string | null,
    };

    const linkEl = {
      dataset: {} as Record<string, string | undefined>,
      querySelector: (selector: string) =>
        selector === '[data-nav-scramble-text]' ? textEl : null,
      addEventListener: (type: string, fn: () => void) => {
        const list = linkListeners.get(type) ?? [];
        list.push(fn);
        linkListeners.set(type, list);
      },
      removeEventListener: (type: string, fn: () => void) => {
        const list = linkListeners.get(type) ?? [];
        linkListeners.set(
          type,
          list.filter((item) => item !== fn),
        );
      },
    };

    const emitLink = (type: string) => {
      for (const fn of linkListeners.get(type) ?? []) {
        fn();
      }
    };

    const rootStub = {
      querySelectorAll: () => [linkEl],
    } as unknown as ParentNode;

    const kills: Array<ReturnType<typeof vi.fn>> = [];
    const gsapToSpy = vi.spyOn(gsap, 'to').mockImplementation((() => {
      const kill = vi.fn();
      kills.push(kill);
      return { kill } as unknown as gsap.core.Tween;
    }) as typeof gsap.to);

    vi.stubGlobal('document', rootStub);
    vi.stubGlobal('window', {
      matchMedia: () => ({
        get matches() {
          return reducedMotionMatches;
        },
        addEventListener: (_type: string, fn: (event: MediaQueryListEvent) => void) => {
          mqlState.listener = fn;
        },
        removeEventListener: (_type: string, fn: (event: MediaQueryListEvent) => void) => {
          if (mqlState.listener === fn) mqlState.listener = null;
        },
      }),
      addEventListener: (type: string, fn: () => void) => {
        const list = windowListeners.get(type) ?? [];
        list.push(fn);
        windowListeners.set(type, list);
      },
      removeEventListener: (type: string, fn: () => void) => {
        const list = windowListeners.get(type) ?? [];
        windowListeners.set(
          type,
          list.filter((item) => item !== fn),
        );
      },
    });

    try {
      const cleanup = initNavScramble(rootStub);
      expect(linkEl.dataset.navScrambleBound).toBe('true');

      // Hover starts scramble; subsequent focus while hovered does not double-trigger
      emitLink('mouseenter');
      expect(gsapToSpy).toHaveBeenCalledTimes(1);
      expect(textEl.textContent).not.toBe('WORK');
      emitLink('focus');
      expect(gsapToSpy).toHaveBeenCalledTimes(1);

      // Pointer leave cancels scramble and restores original label without touching inline underline
      emitLink('mouseleave');
      expect(kills[0]).toHaveBeenCalledTimes(1);
      expect(textEl.textContent).toBe('WORK');

      // Keyboard focus triggers scramble; enabling reduced motion cancels it cleanly
      emitLink('focus');
      expect(gsapToSpy).toHaveBeenCalledTimes(2);
      expect(textEl.textContent).not.toBe('WORK');

      reducedMotionMatches = true;
      mqlState.listener?.({ matches: true } as MediaQueryListEvent);
      expect(kills[1]).toHaveBeenCalledTimes(1);
      expect(textEl.textContent).toBe('WORK');

      // Further hover under reduced motion does not start a new tween
      emitLink('mouseenter');
      expect(gsapToSpy).toHaveBeenCalledTimes(2);
      expect(textEl.textContent).toBe('WORK');

      cleanup();
      expect(linkEl.dataset.navScrambleBound).toBeUndefined();
      expect(mqlState.listener).toBeNull();
    } finally {
      gsapToSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('resolves direction-aware vertical edges for row-to-row and external list entry/exit', () => {
    const rect = { top: 100, height: 120 }; // midpoint = 160

    // Moving down across rows: Row 0 -> Row 1
    expect(resolveRowEdge({ mode: 'leave', currentIndex: 0, otherIndex: 1, clientY: 220, rect })).toBe('bottom');
    expect(resolveRowEdge({ mode: 'enter', currentIndex: 1, otherIndex: 0, clientY: 220, rect })).toBe('top');

    // Moving up across rows: Row 2 -> Row 1
    expect(resolveRowEdge({ mode: 'leave', currentIndex: 2, otherIndex: 1, clientY: 105, rect })).toBe('top');
    expect(resolveRowEdge({ mode: 'enter', currentIndex: 1, otherIndex: 2, clientY: 215, rect })).toBe('bottom');

    // Entering/exiting from outside the list using cursor vs row midpoint
    expect(resolveRowEdge({ mode: 'enter', currentIndex: 0, otherIndex: null, clientY: 110, rect })).toBe('top');
    expect(resolveRowEdge({ mode: 'leave', currentIndex: 0, otherIndex: null, clientY: 110, rect })).toBe('top');
    expect(resolveRowEdge({ mode: 'enter', currentIndex: 3, otherIndex: null, clientY: 210, rect })).toBe('bottom');
    expect(resolveRowEdge({ mode: 'leave', currentIndex: 3, otherIndex: null, clientY: 210, rect })).toBe('bottom');
  });

  it('generates deterministic non-sequential seeded word delays within [0, 900ms]', () => {
    const delaysA = computeSeededWordDelays(18, 900);
    const delaysB = computeSeededWordDelays(18, 900);
    expect(delaysA).toEqual(delaysB);
    expect(delaysA).toHaveLength(18);
    for (const d of delaysA) {
      expect(d).toBeGreaterThanOrEqual(0);
      expect(d).toBeLessThanOrEqual(900);
    }

    // Must not be monotonically sorted left-to-right
    const isSortedAsc = delaysA.every((val, i) => i === 0 || delaysA[i - 1]! <= val);
    expect(isSortedAsc).toBe(false);
  });
});

describe('shared motion primitives timing', () => {
  it('defines reference default durations (800ms cipher, 700ms block mask, 700ms image curtain)', () => {
    expect(DEFAULT_CIPHER_DURATION_MS).toBe(800);
    expect(DEFAULT_BLOCK_MASK_DURATION_MS).toBe(700);
    expect(DEFAULT_IMAGE_CURTAIN_DURATION_MS).toBe(700);
  });

  it('splits block mask expand and retract phases accurately across default and custom durations', () => {
    expect(getBlockMaskPhaseDurations()).toEqual({ expandSec: 0.35, retractSec: 0.35 });
    const homeSplit = getBlockMaskPhaseDurations(950, 0.45 / 0.95);
    expect(homeSplit.expandSec).toBeCloseTo(0.45, 3);
    expect(homeSplit.retractSec).toBeCloseTo(0.5, 3);
  });

  it('computes reversible scroll-scrubbed journey word opacity from dimmed to full contrast', () => {
    expect(computeJourneyWordOpacity(0, 60, 0)).toBeCloseTo(0.22, 2);
    expect(computeJourneyWordOpacity(59, 60, 0)).toBeCloseTo(0.22, 2);
    expect(computeJourneyWordOpacity(0, 60, 0.5)).toBe(1);
    expect(computeJourneyWordOpacity(59, 60, 0.5)).toBeCloseTo(0.22, 2);
    expect(computeJourneyWordOpacity(59, 60, 1)).toBe(1);
  });

  it('defines [0.22, 1, 0.36, 1] easing and 560ms / 420ms / 40ms Tech Stack accordion timing', () => {
    expect(TECH_ACCORDION_EASE_POINTS).toEqual([0.22, 1, 0.36, 1]);
    expect(techAccordionEase(0)).toBe(0);
    expect(techAccordionEase(1)).toBe(1);
    expect(techAccordionEase(0.3)).toBeGreaterThan(0.5);
    expect(TECH_ACCORDION_DURATION_SEC).toBe(0.56);
    expect(TECH_ACCORDION_ICON_DURATION_SEC).toBe(0.42);
    expect(TECH_ACCORDION_STAGGER_SEC).toBe(0.04);
  });

  it('computes natural click-to-scroll target Y for sticky milestone cards', () => {
    // Deck starts at 2400px, preceding cards total 1176px (2 * 588px), card 2 sticky top is 160px
    expect(computeActivityScrollTarget(2400, 1176, 160)).toBe(3416);
    // Clamps cleanly at 0 if sticky offset exceeds deck top
    expect(computeActivityScrollTarget(40, 0, 64)).toBe(0);
  });

  it('computes continuous certificate trackbar scaleX progress and clamps boundaries', () => {
    expect(CERTIFICATE_DRAG_SUPPRESS_PX).toBe(6);
    expect(CERTIFICATE_STEP_DURATION_SEC).toBe(0.72);
    expect(CERTIFICATE_TRACK_SMOOTH_SEC).toBe(0.28);

    expect(computeCertificateTrackProgress(0, 1000, 0)).toBe(0);
    expect(computeCertificateTrackProgress(0, 0, 1)).toBe(1);
    expect(computeCertificateTrackProgress(0, 0, 8)).toBe(1);
    expect(computeCertificateTrackProgress(0, 1000, 8)).toBe(0.125);
    expect(computeCertificateTrackProgress(500, 1000, 8)).toBe(0.5625);
    expect(computeCertificateTrackProgress(1000, 1000, 8)).toBe(1);
    expect(computeCertificateTrackProgress(-120, 1000, 8)).toBe(0.125);
    expect(computeCertificateTrackProgress(1400, 1000, 8)).toBe(1);
  });

  it('resolves active certificate index across start, middle, and max-scroll edges', () => {
    const offsets = [0, 440, 880, 1320, 1760, 2200, 2640, 3080];
    const maxScroll = 2400;

    expect(computeCertificateActiveIndex(0, [], 0)).toBe(0);
    expect(computeCertificateActiveIndex(100, [0], 0)).toBe(0);
    expect(computeCertificateActiveIndex(0, offsets, maxScroll)).toBe(0);
    expect(computeCertificateActiveIndex(2, offsets, maxScroll)).toBe(0);
    expect(computeCertificateActiveIndex(450, offsets, maxScroll)).toBe(1);
    expect(computeCertificateActiveIndex(1300, offsets, maxScroll)).toBe(3);
    expect(computeCertificateActiveIndex(2399, offsets, maxScroll)).toBe(5);
    expect(computeCertificateActiveIndex(2400, offsets, maxScroll)).toBe(5);
    expect(computeCertificateActiveIndex(2500, offsets, maxScroll)).toBe(5);
  });

  it('computes clamped previous/next certificate step targets', () => {
    expect(computeCertificateStepTarget(0, 440, 1, 2000)).toBe(440);
    expect(computeCertificateStepTarget(1800, 440, 1, 2000)).toBe(2000);
    expect(computeCertificateStepTarget(200, 440, -1, 2000)).toBe(0);
    expect(computeCertificateStepTarget(900, 440, -1, 2000)).toBe(460);
    expect(computeCertificateStepTarget(100, 440, 1, 0)).toBe(0);
  });

  it('defines Work Page 360ms dual row scramble timing, counter reveal duration, and zero-padded counts', () => {
    expect(WORK_ROW_SCRAMBLE_DURATION_MS).toBeGreaterThanOrEqual(320);
    expect(WORK_ROW_SCRAMBLE_DURATION_MS).toBeLessThanOrEqual(400);
    expect(WORK_COUNTER_DURATION_SEC).toBeGreaterThan(0);
    expect(formatZeroPaddedCount(0)).toBe('00');
    expect(formatZeroPaddedCount(9)).toBe('09');
    expect(formatZeroPaddedCount(12)).toBe('12');
    expect(formatZeroPaddedCount(-3)).toBe('00');
  });

  it('matches Works directional curtain enter/leave timing on blog article rows and safely no-ops in SSR', () => {
    expect(BLOG_CURTAIN_ENTER_SEC).toBe(0.55);
    expect(BLOG_CURTAIN_LEAVE_SEC).toBe(0.45);
    expect(BLOG_INDEX_SCRAMBLE_DURATION_MS).toBe(360);
    const cleanup = initBlogListMotion();
    expect(typeof cleanup).toBe('function');
    cleanup();
  });

  it('defines Blog Hero 800ms cipher, 900ms staggered words, and 500ms opacity fade timing and safely no-ops in SSR', () => {
    expect(DEFAULT_STAGGERED_WORDS_DURATION_MS).toBe(900);
    expect(BLOG_HERO_CIPHER_DURATION_MS).toBe(800);
    expect(BLOG_HERO_LINE_STAGGER_SEC).toBe(0.08);
    expect(BLOG_HERO_SUBTITLE_DURATION_MS).toBe(900);
    expect(BLOG_HERO_FADE_DURATION_SEC).toBe(0.5);
    const cleanup = initBlogHeroMotion();
    expect(typeof cleanup).toBe('function');
    cleanup();
  });
});
