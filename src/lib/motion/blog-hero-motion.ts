import gsap from 'gsap';
import { startJakartaClock } from './clock';
import { getReducedMotionMediaQuery, prefersReducedMotion } from './easing';
import {
  applyPrimitivesReducedMotion,
  createCipherTextTween,
  createStaggeredWordsTween,
  onPreloaderReady,
  prepareStaggeredWordsState,
} from './primitives';

export const BLOG_HERO_CIPHER_DURATION_MS = 800;
export const BLOG_HERO_LINE_STAGGER_SEC = 0.08;
export const BLOG_HERO_SUBTITLE_DURATION_MS = 900;
export const BLOG_HERO_SUBTITLE_START_SEC = 0.12;
export const BLOG_HERO_FADE_DURATION_SEC = 0.5;

const BLOG_FADE_OFFSETS_SEC: Record<string, number> = {
  index: 0.35,
  meta: 0.45,
  filters: 0.55,
};

export function initBlogHeroMotion(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const heroCipherEls = Array.from(document.querySelectorAll<HTMLElement>('[data-blog-cipher]'));
  const subtitleEl = document.querySelector<HTMLElement>('[data-blog-subtitle]');
  const fadeEls = Array.from(document.querySelectorAll<HTMLElement>('[data-blog-fade]'));
  const clockEl = document.querySelector<HTMLElement>('[data-blog-clock]');

  const cleanups: Array<() => void> = [];

  let activeCtx: gsap.Context | null = null;
  let heroTl: gsap.core.Timeline | null = null;
  let cancelPreloaderWait: (() => void) | null = null;
  let heroPlayed = false;

  if (clockEl) {
    cleanups.push(startJakartaClock(clockEl, { includeZone: true }));
  }

  const applyStaticReducedState = () => {
    heroPlayed = true;
    cancelPreloaderWait?.();
    cancelPreloaderWait = null;
    heroTl?.kill();
    heroTl = null;
    activeCtx?.revert();
    activeCtx = null;

    applyPrimitivesReducedMotion(document);
    for (const el of fadeEls) {
      gsap.set(el, { opacity: 1, clearProps: 'opacity,willChange' });
    }
  };

  if (prefersReducedMotion()) {
    applyStaticReducedState();
  } else {
    activeCtx = gsap.context(() => {
      if (subtitleEl) {
        prepareStaggeredWordsState(subtitleEl);
      }
      if (fadeEls.length > 0) {
        gsap.set(fadeEls, { opacity: 0, willChange: 'opacity' });
      }

      const tl = gsap.timeline({ paused: true });

      heroCipherEls.forEach((cipherEl, idx) => {
        tl.add(
          createCipherTextTween(cipherEl, {
            durationMs: BLOG_HERO_CIPHER_DURATION_MS,
            charset: 'alnum',
          }),
          idx * BLOG_HERO_LINE_STAGGER_SEC,
        );
      });

      if (subtitleEl) {
        tl.add(
          createStaggeredWordsTween(subtitleEl, {
            durationMs: BLOG_HERO_SUBTITLE_DURATION_MS,
          }),
          BLOG_HERO_SUBTITLE_START_SEC,
        );
      }

      for (const el of fadeEls) {
        const key = el.dataset.blogFade ?? '';
        const startSec = BLOG_FADE_OFFSETS_SEC[key] ?? 0.45;
        tl.to(
          el,
          {
            opacity: 1,
            duration: BLOG_HERO_FADE_DURATION_SEC,
            ease: 'power2.out',
            clearProps: 'willChange',
          },
          startSec,
        );
      }

      heroTl = tl;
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
