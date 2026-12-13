import gsap from 'gsap';
import {
  editorialEase,
  getReducedMotionMediaQuery,
  prefersReducedMotion,
  techAccordionEase,
} from './easing';

export const MOBILE_NAV_OPEN_DURATION_SEC = 0.48;
export const MOBILE_NAV_CLOSE_DURATION_SEC = 0.32;
export const MOBILE_NAV_CLOSE_TOTAL_SEC = 0.34;
export const MOBILE_NAV_HEADER_DURATION_SEC = 0.28;
export const MOBILE_NAV_CLOSE_ICON_DURATION_SEC = 0.32;
export const MOBILE_NAV_ITEM_DURATION_SEC = 0.38;
export const MOBILE_NAV_ITEM_STAGGER_SEC = 0.045;
export const MOBILE_NAV_FOOTER_DURATION_SEC = 0.3;
export const MOBILE_NAV_CONTENT_EXIT_DURATION_SEC = 0.18;
export const MOBILE_NAV_CONTENT_EXIT_STAGGER_SEC = 0.02;
export const MOBILE_NAV_DESKTOP_MEDIA_QUERY = '(min-width: 768px)';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

type DrawerState = 'closed' | 'opening' | 'open' | 'closing';

function focusElement(element: HTMLElement | null): void {
  if (!element) return;
  try {
    element.focus({ preventScroll: true });
  } catch {
    element.focus();
  }
}

/**
 * Orchestrates GPU-composited GSAP open/close choreography for `#mobile-nav-drawer`
 * alongside modal focus trapping, Escape dismissal, rapid-tap interruption safety,
 * desktop breakpoint / `pagehide` cleanup, and `prefers-reduced-motion: reduce` fallback.
 */
export function initMobileNavMotion(root?: ParentNode): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const scope: ParentNode = root ?? document;
  const openBtn = scope.querySelector<HTMLElement>('#mobile-menu-open-btn');
  const drawer = scope.querySelector<HTMLElement>('#mobile-nav-drawer');
  const closeBtn = scope.querySelector<HTMLElement>('#mobile-menu-close-btn');

  if (!openBtn || !drawer || !closeBtn) {
    return () => {};
  }

  if (drawer.dataset.mobileNavBound === 'true') {
    return () => {};
  }
  drawer.dataset.mobileNavBound = 'true';

  const headerEl = drawer.querySelector<HTMLElement>('[data-mobile-nav-header]');
  const closeIconEl = drawer.querySelector<HTMLElement>('[data-mobile-nav-close-icon]');
  const navItems = Array.from(drawer.querySelectorAll<HTMLElement>('[data-mobile-nav-item]'));
  const dividers = Array.from(drawer.querySelectorAll<HTMLElement>('[data-mobile-nav-divider]'));
  const footerEl = drawer.querySelector<HTMLElement>('[data-mobile-nav-footer]');
  const navLinks = Array.from(drawer.querySelectorAll<HTMLElement>('[data-mobile-nav-link]'));

  const animatedTargets: HTMLElement[] = [
    drawer,
    ...(headerEl ? [headerEl] : []),
    ...(closeIconEl ? [closeIconEl] : []),
    ...navItems,
    ...dividers,
    ...(footerEl ? [footerEl] : []),
  ];

  const contentExitTargets: HTMLElement[] = [
    ...(headerEl ? [headerEl] : []),
    ...navItems,
    ...(footerEl ? [footerEl] : []),
  ];

  let state: DrawerState = drawer.hasAttribute('hidden') ? 'closed' : 'open';
  let activeTimeline: gsap.core.Timeline | null = null;
  let pendingRestoreFocus = false;

  const setScrollLock = (locked: boolean): void => {
    if (document.body?.style) {
      document.body.style.overflow = locked ? 'hidden' : '';
    }
  };

  const clearInlineMotionProps = (): void => {
    if (animatedTargets.length === 0) return;
    gsap.set(animatedTargets, { clearProps: 'transform,opacity,willChange' });
  };

  const applyActiveWillChange = (): void => {
    if (animatedTargets.length === 0) return;
    gsap.set(animatedTargets, { willChange: 'transform, opacity' });
  };

  const killActiveTimeline = (): void => {
    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }
  };

  const getFocusable = (): HTMLElement[] =>
    Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));

  const completeOpen = (): void => {
    activeTimeline = null;
    state = 'open';
    clearInlineMotionProps();
  };

  const completeClose = (restoreFocus: boolean): void => {
    activeTimeline = null;
    pendingRestoreFocus = false;
    state = 'closed';
    drawer.setAttribute('hidden', '');
    openBtn.setAttribute('aria-expanded', 'false');
    setScrollLock(false);
    clearInlineMotionProps();
    if (restoreFocus) {
      focusElement(openBtn);
    }
  };

  const openDrawer = (): void => {
    if (state === 'open' || state === 'opening') {
      return;
    }

    const wasClosing = state === 'closing';
    killActiveTimeline();
    pendingRestoreFocus = false;
    state = 'opening';

    drawer.removeAttribute('hidden');
    openBtn.setAttribute('aria-expanded', 'true');
    setScrollLock(true);

    if (prefersReducedMotion()) {
      completeOpen();
      focusElement(closeBtn);
      return;
    }

    focusElement(closeBtn);
    applyActiveWillChange();

    if (!wasClosing) {
      gsap.set(drawer, { yPercent: -100, opacity: 0.96, force3D: true });
      if (headerEl) {
        gsap.set(headerEl, { y: -8, opacity: 0, force3D: true });
      }
      if (closeIconEl) {
        gsap.set(closeIconEl, { rotate: -45, force3D: true });
      }
      if (navItems.length > 0) {
        gsap.set(navItems, { y: 22, opacity: 0, force3D: true });
      }
      if (dividers.length > 0) {
        gsap.set(dividers, { scaleX: 0, transformOrigin: 'left center', force3D: true });
      }
      if (footerEl) {
        gsap.set(footerEl, { y: 12, opacity: 0, force3D: true });
      }
    }

    const tl = gsap.timeline({
      onComplete: completeOpen,
    });

    tl.to(
      drawer,
      {
        yPercent: 0,
        opacity: 1,
        duration: MOBILE_NAV_OPEN_DURATION_SEC,
        ease: techAccordionEase,
        force3D: true,
      },
      0,
    );

    if (headerEl) {
      tl.to(
        headerEl,
        {
          y: 0,
          opacity: 1,
          duration: MOBILE_NAV_HEADER_DURATION_SEC,
          ease: techAccordionEase,
          force3D: true,
        },
        0.16,
      );
    }

    if (closeIconEl) {
      tl.to(
        closeIconEl,
        {
          rotate: 0,
          duration: MOBILE_NAV_CLOSE_ICON_DURATION_SEC,
          ease: techAccordionEase,
          force3D: true,
        },
        0.16,
      );
    }

    if (navItems.length > 0) {
      tl.to(
        navItems,
        {
          y: 0,
          opacity: 1,
          duration: MOBILE_NAV_ITEM_DURATION_SEC,
          stagger: MOBILE_NAV_ITEM_STAGGER_SEC,
          ease: techAccordionEase,
          force3D: true,
        },
        0.16,
      );
    }

    if (dividers.length > 0) {
      tl.to(
        dividers,
        {
          scaleX: 1,
          transformOrigin: 'left center',
          duration: MOBILE_NAV_ITEM_DURATION_SEC,
          stagger: MOBILE_NAV_ITEM_STAGGER_SEC,
          ease: techAccordionEase,
          force3D: true,
        },
        0.16,
      );
    }

    if (footerEl) {
      tl.to(
        footerEl,
        {
          y: 0,
          opacity: 1,
          duration: MOBILE_NAV_FOOTER_DURATION_SEC,
          ease: techAccordionEase,
          force3D: true,
        },
        0.28,
      );
    }

    activeTimeline = tl;
  };

  const closeDrawer = (restoreFocus: boolean, instant = false): void => {
    if (state === 'closed') {
      return;
    }
    if (state === 'closing' && !instant) {
      pendingRestoreFocus = pendingRestoreFocus || restoreFocus;
      return;
    }

    killActiveTimeline();

    if (instant || prefersReducedMotion()) {
      completeClose(restoreFocus);
      return;
    }

    state = 'closing';
    pendingRestoreFocus = restoreFocus;
    applyActiveWillChange();

    const tl = gsap.timeline({
      onComplete: () => {
        completeClose(pendingRestoreFocus);
      },
    });

    if (contentExitTargets.length > 0) {
      tl.to(
        contentExitTargets,
        {
          opacity: 0,
          y: -12,
          duration: MOBILE_NAV_CONTENT_EXIT_DURATION_SEC,
          stagger: {
            each: MOBILE_NAV_CONTENT_EXIT_STAGGER_SEC,
            from: 'end',
          },
          ease: 'power2.in',
          force3D: true,
        },
        0,
      );
    }

    tl.to(
      drawer,
      {
        yPercent: -100,
        duration: MOBILE_NAV_CLOSE_DURATION_SEC,
        ease: editorialEase,
        force3D: true,
      },
      0.02,
    );

    activeTimeline = tl;
  };

  const onOpenClick = (): void => {
    openDrawer();
  };

  const onCloseClick = (): void => {
    closeDrawer(true);
  };

  const onNavLinkClick = (): void => {
    closeDrawer(false, true);
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (state === 'closed' || drawer.hasAttribute('hidden')) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer(true);
      return;
    }

    if (event.key === 'Tab') {
      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        focusElement(last);
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        focusElement(first);
      }
    }
  };

  const desktopMql =
    typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_NAV_DESKTOP_MEDIA_QUERY)
      : null;

  const onDesktopBreakpointChange = (event: MediaQueryListEvent): void => {
    if (event.matches && state !== 'closed') {
      closeDrawer(false, true);
    }
  };

  const reducedMotionMql = getReducedMotionMediaQuery();
  const onReducedMotionChange = (event: MediaQueryListEvent): void => {
    if (!event.matches || !activeTimeline) return;
    const wasClosing = state === 'closing';
    const shouldRestoreFocus = pendingRestoreFocus;
    killActiveTimeline();
    if (wasClosing) {
      completeClose(shouldRestoreFocus);
    } else if (state === 'opening') {
      completeOpen();
    }
  };

  const onPageHide = (): void => {
    if (state !== 'closed') {
      closeDrawer(false, true);
    } else {
      killActiveTimeline();
      setScrollLock(false);
    }
  };

  openBtn.addEventListener('click', onOpenClick);
  closeBtn.addEventListener('click', onCloseClick);
  for (const link of navLinks) {
    link.addEventListener('click', onNavLinkClick);
  }
  document.addEventListener('keydown', onKeyDown);
  desktopMql?.addEventListener('change', onDesktopBreakpointChange);
  reducedMotionMql?.addEventListener('change', onReducedMotionChange);
  window.addEventListener('pagehide', onPageHide);

  return () => {
    killActiveTimeline();
    if (state !== 'closed') {
      completeClose(false);
    } else {
      clearInlineMotionProps();
    }
    openBtn.removeEventListener('click', onOpenClick);
    closeBtn.removeEventListener('click', onCloseClick);
    for (const link of navLinks) {
      link.removeEventListener('click', onNavLinkClick);
    }
    document.removeEventListener('keydown', onKeyDown);
    desktopMql?.removeEventListener('change', onDesktopBreakpointChange);
    reducedMotionMql?.removeEventListener('change', onReducedMotionChange);
    window.removeEventListener('pagehide', onPageHide);
    delete drawer.dataset.mobileNavBound;
  };
}
