# Proposal

## Why

The portfolio header navigation, Homepage `"GET IN TOUCH →"` CTA button, mobile (`< 768px`) Homepage Selected Work cards, and mobile (`< 768px`) navigation drawer currently diverge from the 1:1 visual and motion reference: header items lack synchronized cipher-scramble and hairline underline choreography, the Homepage CTA uses a flat background color swap with right-padding expansion rather than a bottom-to-top rising fill with real-time `mix-blend-difference` inversion, mobile Selected Work rows truncate titles with ellipsis while hiding the panoramic project banner slot, and the mobile navigation drawer snaps open and closed abruptly via `hidden` attribute toggling without motion. Delivering cohesive parity across these four interaction and layout surfaces brings the header, mobile navigation drawer, primary Homepage CTA, and mobile showcase into visual and behavioral alignment while preserving lightweight mobile cross-browser performance, full accessibility, and `prefers-reduced-motion` compliance.

## What Changes

- **Global Header Hover Choreography (`<NavScrambleLink />`)**:
  - Introduce a reusable Astro navigation link primitive (`NavScrambleLink.astro`) backed by a dedicated client-side scramble utility that runs a synchronized `350ms` symbolic/alphanumeric cipher scramble (`!#$%&*+,-./:;<=>?@[]^_{|}~0-9A-Z`, left-to-right progressive resolution) paired with a left-to-right `1px` bottom underline expansion (`origin-left scale-x-0 -> scale-x-100`, `duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`) and foreground transition (`#A3A3A3` to `#FFFFFF` in dark mode; semantic equivalent in light mode).
  - Apply `<NavScrambleLink />` across every interactive top header brand and navigation item from the left brand wordmark (`AZIS`) through `HOME`, `ABOUT`, `WORK`, and `BLOG`, retaining the persistent `1px` bottom underline on the active route (`pathname === href`) and explicitly excluding the `EN / ID` locale switcher and theme toggle.
- **Homepage `"GET IN TOUCH →"` Pill CTA Bottom-to-Top Fill**:
  - Replace the flat color-swap and right-padding shift on the Homepage `"LET'S HAVE A CHAT"` `"GET IN TOUCH →"` pill button (`ContactBanner.astro`) with an `overflow-hidden rounded-full` pill outline containing a rising `#FFFFFF` fill curtain (`translate-y-full -> translate-y-0`, `duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]`), a `mix-blend-difference` foreground text + arrow layer that inverts dynamically as the fill sweeps upward, and a subtle rightward arrow nudge (`translate-x-1`, `duration-300`).
- **Mobile (`< 768px`) Homepage Selected Work 3-Tier Vertical Card Parity**:
  - Refactor the mobile branch of Homepage `SelectedWorkList.astro` (`variant="home"`) into the 3-tier vertical card anatomy:
    1. Tier 1 top monospace metadata row (`01` zero-padded index on the left, uppercase comma-separated tech stack on the right).
    2. Tier 2 full multi-line bold ALL-CAPS title wrapping naturally onto 1–2 lines (removing `truncate` ellipsis clipping).
    3. Tier 3 full-width `aspect-[16/5]` `rounded-none` panoramic banner slot displaying `project.banner_url` (referred to as `project.image` in the spec) when present, or a structured dark monochrome placeholder banner on `#141414` by default (`hideEmptyMobilePlaceholder = false`), with future collapse support when `hideEmptyMobilePlaceholder` is enabled.
- **Mobile (`< 768px`) Navigation Drawer GSAP Open/Close Choreography**:
  - Replace the abrupt `hidden` toggle on `#mobile-nav-drawer` with a smooth, lightweight GSAP open/close timeline aligned with the website's monochrome editorial aesthetic: GPU-composited panel curtain glide (`yPercent`), subtle top-bar (`NAVIGATION` + `X`) settle, staggered `/01` to `/04` navigation row entrance paired with left-to-right `1px` hairline divider expansion (`scaleX`), and footer (`EN / ID`, theme toggle) settle on open, followed by a faster asymmetric reverse exit on close.
  - Restrict animated properties strictly to compositor-friendly `transform` and `opacity` with temporary `will-change` cleanup and interruption-safe rapid-toggle handling so animations stay smooth and lightweight across mobile devices and browsers (iOS Safari, Android Chrome, Samsung Internet, Firefox Mobile).
- **Accessibility & Reduced Motion**:
  - Honor `prefers-reduced-motion: reduce` across all four surfaces by disabling cipher scramble intervals, bottom-to-top button translate wipes (falling back to instant `#FFFFFF` background / `#000000` text hover inversion), arrow translation, and GSAP mobile drawer open/close timelines (falling back to instant accessible show/hide) while preserving layout geometry, focus trapping, and WCAG AA contrast.

## Capabilities

### New Capabilities

- `ui-motion-and-mobile-work`: Defines 1:1 reference parity requirements for the global header `<NavScrambleLink />` cipher scramble + bottom hairline underline choreography, the Homepage `"GET IN TOUCH →"` pill button bottom-to-top `mix-blend-difference` fill animation, the 3-tier vertical mobile Selected Work card layout with panoramic placeholder and configurable empty-banner collapse flag (`hideEmptyMobilePlaceholder`), smooth GPU-composited GSAP mobile navigation drawer open/close choreography, and `prefers-reduced-motion` accessibility fallbacks.

### Modified Capabilities

<!-- None: existing capability files under openspec/specs/ remain intact; all new behavioral parity contracts are captured in the dedicated ui-motion-and-mobile-work capability. -->

## Impact

- **Components**:
  - New: `src/components/layout/NavScrambleLink.astro`
  - Modified: `src/components/layout/Navbar.astro`, `src/components/portfolio/ContactBanner.astro`, `src/components/portfolio/SelectedWorkList.astro`
- **Motion Utilities & Styles**:
  - Modified: `src/lib/motion/text-scramble.ts` (header cipher charset and progressive left-to-right `350ms` scramble helper), new header hover initializer module (`src/lib/motion/nav-scramble.ts`), new mobile navigation drawer GSAP controller (`src/lib/motion/mobile-nav-motion.ts`, replacing the inline toggle script in `Navbar.astro`), and `src/styles/global.css` (header underline/nav link styling, mobile drawer viewport/overscroll rules, Homepage pill fill styles, monochrome panoramic placeholder surface, and `@media (prefers-reduced-motion: reduce)` overrides).
- **Tests & Specs**:
  - Existing `.button-primary` usage in admin and blog pages stays isolated from the Homepage CTA fill refactor.
  - Existing `tests/unit/navbar-styles.test.ts` and `tests/unit/motion-utils.test.ts` will be updated/extended to cover the unified header hover/active states and the new `350ms` header cipher frame generator, plus a new `tests/unit/mobile-nav-motion.test.ts` covering GSAP mobile drawer open/close lifecycle, interruption safety, keyboard/focus handling, and reduced-motion fallback.
- **No Database / API Breaking Changes**: Uses existing `ProjectItem.banner_url` from `src/lib/content/types.ts` with zero schema or endpoint modifications.
