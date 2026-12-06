import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startJakartaClock } from './clock';
import { getReducedMotionMediaQuery, prefersReducedMotion } from './easing';
import {
  applyPrimitivesReducedMotion,
  createCipherTextTween,
  onPreloaderReady,
} from './primitives';

gsap.registerPlugin(ScrollTrigger);

export const WORK_ROW_SCRAMBLE_DURATION_MS = 360;
export const WORK_COUNTER_DURATION_SEC = 0.7;

/**
 * Formats a non-negative integer into a zero-padded 2-digit string (`00`, `09`, `12`).
 */
export function formatZeroPaddedCount(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.round(count)) : 0;
  return String(safe).padStart(2, '0');
}

/**
 * Orchestrates `/work` page-level motion (row curtain sweep & symbol scramble are driven
 * by the shared `SelectedWorkList.astro` + `selected-work-motion.ts` component):
 * - Hero `<CipherText />` progressive decode (`800ms`) synchronized with `azis:preloader-complete`
 * - Live GMT+7 `hh:mm A` clock in the Hero metadata baseline row
 * - Viewport-entry (`once: true`) count-up reveal for the `TOTAL PROJECTS COMPLETED` Serif counter
 * - Strict `prefers-reduced-motion: reduce` bypass + runtime media-query listener
 */
export function initWorkMotion(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const heroEl = document.querySelector<HTMLElement>('[data-work-hero]');
  const heroCipherEls = Array.from(document.querySelectorAll<HTMLElement>('[data-work-cipher]'));
  const clockEl = document.querySelector<HTMLElement>('[data-work-clock]');
  const counterEl = document.querySelector<HTMLElement>('[data-work-total-counter]');

  const cleanups: Array<() => void> = [];

  let activeCtx: gsap.Context | null = null;
  let heroTl: gsap.core.Timeline | null = null;
  let cancelPreloaderWait: (() => void) | null = null;
  let heroPlayed = false;

  if (clockEl) {
    cleanups.push(startJakartaClock(clockEl, { includeZone: false }));
  }

  const restoreFinalCounter = () => {
    if (!counterEl) return;
    const targetCount = Number.parseInt(counterEl.dataset.workTotalTarget ?? '', 10);
    if (Number.isFinite(targetCount)) {
      counterEl.textContent = formatZeroPaddedCount(targetCount);
    }
    gsap.set(counterEl, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
  };

  const applyStaticReducedState = () => {
    heroPlayed = true;
    cancelPreloaderWait?.();
    cancelPreloaderWait = null;
    heroTl?.kill();
    heroTl = null;
    activeCtx?.revert();
    activeCtx = null;

    applyPrimitivesReducedMotion(heroEl ?? document);
    restoreFinalCounter();
  };

  if (prefersReducedMotion()) {
    applyStaticReducedState();
  } else {
    activeCtx = gsap.context(() => {
      if (heroCipherEls.length > 0) {
        const tl = gsap.timeline({ paused: true });
        heroCipherEls.forEach((cipherEl, idx) => {
          tl.add(createCipherTextTween(cipherEl, { durationMs: 800, charset: 'alnum' }), idx * 0.08);
        });
        heroTl = tl;
      }

      if (counterEl) {
        const targetCount = Number.parseInt(counterEl.dataset.workTotalTarget ?? '', 10);
        if (Number.isFinite(targetCount) && targetCount > 0) {
          const proxy = { value: 0 };
          ScrollTrigger.create({
            trigger: counterEl,
            start: 'top 90%',
            once: true,
            onEnter: () => {
              if (prefersReducedMotion()) {
                restoreFinalCounter();
                return;
              }
              counterEl.textContent = formatZeroPaddedCount(0);
              gsap.fromTo(
                counterEl,
                { opacity: 0.35, y: 8 },
                {
                  opacity: 1,
                  y: 0,
                  duration: WORK_COUNTER_DURATION_SEC,
                  ease: 'power2.out',
                  clearProps: 'opacity,transform',
                },
              );
              gsap.to(proxy, {
                value: targetCount,
                duration: WORK_COUNTER_DURATION_SEC,
                ease: 'power2.out',
                onUpdate: () => {
                  counterEl.textContent = formatZeroPaddedCount(proxy.value);
                },
                onComplete: () => {
                  counterEl.textContent = formatZeroPaddedCount(targetCount);
                },
              });
            },
          });
        }
      }
    });

    const playHero = () => {
      if (heroPlayed) return;
      heroPlayed = true;
      if (prefersReducedMotion()) {
        applyStaticReducedState();
        return;
      }
      heroTl?.play(0);
    };

    cancelPreloaderWait = onPreloaderReady(playHero);
  }

  const mql = getReducedMotionMediaQuery();
  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      applyStaticReducedState();
    }
  };
  mql?.addEventListener('change', handleReducedMotionChange);

  return () => {
    cancelPreloaderWait?.();
    heroTl?.kill();
    activeCtx?.revert();
    for (const cleanup of cleanups) {
      cleanup();
    }
    mql?.removeEventListener('change', handleReducedMotionChange);
  };
}
