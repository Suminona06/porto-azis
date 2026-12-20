import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getReducedMotionMediaQuery, prefersReducedMotion, techAccordionEase } from './easing';
import {
  applyPrimitivesReducedMotion,
  createBlockMaskTween,
  createCipherTextTween,
  createImageCurtainTween,
  onPreloaderReady,
  prepareBlockMaskState,
  prepareImageCurtainState,
} from './primitives';

gsap.registerPlugin(ScrollTrigger);

const JOURNEY_DIM_OPACITY = 0.22;
const JOURNEY_FEATHER_WORDS = 4;
export const TECH_ACCORDION_DURATION_SEC = 0.56;
export const TECH_ACCORDION_ICON_DURATION_SEC = 0.42;
export const TECH_ACCORDION_STAGGER_SEC = 0.04;
export const CERTIFICATE_DRAG_SUPPRESS_PX = 6;
export const CERTIFICATE_STEP_DURATION_SEC = 0.72;
export const CERTIFICATE_TRACK_SMOOTH_SEC = 0.28;

interface CertificateLightboxItem {
  id: string;
  num: string;
  title: string;
  issuer: string;
  category: string;
  issuedYear: string;
  credentialId: string;
  verifyUrl: string;
  imageUrl: string;
}

/**
 * Pure helper computing continuous `[minThumb..1]` `scaleX` progress for the
 * Certificates horizontal rail hairline track bar.
 */
export function computeCertificateTrackProgress(
  scrollLeft: number,
  maxScroll: number,
  totalCount: number,
): number {
  if (totalCount <= 0) return 0;
  const minThumb = Math.min(1, 1 / totalCount);
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 1;
  const ratio = Math.min(1, Math.max(0, (Number.isFinite(scrollLeft) ? scrollLeft : 0) / maxScroll));
  return Number((minThumb + (1 - minThumb) * ratio).toFixed(4));
}

/**
 * Pure helper resolving the zero-based active certificate index from the horizontal
 * rail `scrollLeft`, relative card offsets, and maximum scroll extent.
 */
export function computeCertificateActiveIndex(
  scrollLeft: number,
  cardOffsets: number[],
  maxScroll: number,
): number {
  const count = cardOffsets.length;
  if (count <= 1) return 0;
  const raw = Math.max(0, Number.isFinite(scrollLeft) ? scrollLeft : 0);
  const clamped = Number.isFinite(maxScroll) && maxScroll > 0 ? Math.min(maxScroll, raw) : raw;
  if (clamped <= 2) return 0;

  let closestIdx = 0;
  let smallestDist = Infinity;
  for (let i = 0; i < count; i += 1) {
    const offset = cardOffsets[i] ?? 0;
    const dist = Math.abs(offset - clamped);
    if (dist < smallestDist) {
      smallestDist = dist;
      closestIdx = i;
    }
  }
  return closestIdx;
}

/**
 * Pure helper computing the clamped horizontal `scrollLeft` target for
 * Previous/Next stepping and arrow-key navigation.
 */
export function computeCertificateStepTarget(
  currentScrollLeft: number,
  stepPx: number,
  direction: -1 | 1,
  maxScroll: number,
): number {
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 0;
  const safeStep = Math.max(0, Number.isFinite(stepPx) ? stepPx : 0);
  const safeCurrent = Number.isFinite(currentScrollLeft) ? currentScrollLeft : 0;
  return Math.min(maxScroll, Math.max(0, Math.round(safeCurrent + direction * safeStep)));
}

/**
 * Pure helper computing the vertical document scroll target for a sticky milestone card
 * using the deck's natural flow position and preceding card heights (immune to stuck offsets).
 */
export function computeActivityScrollTarget(
  deckTopDocY: number,
  precedingHeightsSum: number,
  stickyTopPx: number,
): number {
  return Math.max(0, Math.round(deckTopDocY + precedingHeightsSum - stickyTopPx));
}

/**
 * Pure helper computing `[0..total]` per-word opacity for bidirectional scroll-scrubbed
 * journal illumination (`0.22` dimmed start -> `1` full contrast end).
 */
export function computeJourneyWordOpacity(
  wordIndex: number,
  totalWords: number,
  progress: number,
): number {
  if (totalWords <= 0) return 1;
  const clamped = Math.min(1, Math.max(0, progress));
  if (clamped >= 1) return 1;
  if (clamped <= 0) return JOURNEY_DIM_OPACITY;

  const head = clamped * (totalWords + JOURNEY_FEATHER_WORDS);
  const wordT = Math.min(1, Math.max(0, (head - wordIndex) / JOURNEY_FEATHER_WORDS));
  return Number((JOURNEY_DIM_OPACITY + (1 - JOURNEY_DIM_OPACITY) * wordT).toFixed(3));
}

/**
 * Orchestrates `/about` motion:
 * - Concurrent 3-part Hero entrance (`<CipherText />` 800ms, `<BlockMaskReveal />` 700ms, `<ImageCurtainReveal />` 700ms)
 *   synchronized with `azis:preloader-complete`
 * - Bidirectional GSAP `ScrollTrigger` (`scrub: true`) word-by-word journal illumination
 * - Strict `prefers-reduced-motion: reduce` fallback + runtime media-query listener
 */
export function initAboutMotion(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const aboutHeroEl = document.querySelector<HTMLElement>('[data-about-hero]');
  const aboutCipherEl = document.querySelector<HTMLElement>('[data-about-cipher]');
  const aboutMaskEl = document.querySelector<HTMLElement>('[data-about-mask]');
  const aboutCurtainEl = document.querySelector<HTMLElement>('[data-about-curtain]');
  const journeyJournalEl = document.querySelector<HTMLElement>('[data-journey-journal]');
  const journeyWordEls = Array.from(document.querySelectorAll<HTMLElement>('[data-journey-word]'));
  const interestParagraphEls = Array.from(
    document.querySelectorAll<HTMLElement>('[data-interest-paragraph]'),
  );
  const interestWordEls = Array.from(document.querySelectorAll<HTMLElement>('[data-interest-word]'));
  const interestMediaFrameEl = document.querySelector<HTMLElement>('[data-interest-media-frame]');
  const interestParallaxEl = document.querySelector<HTMLImageElement>('img[data-interest-parallax]');
  const techStackSectionEl = document.querySelector<HTMLElement>('[data-tech-stack-section]');
  const techRevealEls = Array.from(
    techStackSectionEl?.querySelectorAll<HTMLElement>('[data-tech-reveal]') ?? [],
  );
  const techTriggers = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-tech-accordion-trigger]'),
  );
  const activitiesSectionEl = document.querySelector<HTMLElement>('[data-activities-section]');
  const activitiesRevealEls = Array.from(
    activitiesSectionEl?.querySelectorAll<HTMLElement>('[data-activities-reveal]') ?? [],
  );
  const activitiesDeckEl = document.querySelector<HTMLElement>('[data-activities-deck]');
  const activityCards = Array.from(
    activitiesDeckEl?.querySelectorAll<HTMLElement>('[data-activity-card]') ?? [],
  );
  const certificatesSectionEl = document.querySelector<HTMLElement>('[data-certificates-section]');
  const certificatesRevealEls = Array.from(
    certificatesSectionEl?.querySelectorAll<HTMLElement>('[data-certificates-reveal]') ?? [],
  );
  const certificatesRailEl =
    certificatesSectionEl?.querySelector<HTMLElement>('[data-certificates-rail]') ?? null;
  const certificateCards = Array.from(
    certificatesRailEl?.querySelectorAll<HTMLElement>('[data-certificate-card]') ?? [],
  );
  const certificatePrevBtn =
    certificatesSectionEl?.querySelector<HTMLButtonElement>('[data-certificates-prev]') ?? null;
  const certificateNextBtn =
    certificatesSectionEl?.querySelector<HTMLButtonElement>('[data-certificates-next]') ?? null;
  const certificateCounterEl =
    certificatesSectionEl?.querySelector<HTMLElement>('[data-certificates-counter]') ?? null;
  const certificateTrackEl =
    certificatesSectionEl?.querySelector<HTMLElement>('[data-certificates-track]') ?? null;
  const certificateTrackFillEl =
    certificatesSectionEl?.querySelector<HTMLElement>('[data-certificates-track-fill]') ?? null;
  const certificatePayloadEl =
    certificatesSectionEl?.querySelector<HTMLScriptElement>('[data-certificates-payload]') ?? null;
  const lightboxEl =
    certificatesSectionEl?.querySelector<HTMLElement>('[data-certificates-lightbox]') ?? null;
  const lightboxBackdropEl =
    lightboxEl?.querySelector<HTMLElement>('[data-certificates-lightbox-backdrop]') ?? null;
  const lightboxPanelEl =
    lightboxEl?.querySelector<HTMLElement>('[data-certificates-lightbox-panel]') ?? null;

  let activeCtx: gsap.Context | null = null;
  let heroTl: gsap.core.Timeline | null = null;
  let railScrollTween: gsap.core.Tween | null = null;
  let lightboxTl: gsap.core.Timeline | null = null;
  let cancelPreloaderWait: (() => void) | null = null;
  let entrancePlayed = false;
  let syncCertificateUi: ((immediate?: boolean) => void) | null = null;
  const panelTimelines = new Map<HTMLElement, gsap.core.Timeline>();
  const cleanups: Array<() => void> = [];

  const applyWordProgress = (wordEls: HTMLElement[], progress: number) => {
    const total = wordEls.length;
    for (let i = 0; i < total; i += 1) {
      const word = wordEls[i];
      if (!word) continue;
      word.style.opacity = String(computeJourneyWordOpacity(i, total, progress));
    }
  };

  const applyStaticReducedState = () => {
    heroTl?.kill();
    heroTl = null;
    for (const panelTl of panelTimelines.values()) {
      panelTl.kill();
    }
    panelTimelines.clear();
    activeCtx?.revert();
    activeCtx = null;

    applyPrimitivesReducedMotion(aboutHeroEl ?? document);

    for (const word of journeyWordEls) {
      word.style.opacity = '1';
    }

    for (const word of interestWordEls) {
      word.style.opacity = '1';
    }

    if (interestParallaxEl) {
      gsap.set(interestParallaxEl, { yPercent: 0, clearProps: 'transform' });
    }

    for (const el of techRevealEls) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
    }

    for (const el of activitiesRevealEls) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
    }

    railScrollTween?.kill();
    railScrollTween = null;
    lightboxTl?.kill();
    lightboxTl = null;

    for (const el of certificatesRevealEls) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
    }

    for (const card of certificateCards) {
      gsap.set(card, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
    }

    if (lightboxBackdropEl) {
      gsap.set(lightboxBackdropEl, { opacity: 1, clearProps: 'opacity' });
    }
    if (lightboxPanelEl) {
      gsap.set(lightboxPanelEl, { opacity: 1, y: 0, scale: 1, clearProps: 'opacity,transform' });
    }
    syncCertificateUi?.(true);

    for (const trigger of techTriggers) {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const iconEl = trigger.querySelector<SVGElement>('[data-accordion-icon]');
      const vertEl = trigger.querySelector<SVGLineElement>('[data-accordion-symbol-vert]');
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      if (iconEl) {
        gsap.set(iconEl, { rotation: 0, clearProps: 'transform' });
      }
      if (vertEl) {
        gsap.set(vertEl, { scaleY: isOpen ? 0 : 1, opacity: isOpen ? 0 : 1 });
      }
      if (!panel) continue;
      if (isOpen) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
      gsap.set(panel, { clearProps: 'height,opacity' });
      const items = Array.from(panel.querySelectorAll<HTMLElement>('[data-tech-item]'));
      for (const item of items) {
        gsap.set(item, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
      }
    }
  };

  const stageMotionContext = () => {
    if (prefersReducedMotion()) {
      entrancePlayed = true;
      applyStaticReducedState();
      return;
    }

    activeCtx = gsap.context(() => {
      if (aboutMaskEl) {
        prepareBlockMaskState(aboutMaskEl);
      }
      if (aboutCurtainEl) {
        prepareImageCurtainState(aboutCurtainEl);
      }

      const tl = gsap.timeline({ paused: true });
      heroTl = tl;

      if (aboutCipherEl) {
        tl.add(
          createCipherTextTween(aboutCipherEl, {
            durationMs: 800,
            frameIntervalMs: 36,
            charset: 'alnum',
          }),
          0,
        );
      }

      if (aboutMaskEl) {
        tl.add(
          createBlockMaskTween(aboutMaskEl, {
            durationMs: 700,
            expandShare: 0.5,
          }),
          0,
        );
      }

      if (aboutCurtainEl) {
        tl.add(
          createImageCurtainTween(aboutCurtainEl, {
            durationMs: 700,
          }),
          0,
        );
      }

      const bindWordIllumination = (
        triggerEl: HTMLElement,
        wordEls: HTMLElement[],
        start: string,
        end: string,
      ) => {
        if (wordEls.length === 0) return;
        applyWordProgress(wordEls, 0);

        ScrollTrigger.create({
          trigger: triggerEl,
          start,
          end,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            applyWordProgress(wordEls, self.progress);
          },
          onLeaveBack: () => {
            applyWordProgress(wordEls, 0);
          },
          onLeave: () => {
            applyWordProgress(wordEls, 1);
          },
        });
      };

      if (journeyJournalEl) {
        bindWordIllumination(journeyJournalEl, journeyWordEls, 'top 82%', 'bottom 45%');
      }

      for (const paragraphEl of interestParagraphEls) {
        const words = Array.from(paragraphEl.querySelectorAll<HTMLElement>('[data-interest-word]'));
        bindWordIllumination(paragraphEl, words, 'top 84%', 'bottom 50%');
      }

      if (interestMediaFrameEl && interestParallaxEl) {
        gsap.fromTo(
          interestParallaxEl,
          { yPercent: -15 },
          {
            yPercent: 15,
            ease: 'none',
            scrollTrigger: {
              trigger: interestMediaFrameEl,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }

      if (techStackSectionEl && techRevealEls.length > 0) {
        gsap.fromTo(
          techRevealEls,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: techAccordionEase,
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: techStackSectionEl,
              start: 'top 85%',
              once: true,
            },
          },
        );
      }

      if (activitiesSectionEl && activitiesRevealEls.length > 0) {
        gsap.fromTo(
          activitiesRevealEls,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: techAccordionEase,
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: activitiesSectionEl,
              start: 'top 85%',
              once: true,
            },
          },
        );
      }

      if (certificatesSectionEl && certificatesRevealEls.length > 0) {
        gsap.fromTo(
          certificatesRevealEls,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.08,
            ease: techAccordionEase,
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: certificatesSectionEl,
              start: 'top 85%',
              once: true,
            },
          },
        );
      }

      if (certificatesRailEl && certificateCards.length > 0) {
        gsap.fromTo(
          certificateCards,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.07,
            ease: techAccordionEase,
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: certificatesRailEl,
              start: 'top 88%',
              once: true,
            },
          },
        );
      }
    });
  };

  const toggleTechAccordion = (trigger: HTMLButtonElement) => {
    const panelId = trigger.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    const currentlyOpen = trigger.getAttribute('aria-expanded') === 'true';
    const nextOpen = !currentlyOpen;
    trigger.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');

    const iconEl = trigger.querySelector<SVGElement>('[data-accordion-icon]');
    const vertEl = trigger.querySelector<SVGLineElement>('[data-accordion-symbol-vert]');
    const items = Array.from(panel.querySelectorAll<HTMLElement>('[data-tech-item]'));
    panelTimelines.get(panel)?.kill();
    panelTimelines.delete(panel);

    if (prefersReducedMotion()) {
      if (iconEl) {
        gsap.set(iconEl, { rotation: 0 });
      }
      if (vertEl) {
        gsap.set(vertEl, { scaleY: nextOpen ? 0 : 1, opacity: nextOpen ? 0 : 1 });
      }
      if (nextOpen) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
      gsap.set(panel, { clearProps: 'height,opacity' });
      for (const item of items) {
        gsap.set(item, { opacity: 1, y: 0, clearProps: 'opacity,transform' });
      }
      return;
    }

    if (nextOpen) {
      panel.removeAttribute('hidden');
      const tl = gsap.timeline({
        onComplete: () => {
          panelTimelines.delete(panel);
          ScrollTrigger.refresh();
        },
      });
      if (iconEl) {
        tl.to(
          iconEl,
          {
            rotation: 180,
            duration: TECH_ACCORDION_ICON_DURATION_SEC,
            ease: techAccordionEase,
          },
          0,
        );
      }
      if (vertEl) {
        tl.to(
          vertEl,
          {
            scaleY: 0,
            opacity: 0,
            duration: TECH_ACCORDION_ICON_DURATION_SEC * 0.8,
            ease: techAccordionEase,
          },
          0,
        );
      }
      tl.fromTo(
        panel,
        { height: 0, opacity: 0 },
        {
          height: 'auto',
          opacity: 1,
          duration: TECH_ACCORDION_DURATION_SEC,
          ease: techAccordionEase,
          clearProps: 'height,opacity',
        },
        0,
      );
      if (items.length > 0) {
        tl.fromTo(
          items,
          { opacity: 0, y: -6 },
          {
            opacity: 1,
            y: 0,
            duration: 0.36,
            stagger: TECH_ACCORDION_STAGGER_SEC,
            ease: techAccordionEase,
            clearProps: 'opacity,transform',
          },
          0.08,
        );
      }
      panelTimelines.set(panel, tl);
    } else {
      const startHeight = panel.offsetHeight;
      const tl = gsap.timeline({
        onComplete: () => {
          panel.setAttribute('hidden', '');
          gsap.set(panel, { clearProps: 'height,opacity' });
          for (const item of items) {
            gsap.set(item, { clearProps: 'opacity,transform' });
          }
          panelTimelines.delete(panel);
          ScrollTrigger.refresh();
        },
      });
      if (iconEl) {
        tl.to(
          iconEl,
          {
            rotation: 0,
            duration: TECH_ACCORDION_ICON_DURATION_SEC,
            ease: techAccordionEase,
          },
          0,
        );
      }
      if (vertEl) {
        tl.to(
          vertEl,
          {
            scaleY: 1,
            opacity: 1,
            duration: TECH_ACCORDION_ICON_DURATION_SEC * 0.85,
            ease: techAccordionEase,
          },
          0.04,
        );
      }
      tl.fromTo(
        panel,
        { height: startHeight, opacity: 1 },
        {
          height: 0,
          opacity: 0,
          duration: TECH_ACCORDION_DURATION_SEC,
          ease: techAccordionEase,
        },
        0,
      );
      panelTimelines.set(panel, tl);
    }
  };

  for (const trigger of techTriggers) {
    if (trigger.getAttribute('data-tech-bound') === 'true') continue;
    trigger.setAttribute('data-tech-bound', 'true');
    const onClick = () => toggleTechAccordion(trigger);
    trigger.addEventListener('click', onClick);
    cleanups.push(() => {
      trigger.removeEventListener('click', onClick);
      trigger.removeAttribute('data-tech-bound');
    });
  }

  const syncNavbarHeightVar = () => {
    const header = document.querySelector<HTMLElement>('header');
    if (header && header.offsetHeight > 0) {
      document.documentElement.style.setProperty('--navbar-height', `${header.offsetHeight}px`);
    }
  };
  syncNavbarHeightVar();
  window.addEventListener('resize', syncNavbarHeightVar, { passive: true });
  cleanups.push(() => {
    window.removeEventListener('resize', syncNavbarHeightVar);
  });

  if (activitiesDeckEl && activityCards.length > 0) {
    activityCards.forEach((card, cardIdx) => {
      const headerBtn = card.querySelector<HTMLButtonElement>('[data-activity-header]');
      if (!headerBtn || headerBtn.getAttribute('data-activity-bound') === 'true') return;
      headerBtn.setAttribute('data-activity-bound', 'true');

      const onHeaderClick = () => {
        const deckTopDocY = activitiesDeckEl.getBoundingClientRect().top + window.scrollY;
        let precedingHeightsSum = 0;
        for (let k = 0; k < cardIdx; k += 1) {
          precedingHeightsSum += activityCards[k]?.offsetHeight ?? 0;
        }
        const stickyTopPx = parseFloat(window.getComputedStyle(card).top) || 0;
        const targetY = computeActivityScrollTarget(deckTopDocY, precedingHeightsSum, stickyTopPx);
        window.scrollTo({
          top: targetY,
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
      };

      headerBtn.addEventListener('click', onHeaderClick);
      cleanups.push(() => {
        headerBtn.removeEventListener('click', onHeaderClick);
        headerBtn.removeAttribute('data-activity-bound');
      });
    });
  }

  if (
    certificatesSectionEl &&
    certificatesRailEl &&
    certificateCards.length > 0 &&
    certificatesSectionEl.getAttribute('data-certificates-bound') !== 'true'
  ) {
    certificatesSectionEl.setAttribute('data-certificates-bound', 'true');

    const totalCards = certificateCards.length;
    const totalLabel = String(totalCards).padStart(2, '0');
    const setTrackScaleX = certificateTrackFillEl
      ? gsap.quickTo(certificateTrackFillEl, 'scaleX', {
          duration: CERTIFICATE_TRACK_SMOOTH_SEC,
          ease: 'power3.out',
        })
      : null;

    let certificateItems: CertificateLightboxItem[] = [];
    if (certificatePayloadEl?.textContent) {
      try {
        const parsed = JSON.parse(certificatePayloadEl.textContent) as unknown;
        if (Array.isArray(parsed)) {
          certificateItems = parsed as CertificateLightboxItem[];
        }
      } catch {
        certificateItems = [];
      }
    }

    const getMaxScroll = () =>
      Math.max(0, certificatesRailEl.scrollWidth - certificatesRailEl.clientWidth);

    const getCardOffsets = () => {
      const railRect = certificatesRailEl.getBoundingClientRect();
      return certificateCards.map(
        (card) => card.getBoundingClientRect().left - railRect.left + certificatesRailEl.scrollLeft,
      );
    };

    const getStepPx = () => {
      if (certificateCards.length >= 2) {
        const offsets = getCardOffsets();
        const delta = (offsets[1] ?? 0) - (offsets[0] ?? 0);
        if (delta > 0) return delta;
      }
      return certificateCards[0]?.offsetWidth ?? 360;
    };

    const applyTrackScale = (scaleX: number, immediate: boolean) => {
      if (!certificateTrackFillEl) return;
      if (!setTrackScaleX) {
        gsap.set(certificateTrackFillEl, { scaleX });
        return;
      }
      if (immediate || prefersReducedMotion()) {
        setTrackScaleX(scaleX, scaleX);
      } else {
        setTrackScaleX(scaleX);
      }
    };

    const updateCertificateUi = (immediate = false) => {
      const maxScroll = getMaxScroll();
      const currentScroll = certificatesRailEl.scrollLeft;
      const scaleX = computeCertificateTrackProgress(currentScroll, maxScroll, totalCards);
      applyTrackScale(scaleX, immediate);

      const activeIdx = computeCertificateActiveIndex(currentScroll, getCardOffsets(), maxScroll);
      const counterText = `${String(activeIdx + 1).padStart(2, '0')} / ${totalLabel}`;
      if (certificateCounterEl && certificateCounterEl.textContent !== counterText) {
        certificateCounterEl.textContent = counterText;
      }
      if (certificateTrackEl) {
        certificateTrackEl.setAttribute('aria-valuenow', String(activeIdx + 1));
        certificateTrackEl.setAttribute('aria-valuetext', counterText);
      }
      if (certificatePrevBtn) {
        certificatePrevBtn.disabled = maxScroll <= 0 || currentScroll <= 2;
      }
      if (certificateNextBtn) {
        certificateNextBtn.disabled = maxScroll <= 0 || currentScroll >= maxScroll - 2;
      }
    };

    syncCertificateUi = updateCertificateUi;

    const scrollRailTo = (targetPx: number, immediate = false) => {
      const maxScroll = getMaxScroll();
      const clamped = Math.min(maxScroll, Math.max(0, Math.round(targetPx)));
      railScrollTween?.kill();
      railScrollTween = null;

      if (immediate || prefersReducedMotion()) {
        certificatesRailEl.scrollLeft = clamped;
        updateCertificateUi(true);
        return;
      }

      const proxy = { x: certificatesRailEl.scrollLeft };
      railScrollTween = gsap.to(proxy, {
        x: clamped,
        duration: CERTIFICATE_STEP_DURATION_SEC,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: () => {
          certificatesRailEl.scrollLeft = proxy.x;
        },
        onComplete: () => {
          railScrollTween = null;
          updateCertificateUi(false);
        },
      });
    };

    const stepRail = (direction: -1 | 1) => {
      const target = computeCertificateStepTarget(
        certificatesRailEl.scrollLeft,
        getStepPx(),
        direction,
        getMaxScroll(),
      );
      scrollRailTo(target);
    };

    const onPrevClick = () => stepRail(-1);
    const onNextClick = () => stepRail(1);
    certificatePrevBtn?.addEventListener('click', onPrevClick);
    certificateNextBtn?.addEventListener('click', onNextClick);

    const onRailScroll = () => updateCertificateUi(false);
    certificatesRailEl.addEventListener('scroll', onRailScroll, { passive: true });

    let isDragging = false;
    let dragDistance = 0;
    let startX = 0;
    let startScrollLeft = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocityX = 0;
    let suppressNextClick = false;
    let activePointerId: number | null = null;

    const endDrag = (pointerId?: number) => {
      if (!isDragging) return;
      if (pointerId !== undefined && activePointerId !== null && pointerId !== activePointerId) {
        return;
      }
      isDragging = false;
      activePointerId = null;
      certificatesRailEl.classList.remove('is-dragging');
      if (dragDistance > CERTIFICATE_DRAG_SUPPRESS_PX) {
        suppressNextClick = true;
        if (!prefersReducedMotion()) {
          const momentumTarget = certificatesRailEl.scrollLeft - velocityX * 180;
          scrollRailTo(momentumTarget);
        } else {
          updateCertificateUi(true);
        }
        window.setTimeout(() => {
          suppressNextClick = false;
        }, 0);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      railScrollTween?.kill();
      railScrollTween = null;
      isDragging = true;
      activePointerId = event.pointerId;
      dragDistance = 0;
      startX = event.clientX;
      startScrollLeft = certificatesRailEl.scrollLeft;
      lastX = event.clientX;
      lastTime = performance.now();
      velocityX = 0;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isDragging || event.pointerId !== activePointerId) return;
      const dx = event.clientX - startX;
      dragDistance = Math.max(dragDistance, Math.abs(dx));
      if (dragDistance > CERTIFICATE_DRAG_SUPPRESS_PX) {
        certificatesRailEl.classList.add('is-dragging');
        event.preventDefault();
        certificatesRailEl.scrollLeft = startScrollLeft - dx;
      }
      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      velocityX = (event.clientX - lastX) / dt;
      lastX = event.clientX;
      lastTime = now;
    };

    const onPointerUp = (event: PointerEvent) => endDrag(event.pointerId);
    const onPointerCancel = (event: PointerEvent) => endDrag(event.pointerId);

    const onRailClickCapture = (event: MouseEvent) => {
      if (suppressNextClick) {
        event.preventDefault();
        event.stopPropagation();
        suppressNextClick = false;
      }
    };

    certificatesRailEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    certificatesRailEl.addEventListener('click', onRailClickCapture, true);

    let lastTrackPointerAt = 0;
    const scrubTrackToClientX = (clientX: number) => {
      if (!certificateTrackEl) return;
      const rect = certificateTrackEl.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      scrollRailTo(ratio * getMaxScroll());
    };

    const onTrackPointerDown = (event: PointerEvent) => {
      lastTrackPointerAt = performance.now();
      scrubTrackToClientX(event.clientX);
    };

    const onTrackClick = (event: MouseEvent) => {
      if (performance.now() - lastTrackPointerAt < 400) return;
      scrubTrackToClientX(event.clientX);
    };

    const onTrackKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepRail(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepRail(1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollRailTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollRailTo(getMaxScroll());
      }
    };

    certificateTrackEl?.addEventListener('pointerdown', onTrackPointerDown);
    certificateTrackEl?.addEventListener('click', onTrackClick);
    certificateTrackEl?.addEventListener('keydown', onTrackKeyDown);

    const onSectionKeyDown = (event: KeyboardEvent) => {
      if (lightboxEl && !lightboxEl.hasAttribute('hidden')) return;
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (
        target === certificatesRailEl ||
        target === certificatePrevBtn ||
        target === certificateNextBtn
      ) {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          stepRail(-1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          stepRail(1);
        }
      }
    };
    certificatesSectionEl.addEventListener('keydown', onSectionKeyDown);

    let resizeRaf = 0;
    const onResizeCertificates = () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        updateCertificateUi(true);
        ScrollTrigger.refresh();
      });
    };
    window.addEventListener('resize', onResizeCertificates, { passive: true });

    const certImages = Array.from(
      certificatesRailEl.querySelectorAll<HTMLImageElement>('img[data-certificate-image]'),
    );
    const onImageLoadRefresh = () => {
      updateCertificateUi(true);
      ScrollTrigger.refresh();
    };
    for (const img of certImages) {
      if (!img.complete) {
        img.addEventListener('load', onImageLoadRefresh, { once: true });
      }
    }

    const lightboxCloseBtn = lightboxEl?.querySelector<HTMLButtonElement>('[data-lightbox-close]') ?? null;
    const lightboxPrevBtn = lightboxEl?.querySelector<HTMLButtonElement>('[data-lightbox-prev]') ?? null;
    const lightboxNextBtn = lightboxEl?.querySelector<HTMLButtonElement>('[data-lightbox-next]') ?? null;
    const lightboxImg = lightboxEl?.querySelector<HTMLImageElement>('[data-lightbox-image]') ?? null;
    const lightboxTitle = lightboxEl?.querySelector<HTMLElement>('[data-lightbox-title]') ?? null;
    const lightboxIssuer = lightboxEl?.querySelector<HTMLElement>('[data-lightbox-issuer]') ?? null;
    const lightboxMeta = lightboxEl?.querySelector<HTMLElement>('[data-lightbox-meta]') ?? null;
    const lightboxCounter = lightboxEl?.querySelector<HTMLElement>('[data-lightbox-counter]') ?? null;
    const lightboxCredId =
      lightboxEl?.querySelector<HTMLElement>('[data-lightbox-credential-id]') ?? null;
    const lightboxVerify = lightboxEl?.querySelector<HTMLAnchorElement>('[data-lightbox-verify]') ?? null;
    const credIdLabel = lightboxEl?.getAttribute('data-credential-id-label') || 'ID';

    let lightboxIndex = 0;
    let isLightboxOpen = false;
    let lastLightboxTrigger: HTMLElement | null = null;
    let savedBodyOverflow: string | null = null;

    const renderLightboxItem = (index: number) => {
      const item = certificateItems[index];
      if (!item) return;
      lightboxIndex = index;
      const counterText = `${item.num} / ${totalLabel}`;
      if (lightboxCounter) lightboxCounter.textContent = counterText;
      if (lightboxMeta) {
        lightboxMeta.textContent = [item.category, item.issuedYear].filter(Boolean).join(' · ');
      }
      if (lightboxImg) {
        lightboxImg.src = item.imageUrl;
        lightboxImg.alt = item.title;
      }
      if (lightboxTitle) lightboxTitle.textContent = item.title;
      if (lightboxIssuer) lightboxIssuer.textContent = item.issuer;
      if (lightboxCredId) {
        if (item.credentialId) {
          lightboxCredId.textContent = `${credIdLabel}: ${item.credentialId}`;
          lightboxCredId.removeAttribute('hidden');
        } else {
          lightboxCredId.textContent = '';
          lightboxCredId.setAttribute('hidden', '');
        }
      }
      if (lightboxVerify) {
        if (item.verifyUrl && /^(?:https?:\/\/|mailto:)/i.test(item.verifyUrl)) {
          lightboxVerify.href = item.verifyUrl;
          lightboxVerify.removeAttribute('hidden');
        } else {
          lightboxVerify.setAttribute('href', '#');
          lightboxVerify.setAttribute('hidden', '');
        }
      }
      if (lightboxPrevBtn) lightboxPrevBtn.disabled = index <= 0;
      if (lightboxNextBtn) lightboxNextBtn.disabled = index >= certificateItems.length - 1;
    };

    const restoreBodyScroll = () => {
      if (savedBodyOverflow !== null) {
        document.body.style.overflow = savedBodyOverflow;
        savedBodyOverflow = null;
      }
    };

    const openLightbox = (index: number, triggerEl: HTMLElement | null) => {
      if (!lightboxEl || certificateItems.length === 0) return;
      const safeIndex = Math.min(certificateItems.length - 1, Math.max(0, index));
      lastLightboxTrigger = triggerEl;
      renderLightboxItem(safeIndex);
      if (savedBodyOverflow === null) {
        savedBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
      }
      lightboxTl?.kill();
      lightboxTl = null;
      lightboxEl.removeAttribute('hidden');
      isLightboxOpen = true;

      if (prefersReducedMotion()) {
        if (lightboxBackdropEl) gsap.set(lightboxBackdropEl, { opacity: 1 });
        if (lightboxPanelEl) gsap.set(lightboxPanelEl, { opacity: 1, y: 0, scale: 1 });
      } else {
        const tl = gsap.timeline({
          onComplete: () => {
            lightboxTl = null;
          },
        });
        if (lightboxBackdropEl) {
          tl.fromTo(
            lightboxBackdropEl,
            { opacity: 0 },
            { opacity: 1, duration: 0.28, ease: 'power2.out' },
            0,
          );
        }
        if (lightboxPanelEl) {
          tl.fromTo(
            lightboxPanelEl,
            { opacity: 0, y: 16, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.36, ease: 'power3.out' },
            0,
          );
        }
        lightboxTl = tl;
      }

      lightboxCloseBtn?.focus();
    };

    const finishCloseLightbox = () => {
      if (!lightboxEl) return;
      lightboxEl.setAttribute('hidden', '');
      isLightboxOpen = false;
      restoreBodyScroll();
      if (lightboxBackdropEl) gsap.set(lightboxBackdropEl, { clearProps: 'opacity' });
      if (lightboxPanelEl) gsap.set(lightboxPanelEl, { clearProps: 'opacity,transform' });
      const triggerToRestore = lastLightboxTrigger;
      lastLightboxTrigger = null;
      triggerToRestore?.focus();
    };

    const closeLightbox = () => {
      if (!lightboxEl || !isLightboxOpen) return;
      lightboxTl?.kill();
      lightboxTl = null;

      if (prefersReducedMotion()) {
        finishCloseLightbox();
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          lightboxTl = null;
          finishCloseLightbox();
        },
      });
      if (lightboxPanelEl) {
        tl.to(
          lightboxPanelEl,
          { opacity: 0, y: 12, scale: 0.98, duration: 0.22, ease: 'power2.in' },
          0,
        );
      }
      if (lightboxBackdropEl) {
        tl.to(lightboxBackdropEl, { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0);
      }
      lightboxTl = tl;
    };

    const previewTriggers = Array.from(
      certificatesSectionEl.querySelectorAll<HTMLButtonElement>('[data-certificate-preview-trigger]'),
    );
    const previewListeners: Array<{ btn: HTMLButtonElement; handler: () => void }> = [];
    for (const btn of previewTriggers) {
      const handler = () => {
        const idx = Number(btn.getAttribute('data-certificate-index') ?? '0');
        openLightbox(Number.isFinite(idx) ? idx : 0, btn);
      };
      btn.addEventListener('click', handler);
      previewListeners.push({ btn, handler });
    }

    const onLightboxCloseClick = () => closeLightbox();
    const onLightboxBackdropClick = () => closeLightbox();
    const onLightboxPrevClick = () => {
      if (lightboxIndex > 0) renderLightboxItem(lightboxIndex - 1);
    };
    const onLightboxNextClick = () => {
      if (lightboxIndex < certificateItems.length - 1) renderLightboxItem(lightboxIndex + 1);
    };

    const getModalFocusable = () => {
      if (!lightboxPanelEl) return [];
      return Array.from(
        lightboxPanelEl.querySelectorAll<HTMLElement>(
          'a[href]:not([hidden]), button:not([disabled]):not([hidden])',
        ),
      ).filter((el) => el.offsetParent !== null);
    };

    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (!isLightboxOpen || !lightboxEl || lightboxEl.hasAttribute('hidden')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (lightboxIndex > 0) renderLightboxItem(lightboxIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        if (lightboxIndex < certificateItems.length - 1) renderLightboxItem(lightboxIndex + 1);
      } else if (event.key === 'Tab') {
        const focusables = getModalFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    lightboxCloseBtn?.addEventListener('click', onLightboxCloseClick);
    lightboxBackdropEl?.addEventListener('click', onLightboxBackdropClick);
    lightboxPrevBtn?.addEventListener('click', onLightboxPrevClick);
    lightboxNextBtn?.addEventListener('click', onLightboxNextClick);
    document.addEventListener('keydown', onDocumentKeyDown);

    updateCertificateUi(true);

    cleanups.push(() => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      railScrollTween?.kill();
      railScrollTween = null;
      setTrackScaleX?.tween.kill();
      lightboxTl?.kill();
      lightboxTl = null;
      restoreBodyScroll();
      certificatePrevBtn?.removeEventListener('click', onPrevClick);
      certificateNextBtn?.removeEventListener('click', onNextClick);
      certificatesRailEl.removeEventListener('scroll', onRailScroll);
      certificatesRailEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      certificatesRailEl.removeEventListener('click', onRailClickCapture, true);
      certificateTrackEl?.removeEventListener('pointerdown', onTrackPointerDown);
      certificateTrackEl?.removeEventListener('click', onTrackClick);
      certificateTrackEl?.removeEventListener('keydown', onTrackKeyDown);
      certificatesSectionEl.removeEventListener('keydown', onSectionKeyDown);
      window.removeEventListener('resize', onResizeCertificates);
      for (const img of certImages) {
        img.removeEventListener('load', onImageLoadRefresh);
      }
      for (const { btn, handler } of previewListeners) {
        btn.removeEventListener('click', handler);
      }
      lightboxCloseBtn?.removeEventListener('click', onLightboxCloseClick);
      lightboxBackdropEl?.removeEventListener('click', onLightboxBackdropClick);
      lightboxPrevBtn?.removeEventListener('click', onLightboxPrevClick);
      lightboxNextBtn?.removeEventListener('click', onLightboxNextClick);
      document.removeEventListener('keydown', onDocumentKeyDown);
      certificatesRailEl.classList.remove('is-dragging');
      certificatesSectionEl.removeAttribute('data-certificates-bound');
      syncCertificateUi = null;
    });
  }

  const playAboutEntrance = () => {
    if (entrancePlayed) return;
    entrancePlayed = true;

    if (prefersReducedMotion()) {
      applyStaticReducedState();
      return;
    }

    if (!heroTl) {
      stageMotionContext();
    }
    ScrollTrigger.refresh();
    heroTl?.play(0);
  };

  stageMotionContext();
  cancelPreloaderWait = onPreloaderReady(playAboutEntrance);

  const mql = getReducedMotionMediaQuery();
  const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    if (event.matches) {
      cancelPreloaderWait?.();
      cancelPreloaderWait = null;
      entrancePlayed = true;
      applyStaticReducedState();
    }
  };
  mql?.addEventListener('change', handleReducedMotionChange);

  return () => {
    cancelPreloaderWait?.();
    cancelPreloaderWait = null;
    for (const cleanup of cleanups) {
      cleanup();
    }
    for (const panelTl of panelTimelines.values()) {
      panelTl.kill();
    }
    panelTimelines.clear();
    heroTl?.kill();
    heroTl = null;
    activeCtx?.revert();
    mql?.removeEventListener('change', handleReducedMotionChange);
  };
}
