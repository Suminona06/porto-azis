import { getReducedMotionMediaQuery, prefersReducedMotion } from './easing';
import {
  HEADER_SCRAMBLE_DURATION_MS,
  HEADER_SCRAMBLE_FRAME_INTERVAL_MS,
  runHeaderScramble,
} from './text-scramble';

/**
 * Binds progressive 350ms symbolic + alphanumeric cipher scramble playback to
 * `[data-nav-scramble-link]` header links on `mouseenter` / `focus`, cancelling cleanly on
 * `mouseleave`, `blur`, `pagehide`, or `prefers-reduced-motion: reduce`.
 *
 * The synchronized `1px` bottom underline transition is handled natively in CSS
 * (`.nav-scramble-underline`) so `:hover`, `:focus-visible`, `[aria-current="page"]`, and
 * reduced-motion rules never conflict with inline JS transforms.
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

  const triggerLink = (link: HTMLElement, textEl: HTMLElement, originalText: string) => {
    if (prefersReducedMotion()) {
      cancelLink(link, textEl, originalText);
      return;
    }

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

  for (const link of links) {
    const textEl = link.querySelector<HTMLElement>('[data-nav-scramble-text]');
    if (!textEl) continue;

    const originalText = textEl.dataset.navScrambleText ?? textEl.textContent ?? '';
    if (originalText.length === 0) continue;

    link.dataset.navScrambleBound = 'true';

    const onMouseEnter = () => {
      hoveredLinks.add(link);
      triggerLink(link, textEl, originalText);
    };

    const onMouseLeave = () => {
      hoveredLinks.delete(link);
      cancelLink(link, textEl, originalText);
    };

    const onFocus = () => {
      if (hoveredLinks.has(link)) return;
      triggerLink(link, textEl, originalText);
    };

    const onBlur = () => {
      if (hoveredLinks.has(link)) return;
      cancelLink(link, textEl, originalText);
    };

    link.addEventListener('mouseenter', onMouseEnter);
    link.addEventListener('mouseleave', onMouseLeave);
    link.addEventListener('focus', onFocus);
    link.addEventListener('blur', onBlur);

    cleanups.push(() => {
      cancelLink(link, textEl, originalText);
      hoveredLinks.delete(link);
      link.removeEventListener('mouseenter', onMouseEnter);
      link.removeEventListener('mouseleave', onMouseLeave);
      link.removeEventListener('focus', onFocus);
      link.removeEventListener('blur', onBlur);
      delete link.dataset.navScrambleBound;
    });
  }

  const mql = getReducedMotionMediaQuery();
  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      cancelAllScrambles();
    }
  };
  mql?.addEventListener('change', handleReducedMotionChange);

  const onPageHide = () => {
    cancelAllScrambles();
  };
  window.addEventListener('pagehide', onPageHide);

  return () => {
    cancelAllScrambles();
    for (const cleanup of cleanups) {
      cleanup();
    }
    hoveredLinks.clear();
    mql?.removeEventListener('change', handleReducedMotionChange);
    window.removeEventListener('pagehide', onPageHide);
  };
}
