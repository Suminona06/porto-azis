import gsap from 'gsap';
import { getReducedMotionMediaQuery, prefersReducedMotion } from './easing';
import { resolveRowEdge, type RowVerticalEdge } from './selected-work-motion';
import { useSymbolScramble, type SymbolScrambleTarget } from './text-scramble';

export const BLOG_CURTAIN_ENTER_SEC = 0.55;
export const BLOG_CURTAIN_LEAVE_SEC = 0.45;
export const BLOG_INDEX_SCRAMBLE_DURATION_MS = 360;

function isClipFullyHidden(layer: HTMLElement): boolean {
  const raw = window.getComputedStyle(layer).clipPath;
  if (!raw || raw === 'none') {
    return false;
  }

  const match = raw.match(/inset\(([^)]+)\)/);
  if (!match) {
    return false;
  }

  const tokens = match[1].trim().split(/\s+/);
  const parseValue = (token: string | undefined): number | null => {
    if (!token) return null;
    if (token.endsWith('%')) {
      const n = Number.parseFloat(token);
      return Number.isFinite(n) ? n : null;
    }
    if (token.endsWith('px')) {
      const px = Number.parseFloat(token);
      const height = layer.getBoundingClientRect().height || layer.offsetHeight;
      if (!Number.isFinite(px) || height <= 0) return null;
      return (px / height) * 100;
    }
    const bare = Number.parseFloat(token);
    return bare === 0 ? 0 : null;
  };

  const topPct = parseValue(tokens[0]);
  const bottomPct = parseValue(tokens.length >= 3 ? tokens[2] : tokens[0]);
  if (topPct === null || bottomPct === null) {
    return false;
  }

  return topPct + bottomPct >= 99;
}

function openBlogCurtain(layer: HTMLElement | null, entryEdge: RowVerticalEdge): void {
  if (!layer || prefersReducedMotion()) return;

  const startClip = entryEdge === 'top' ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)';
  gsap.killTweensOf(layer);

  if (!layer.style.clipPath || isClipFullyHidden(layer)) {
    gsap.set(layer, { clipPath: startClip });
  }

  gsap.to(layer, {
    clipPath: 'inset(0% 0% 0% 0%)',
    duration: BLOG_CURTAIN_ENTER_SEC,
    ease: 'power3.out',
    overwrite: 'auto',
  });
}

function closeBlogCurtain(layer: HTMLElement | null, exitEdge: RowVerticalEdge): void {
  if (!layer || prefersReducedMotion()) return;

  const endClip = exitEdge === 'bottom' ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)';
  gsap.killTweensOf(layer);
  gsap.to(layer, {
    clipPath: endClip,
    duration: BLOG_CURTAIN_LEAVE_SEC,
    ease: 'power3.inOut',
    overwrite: 'auto',
  });
}

/**
 * Orchestrates `/blog` article row hover/focus motion with 1:1 Works-section parity:
 * - Directional vertical GSAP `clip-path` curtain sweep (`.blog-layer`) paired with
 *   `mix-blend-difference` ink inversion (`0.55s power3.out` enter, `0.45s power3.inOut` leave)
 *   and seamless edge-to-edge handoff between consecutive rows.
 * - Fixed-width monospace symbol scramble on the zero-padded row index (`01`, `02`, ...)
 *   without shifting serif titles or excerpts.
 * - Synchronized reset on `blog:filter-updated`, `prefers-reduced-motion`, and `pagehide`.
 */
export function initBlogListMotion(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const list = document.querySelector<HTMLElement>('[data-blog-list]');
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-blog-list] [data-blog-row]'));
  if (!list || rows.length === 0) {
    return () => {};
  }

  list.dataset.blogMotionReady = 'true';

  const activeCancels = new Map<HTMLElement, () => void>();
  const rowIndexMap = new Map<HTMLElement, number>();
  const rowLayerMap = new Map<HTMLElement, HTMLElement | null>();
  const cleanups: Array<() => void> = [];

  let activeHoveredIndex: number | null = null;
  let lastFocusedIndex: number | null = null;

  rows.forEach((row, index) => {
    rowIndexMap.set(row, index);
    rowLayerMap.set(row, row.querySelector<HTMLElement>('[data-blog-layer]'));
  });

  const getTargetsForRow = (row: HTMLElement): SymbolScrambleTarget[] => {
    const els = Array.from(row.querySelectorAll<HTMLElement>('[data-symbol-scramble]'));
    return els
      .map((element) => ({
        element,
        originalText: element.dataset.symbolScramble ?? element.textContent ?? '',
      }))
      .filter((item) => item.originalText.length > 0);
  };

  const cancelRowScramble = (row: HTMLElement) => {
    const cancel = activeCancels.get(row);
    if (cancel) {
      cancel();
      activeCancels.delete(row);
    } else {
      for (const { element, originalText } of getTargetsForRow(row)) {
        if (element.textContent !== originalText) {
          element.textContent = originalText;
        }
      }
    }
  };

  const cancelAllScrambles = (exceptRow?: HTMLElement) => {
    for (const [row, cancel] of activeCancels.entries()) {
      if (row !== exceptRow) {
        cancel();
        activeCancels.delete(row);
      }
    }
  };

  const triggerRowScramble = (row: HTMLElement) => {
    if (prefersReducedMotion()) {
      return;
    }

    const targets = getTargetsForRow(row);
    if (targets.length === 0) return;

    cancelAllScrambles(row);
    activeCancels.get(row)?.();

    const cancel = useSymbolScramble(targets, {
      durationMs: BLOG_INDEX_SCRAMBLE_DURATION_MS,
      frameIntervalMs: 40,
      onComplete: () => {
        if (activeCancels.get(row) === cancel) {
          activeCancels.delete(row);
        }
      },
    });
    activeCancels.set(row, cancel);
  };

  const resetAllLayers = () => {
    activeHoveredIndex = null;
    for (const row of rows) {
      const layer = rowLayerMap.get(row) ?? null;
      if (layer) {
        gsap.killTweensOf(layer);
        layer.style.clipPath = 'inset(100% 0% 0% 0%)';
      }
    }
  };

  const getRelatedRowIndex = (target: EventTarget | null): number | null => {
    if (!(target instanceof Element)) return null;
    const relatedRow = target.closest<HTMLElement>('[data-blog-row]');
    if (!relatedRow) return null;
    return rowIndexMap.get(relatedRow) ?? null;
  };

  for (const row of rows) {
    const currentIndex = rowIndexMap.get(row) ?? 0;
    const layer = rowLayerMap.get(row) ?? null;

    const onMouseEnter = (event: MouseEvent) => {
      const relatedIdx = getRelatedRowIndex(event.relatedTarget);
      const otherIndex = relatedIdx ?? activeHoveredIndex;
      const entryEdge = resolveRowEdge({
        mode: 'enter',
        currentIndex,
        otherIndex,
        clientY: event.clientY,
        rect: row.getBoundingClientRect(),
      });

      activeHoveredIndex = currentIndex;
      openBlogCurtain(layer, entryEdge);
      triggerRowScramble(row);
    };

    const onMouseLeave = (event: MouseEvent) => {
      const relatedIdx = getRelatedRowIndex(event.relatedTarget);
      const exitEdge = resolveRowEdge({
        mode: 'leave',
        currentIndex,
        otherIndex: relatedIdx,
        clientY: event.clientY,
        rect: row.getBoundingClientRect(),
      });

      if (relatedIdx === null) {
        activeHoveredIndex = null;
      }

      cancelRowScramble(row);
      closeBlogCurtain(layer, exitEdge);
    };

    const onFocus = () => {
      if (activeHoveredIndex === currentIndex) {
        lastFocusedIndex = currentIndex;
        return;
      }
      const entryEdge: RowVerticalEdge =
        lastFocusedIndex !== null && currentIndex < lastFocusedIndex ? 'bottom' : 'top';
      lastFocusedIndex = currentIndex;
      openBlogCurtain(layer, entryEdge);
      triggerRowScramble(row);
    };

    const onBlur = (event: FocusEvent) => {
      const nextFocusedIdx = getRelatedRowIndex(event.relatedTarget);
      if (nextFocusedIdx === null) {
        lastFocusedIndex = null;
      }
      if (activeHoveredIndex === currentIndex) {
        return;
      }
      const exitEdge: RowVerticalEdge =
        nextFocusedIdx !== null && nextFocusedIdx < currentIndex ? 'top' : 'bottom';
      cancelRowScramble(row);
      closeBlogCurtain(layer, exitEdge);
    };

    row.addEventListener('mouseenter', onMouseEnter);
    row.addEventListener('mouseleave', onMouseLeave);
    row.addEventListener('focus', onFocus);
    row.addEventListener('blur', onBlur);

    cleanups.push(() => {
      row.removeEventListener('mouseenter', onMouseEnter);
      row.removeEventListener('mouseleave', onMouseLeave);
      row.removeEventListener('focus', onFocus);
      row.removeEventListener('blur', onBlur);
    });
  }

  const onFilterUpdated = () => {
    cancelAllScrambles();
    resetAllLayers();
  };
  list.addEventListener('blog:filter-updated', onFilterUpdated);

  const mql = getReducedMotionMediaQuery();
  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      cancelAllScrambles();
      resetAllLayers();
    }
  };
  mql?.addEventListener('change', handleReducedMotionChange);

  const onPageHide = () => {
    cancelAllScrambles();
    resetAllLayers();
  };
  window.addEventListener('pagehide', onPageHide);

  return () => {
    delete list.dataset.blogMotionReady;
    cancelAllScrambles();
    resetAllLayers();
    for (const cleanup of cleanups) {
      cleanup();
    }
    list.removeEventListener('blog:filter-updated', onFilterUpdated);
    mql?.removeEventListener('change', handleReducedMotionChange);
    window.removeEventListener('pagehide', onPageHide);
  };
}
