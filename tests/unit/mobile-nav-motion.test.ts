import gsap from 'gsap';
import { describe, expect, it, vi } from 'vitest';
import { editorialEase, techAccordionEase } from '../../src/lib/motion/easing';
import {
  MOBILE_NAV_CLOSE_DURATION_SEC,
  MOBILE_NAV_DESKTOP_MEDIA_QUERY,
  MOBILE_NAV_ITEM_STAGGER_SEC,
  MOBILE_NAV_OPEN_DURATION_SEC,
  initMobileNavMotion,
} from '../../src/lib/motion/mobile-nav-motion';

interface StubElement {
  id?: string;
  dataset: Record<string, string | undefined>;
  style: Record<string, string>;
  attributes: Map<string, string>;
  listeners: Map<string, Set<(event: unknown) => void>>;
  focus: ReturnType<typeof vi.fn>;
  setAttribute: (name: string, value: string) => void;
  removeAttribute: (name: string) => void;
  hasAttribute: (name: string) => boolean;
  getAttribute: (name: string) => string | null;
  addEventListener: (type: string, listener: (event: unknown) => void) => void;
  removeEventListener: (type: string, listener: (event: unknown) => void) => void;
  emit: (type: string, event?: unknown) => void;
  querySelector: <T = StubElement>(selector: string) => T | null;
  querySelectorAll: <T = StubElement>(selector: string) => T[];
}

function createStubElement(id?: string): StubElement {
  const attributes = new Map<string, string>();
  const listeners = new Map<string, Set<(event: unknown) => void>>();

  const el: StubElement = {
    id,
    dataset: {},
    style: {},
    attributes,
    listeners,
    focus: vi.fn(),
    setAttribute(name, value) {
      attributes.set(name, value);
    },
    removeAttribute(name) {
      attributes.delete(name);
    },
    hasAttribute(name) {
      return attributes.has(name);
    },
    getAttribute(name) {
      return attributes.get(name) ?? null;
    },
    addEventListener(type, listener) {
      const set = listeners.get(type) ?? new Set();
      set.add(listener);
      listeners.set(type, set);
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    emit(type, event = {}) {
      for (const listener of listeners.get(type) ?? []) {
        listener(event);
      }
    },
    querySelector: () => null,
    querySelectorAll: () => [],
  };

  return el;
}

interface RecordedTimeline {
  calls: Array<{ target: unknown; vars: Record<string, unknown>; position?: number | string }>;
  kill: ReturnType<typeof vi.fn>;
  complete: () => void;
}

function createMobileNavFixture(options?: { reducedMotion?: boolean }) {
  let reducedMotion = options?.reducedMotion ?? false;

  const openBtn = createStubElement('mobile-menu-open-btn');
  openBtn.setAttribute('aria-expanded', 'false');

  const drawer = createStubElement('mobile-nav-drawer');
  drawer.setAttribute('hidden', '');

  const closeBtn = createStubElement('mobile-menu-close-btn');
  const headerEl = createStubElement('header');
  const closeIconEl = createStubElement('close-icon');
  const navItems = [createStubElement('item-1'), createStubElement('item-2')];
  const dividers = [createStubElement('div-1'), createStubElement('div-2')];
  const navLinks = [createStubElement('link-1'), createStubElement('link-2')];
  const footerEl = createStubElement('footer');
  const themeBtn = createStubElement('drawer-theme-btn');

  const focusableElements = [closeBtn, ...navLinks, themeBtn];

  drawer.querySelector = <T = StubElement>(selector: string): T | null => {
    if (selector === '[data-mobile-nav-header]') return headerEl as unknown as T;
    if (selector === '[data-mobile-nav-close-icon]') return closeIconEl as unknown as T;
    if (selector === '[data-mobile-nav-footer]') return footerEl as unknown as T;
    return null;
  };

  drawer.querySelectorAll = <T = StubElement>(selector: string): T[] => {
    if (selector === '[data-mobile-nav-item]') return navItems as unknown as T[];
    if (selector === '[data-mobile-nav-divider]') return dividers as unknown as T[];
    if (selector === '[data-mobile-nav-link]') return navLinks as unknown as T[];
    if (selector.includes('a[href]')) return focusableElements as unknown as T[];
    return [];
  };

  const rootStub = {
    querySelector: <T = StubElement>(selector: string): T | null => {
      if (selector === '#mobile-menu-open-btn') return openBtn as unknown as T;
      if (selector === '#mobile-nav-drawer') return drawer as unknown as T;
      if (selector === '#mobile-menu-close-btn') return closeBtn as unknown as T;
      return null;
    },
  } as unknown as ParentNode;

  const docListeners = new Map<string, Set<(event: unknown) => void>>();
  const winListeners = new Map<string, Set<(event: unknown) => void>>();
  const mqlListeners = new Map<string, ((event: MediaQueryListEvent) => void) | null>();

  const body = { style: { overflow: '' } };
  let activeElement: unknown = openBtn;

  const documentStub = {
    body,
    get activeElement() {
      return activeElement;
    },
    set activeElement(el: unknown) {
      activeElement = el;
    },
    addEventListener(type: string, listener: (event: unknown) => void) {
      const set = docListeners.get(type) ?? new Set();
      set.add(listener);
      docListeners.set(type, set);
    },
    removeEventListener(type: string, listener: (event: unknown) => void) {
      docListeners.get(type)?.delete(listener);
    },
  };

  const windowStub = {
    matchMedia(query: string) {
      return {
        get matches() {
          if (query.includes('prefers-reduced-motion')) return reducedMotion;
          return false;
        },
        addEventListener(_type: string, listener: (event: MediaQueryListEvent) => void) {
          mqlListeners.set(query, listener);
        },
        removeEventListener(_type: string, listener: (event: MediaQueryListEvent) => void) {
          if (mqlListeners.get(query) === listener) {
            mqlListeners.set(query, null);
          }
        },
      };
    },
    addEventListener(type: string, listener: (event: unknown) => void) {
      const set = winListeners.get(type) ?? new Set();
      set.add(listener);
      winListeners.set(type, set);
    },
    removeEventListener(type: string, listener: (event: unknown) => void) {
      winListeners.get(type)?.delete(listener);
    },
  };

  vi.stubGlobal('document', documentStub);
  vi.stubGlobal('window', windowStub);

  const timelines: RecordedTimeline[] = [];
  const gsapSetSpy = vi.spyOn(gsap, 'set').mockImplementation(() => ({}) as gsap.core.Tween);
  const gsapTimelineSpy = vi.spyOn(gsap, 'timeline').mockImplementation((config) => {
    const record: RecordedTimeline = {
      calls: [],
      kill: vi.fn(),
      complete: () => {
        config?.onComplete?.();
      },
    };
    timelines.push(record);

    const tlStub = {
      to(target: unknown, vars: Record<string, unknown>, position?: number | string) {
        record.calls.push({ target, vars, position });
        return tlStub;
      },
      kill: record.kill,
    };

    return tlStub as unknown as gsap.core.Timeline;
  });

  const emitKeydown = (key: string, shiftKey = false) => {
    const preventDefault = vi.fn();
    for (const listener of docListeners.get('keydown') ?? []) {
      listener({ key, shiftKey, preventDefault });
    }
    return { preventDefault };
  };

  const emitPageHide = () => {
    for (const listener of winListeners.get('pagehide') ?? []) {
      listener({});
    }
  };

  const emitDesktopResize = (matches: boolean) => {
    mqlListeners.get(MOBILE_NAV_DESKTOP_MEDIA_QUERY)?.({
      matches,
    } as MediaQueryListEvent);
  };

  const setReducedMotion = (matches: boolean) => {
    reducedMotion = matches;
    mqlListeners.get('(prefers-reduced-motion: reduce)')?.({
      matches,
    } as MediaQueryListEvent);
  };

  const restore = () => {
    gsapSetSpy.mockRestore();
    gsapTimelineSpy.mockRestore();
    vi.unstubAllGlobals();
  };

  return {
    rootStub,
    openBtn,
    drawer,
    closeBtn,
    headerEl,
    closeIconEl,
    navItems,
    dividers,
    navLinks,
    footerEl,
    themeBtn,
    body,
    documentStub,
    timelines,
    gsapSetSpy,
    gsapTimelineSpy,
    emitKeydown,
    emitPageHide,
    emitDesktopResize,
    setReducedMotion,
    restore,
  };
}

describe('mobile navigation drawer GSAP choreography', () => {
  it('safely no-ops in non-browser SSR/Node contexts', () => {
    const cleanup = initMobileNavMotion();
    expect(typeof cleanup).toBe('function');
    cleanup();
  });

  it('runs GPU-composited GSAP open and close timelines with will-change cleanup and focus restoration', () => {
    const fixture = createMobileNavFixture();
    try {
      const cleanup = initMobileNavMotion(fixture.rootStub);
      expect(fixture.drawer.dataset.mobileNavBound).toBe('true');

      // Open drawer
      fixture.openBtn.emit('click');
      expect(fixture.drawer.hasAttribute('hidden')).toBe(false);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('true');
      expect(fixture.body.style.overflow).toBe('hidden');
      expect(fixture.closeBtn.focus).toHaveBeenCalledWith({ preventScroll: true });
      expect(fixture.timelines).toHaveLength(1);

      const openTl = fixture.timelines[0]!;
      const drawerOpenCall = openTl.calls.find((c) => c.target === fixture.drawer);
      expect(drawerOpenCall?.vars).toMatchObject({
        yPercent: 0,
        opacity: 1,
        duration: MOBILE_NAV_OPEN_DURATION_SEC,
        ease: techAccordionEase,
        force3D: true,
      });

      const itemsOpenCall = openTl.calls.find(
        (c) => Array.isArray(c.target) && c.target[0] === fixture.navItems[0],
      );
      expect(itemsOpenCall?.vars).toMatchObject({
        y: 0,
        opacity: 1,
        stagger: MOBILE_NAV_ITEM_STAGGER_SEC,
        force3D: true,
      });

      const dividersOpenCall = openTl.calls.find(
        (c) => Array.isArray(c.target) && c.target[0] === fixture.dividers[0],
      );
      expect(dividersOpenCall?.vars).toMatchObject({
        scaleX: 1,
        transformOrigin: 'left center',
        stagger: MOBILE_NAV_ITEM_STAGGER_SEC,
        force3D: true,
      });

      // Completing open clears temporary willChange and inline transform/opacity
      openTl.complete();
      const lastSetAfterOpen = fixture.gsapSetSpy.mock.calls.at(-1);
      expect(lastSetAfterOpen?.[1]).toEqual({ clearProps: 'transform,opacity,willChange' });

      // Close drawer via close button
      fixture.closeBtn.emit('click');
      expect(fixture.timelines).toHaveLength(2);
      expect(fixture.drawer.hasAttribute('hidden')).toBe(false);

      const closeTl = fixture.timelines[1]!;
      const drawerCloseCall = closeTl.calls.find((c) => c.target === fixture.drawer);
      expect(drawerCloseCall?.vars).toMatchObject({
        yPercent: -100,
        duration: MOBILE_NAV_CLOSE_DURATION_SEC,
        ease: editorialEase,
        force3D: true,
      });

      // Complete close -> hides drawer, resets aria-expanded & scroll lock, restores focus
      closeTl.complete();
      expect(fixture.drawer.hasAttribute('hidden')).toBe(true);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('false');
      expect(fixture.body.style.overflow).toBe('');
      expect(fixture.openBtn.focus).toHaveBeenCalledWith({ preventScroll: true });

      cleanup();
      expect(fixture.drawer.dataset.mobileNavBound).toBeUndefined();
    } finally {
      fixture.restore();
    }
  });

  it('handles rapid open/close interruption safely without leaving drawer stuck hidden or wedged', () => {
    const fixture = createMobileNavFixture();
    try {
      const cleanup = initMobileNavMotion(fixture.rootStub);

      // Start open
      fixture.openBtn.emit('click');
      expect(fixture.timelines).toHaveLength(1);

      // Interrupt open mid-flight with Escape
      const esc = fixture.emitKeydown('Escape');
      expect(esc.preventDefault).toHaveBeenCalledTimes(1);
      expect(fixture.timelines[0]!.kill).toHaveBeenCalledTimes(1);
      expect(fixture.timelines).toHaveLength(2);

      // Interrupt close mid-flight by tapping open again
      const setCountBeforeReopen = fixture.gsapSetSpy.mock.calls.length;
      fixture.openBtn.emit('click');
      expect(fixture.timelines[1]!.kill).toHaveBeenCalledTimes(1);
      expect(fixture.timelines).toHaveLength(3);
      expect(fixture.drawer.hasAttribute('hidden')).toBe(false);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('true');

      // Re-opening mid-close must animate from live state rather than snapping drawer back to yPercent: -100
      const setsDuringReopen = fixture.gsapSetSpy.mock.calls.slice(setCountBeforeReopen);
      const resetToOffscreen = setsDuringReopen.some(
        ([target, vars]) =>
          target === fixture.drawer &&
          typeof vars === 'object' &&
          vars !== null &&
          'yPercent' in vars &&
          (vars as Record<string, unknown>).yPercent === -100,
      );
      expect(resetToOffscreen).toBe(false);

      fixture.timelines[2]!.complete();
      expect(fixture.drawer.hasAttribute('hidden')).toBe(false);
      expect(fixture.body.style.overflow).toBe('hidden');

      cleanup();
    } finally {
      fixture.restore();
    }
  });

  it('traps Tab and Shift+Tab focus inside the open drawer and cleans up on link tap, desktop resize, and pagehide', () => {
    const fixture = createMobileNavFixture();
    try {
      const cleanup = initMobileNavMotion(fixture.rootStub);

      fixture.openBtn.emit('click');
      fixture.timelines[0]!.complete();

      // Tab from last focusable wraps to first (closeBtn)
      fixture.documentStub.activeElement = fixture.themeBtn;
      const tabWrap = fixture.emitKeydown('Tab', false);
      expect(tabWrap.preventDefault).toHaveBeenCalledTimes(1);
      expect(fixture.closeBtn.focus).toHaveBeenLastCalledWith({ preventScroll: true });

      // Shift+Tab from first focusable wraps to last (themeBtn)
      fixture.documentStub.activeElement = fixture.closeBtn;
      const shiftTabWrap = fixture.emitKeydown('Tab', true);
      expect(shiftTabWrap.preventDefault).toHaveBeenCalledTimes(1);
      expect(fixture.themeBtn.focus).toHaveBeenCalledWith({ preventScroll: true });

      // Tapping a nav link immediately closes and unlocks scroll without stealing focus back
      fixture.openBtn.focus.mockClear();
      fixture.navLinks[0]!.emit('click');
      expect(fixture.drawer.hasAttribute('hidden')).toBe(true);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('false');
      expect(fixture.body.style.overflow).toBe('');
      expect(fixture.openBtn.focus).not.toHaveBeenCalled();

      // Reopen then resize to desktop (>= 768px) -> instant cleanup
      fixture.openBtn.emit('click');
      fixture.emitDesktopResize(true);
      expect(fixture.timelines[1]!.kill).toHaveBeenCalledTimes(1);
      expect(fixture.drawer.hasAttribute('hidden')).toBe(true);
      expect(fixture.body.style.overflow).toBe('');

      // Reopen then fire pagehide -> instant cleanup
      fixture.openBtn.emit('click');
      fixture.emitPageHide();
      expect(fixture.timelines[2]!.kill).toHaveBeenCalledTimes(1);
      expect(fixture.drawer.hasAttribute('hidden')).toBe(true);
      expect(fixture.body.style.overflow).toBe('');

      cleanup();
    } finally {
      fixture.restore();
    }
  });

  it('bypasses GSAP timelines and toggles state instantaneously under prefers-reduced-motion: reduce', () => {
    const fixture = createMobileNavFixture({ reducedMotion: true });
    try {
      const cleanup = initMobileNavMotion(fixture.rootStub);

      fixture.openBtn.emit('click');
      expect(fixture.gsapTimelineSpy).not.toHaveBeenCalled();
      expect(fixture.drawer.hasAttribute('hidden')).toBe(false);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('true');
      expect(fixture.body.style.overflow).toBe('hidden');
      expect(fixture.closeBtn.focus).toHaveBeenCalledWith({ preventScroll: true });

      fixture.closeBtn.emit('click');
      expect(fixture.gsapTimelineSpy).not.toHaveBeenCalled();
      expect(fixture.drawer.hasAttribute('hidden')).toBe(true);
      expect(fixture.openBtn.getAttribute('aria-expanded')).toBe('false');
      expect(fixture.body.style.overflow).toBe('');
      expect(fixture.openBtn.focus).toHaveBeenCalledWith({ preventScroll: true });

      cleanup();
    } finally {
      fixture.restore();
    }
  });
});
