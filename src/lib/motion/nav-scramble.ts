import gsap from 'gsap';
import { getReducedMotionMediaQuery, prefersReducedMotion, techAccordionEase } from './easing';
import {
  HEADER_SCRAMBLE_DURATION_MS,
  HEADER_SCRAMBLE_FRAME_INTERVAL_MS,
  runHeaderScramble,
} from './text-scramble';

export const NAV_UNDERLINE_ENTER_SEC = 0.48;
export const NAV_UNDERLINE_LEAVE_SEC = 0.38;

function isLinkActive(link: HTMLElement): boolean {
  return link.getAttribute('aria-current') === 'page' || link.classList.contains('is-active');
}

/**
 * Orchestrates synchronized GSAP header link choreography on `[data-nav-scramble-link]` items:
 * - Progressive 600ms symbolic + alphanumeric cipher scramble (`45ms` readable glyph cadence)
 * - Smooth GSAP left-to-right `1px` underline expansion (`0.48s` cubic-bezier(0.22, 1, 0.36, 1))
 *   and seamless reversal (`0.38s` power3.inOut) on pointer leave / blur, while keeping the active
 *   route underline pinned at `scaleX: 1`.
 * - Full cancellation and reduced-motion compliance on `mouseleave`, `blur`, `pagehide`, or
 *   `prefers-reduced-motion: reduce` activation.
 *
 * Explicitly scoped to `[data-nav-scramble-link]` so `EN / ID` locale and theme toggles
 * remain untouched.
 */
export function initNavScramble(root?: ParentNode): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const scope: ParentNode = root ?? document;
  const links = Array.from(scope.querySelectorAll<HTMLElement>('[data-nav-scramble-link]')).filter(
    (link) => link.dataset.navScrambleBound !== 'true',
  );

  if (links.length === 0) {
    return () => {};
  }

  const activeCancels = new Map<HTMLElement, () => void>();
  const underlineMap = new Map<HTMLElement, HTMLElement | null>();
  const hoveredLinks = new Set<HTMLElement>();
  const cleanups: Array<() => void> = [];

  const restoreTarget = (textEl: HTMLElement, originalText: string) => {
    if (textEl.textContent !== originalText) {
      textEl.textContent = originalText;
    }
  };

  const cancelLink = (link: HTMLElement, textEl: HTMLElement, originalText: string) => {
    const cancel = activeCancels.get(link);
    if (cancel) {
      cancel();
      activeCancels.delete(link);
    } else {
      restoreTarget(textEl, originalText);
    }
  };

  const cancelAllScrambles = () => {
    for (const [link, cancel] of activeCancels.entries()) {
      cancel();
      activeCancels.delete(link);
    }
  };

  const expandUnderline = (underlineEl: HTMLElement | null) => {
    if (!underlineEl || prefersReducedMotion()) return;
    gsap.killTweensOf(underlineEl);
    gsap.to(underlineEl, {
      scaleX: 1,
      transformOrigin: 'left center',
      duration: NAV_UNDERLINE_ENTER_SEC,
      ease: techAccordionEase,
      overwrite: 'auto',
    });
  };

  const retractUnderline = (link: HTMLElement, underlineEl: HTMLElement | null) => {
    if (!underlineEl || prefersReducedMotion() || isLinkActive(link)) return;
    gsap.killTweensOf(underlineEl);
    gsap.to(underlineEl, {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: NAV_UNDERLINE_LEAVE_SEC,
      ease: 'power3.inOut',
      overwrite: 'auto',
    });
  };

  const syncUnderlineStaticState = (clearInline: boolean) => {
    for (const [link, underlineEl] of underlineMap.entries()) {
      if (!underlineEl) continue;
      gsap.killTweensOf(underlineEl);
      if (clearInline) {
        gsap.set(underlineEl, { clearProps: 'transform,transformOrigin' });
      } else {
        gsap.set(underlineEl, {
          scaleX: isLinkActive(link) ? 1 : 0,
          transformOrigin: 'left center',
        });
      }
    }
  };

  const triggerLink = (
    link: HTMLElement,
    textEl: HTMLElement,
    underlineEl: HTMLElement | null,
    originalText: string,
  ) => {
    if (prefersReducedMotion()) {
      cancelLink(link, textEl, originalText);
      return;
    }

    expandUnderline(underlineEl);
    activeCancels.get(link)?.();
    const cancel = runHeaderScramble(textEl, originalText, {
      durationMs: HEADER_SCRAMBLE_DURATION_MS,
      frameIntervalMs: HEADER_SCRAMBLE_FRAME_INTERVAL_MS,
      onComplete: () => {
        if (activeCancels.get(link) === cancel) {
          activeCancels.delete(link);
        }
      },
    });
    activeCancels.set(link, cancel);
  };

  const reducedOnInit = prefersReducedMotion();

  for (const link of links) {
    const textEl = link.querySelector<HTMLElement>('[data-nav-scramble-text]');
    if (!textEl) continue;

    const originalText = textEl.dataset.navScrambleText ?? textEl.textContent ?? '';
    if (originalText.length === 0) continue;

    const underlineEl = link.querySelector<HTMLElement>('[data-nav-scramble-underline]');
    underlineMap.set(link, underlineEl);

    link.dataset.navScrambleBound = 'true';
    link.dataset.navMotionReady = 'true';

    if (underlineEl && !reducedOnInit) {
      gsap.set(underlineEl, {
        scaleX: isLinkActive(link) ? 1 : 0,
        transformOrigin: 'left center',
      });
    }

    const onMouseEnter = () => {
      hoveredLinks.add(link);
      triggerLink(link, textEl, underlineEl, originalText);
    };

    const onMouseLeave = () => {
      hoveredLinks.delete(link);
      cancelLink(link, textEl, originalText);
      retractUnderline(link, underlineEl);
    };

    const onFocus = () => {
      if (hoveredLinks.has(link)) return;
      triggerLink(link, textEl, underlineEl, originalText);
    };

    const onBlur = () => {
      if (hoveredLinks.has(link)) return;
      cancelLink(link, textEl, originalText);
      retractUnderline(link, underlineEl);
    };

    link.addEventListener('mouseenter', onMouseEnter);
    link.addEventListener('mouseleave', onMouseLeave);
    link.addEventListener('focus', onFocus);
    link.addEventListener('blur', onBlur);

    cleanups.push(() => {
      cancelLink(link, textEl, originalText);
      if (underlineEl) {
        gsap.killTweensOf(underlineEl);
        gsap.set(underlineEl, { clearProps: 'transform,transformOrigin' });
      }
      hoveredLinks.delete(link);
      link.removeEventListener('mouseenter', onMouseEnter);
      link.removeEventListener('mouseleave', onMouseLeave);
      link.removeEventListener('focus', onFocus);
      link.removeEventListener('blur', onBlur);
      delete link.dataset.navScrambleBound;
      delete link.dataset.navMotionReady;
    });
  }

  const mql = getReducedMotionMediaQuery();
  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      cancelAllScrambles();
      syncUnderlineStaticState(true);
    } else {
      syncUnderlineStaticState(false);
    }
  };
  mql?.addEventListener('change', handleReducedMotionChange);

  const onPageHide = () => {
    cancelAllScrambles();
    syncUnderlineStaticState(prefersReducedMotion());
  };
  window.addEventListener('pagehide', onPageHide);

  return () => {
    cancelAllScrambles();
    for (const cleanup of cleanups) {
      cleanup();
    }
    underlineMap.clear();
    hoveredLinks.clear();
    mql?.removeEventListener('change', handleReducedMotionChange);
    window.removeEventListener('pagehide', onPageHide);
  };
}
