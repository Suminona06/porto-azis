# Design

## Context

See `proposal.md` for motivation and scope, and `specs/ui-motion-and-mobile-work/spec.md` for exact behavioral requirements.

Current codebase state relevant to implementation:
- **Framework & Styling**: Astro 7.4 (`src/components/**/*.astro`), Tailwind CSS v4 (`@tailwindcss/vite`), TypeScript, GSAP 3.15, and Vitest 5.1.
- **Global Header (`src/components/layout/Navbar.astro` + `src/styles/global.css`)**:
  - Mounted globally via `src/layouts/BaseLayout.astro` on every public route (`/`, `/about`, `/work`, `/blog`, `/blog/[slug]`).
  - Left brand link currently renders lowercase `azis` with no scramble or underline.
  - Desktop nav items render `HOME`, `ABOUT`, `WORK`, `BLOG` via `.nav-link`; `BLOG` also carries `.nav-link-blog` (boxed inverted pill/rectangle tested by `tests/unit/navbar-styles.test.ts`).
  - `LocaleToggle.astro` (`EN / ID`) and `ThemeToggle.astro` sit in separate containers next to `<nav>`.
- **Homepage Contact CTA (`src/components/portfolio/ContactBanner.astro` + `src/styles/global.css`)**:
  - `ContactBanner.astro` is used exclusively on `src/pages/index.astro` for the `"LET'S HAVE A CHAT"` / `"GET IN TOUCH →"` block.
  - Currently uses `.button-primary`, which is also shared with admin forms (`PostEditor`, `AboutManager`, `ProjectManager`, `admin/login`) and blog error/retry buttons.
- **Homepage Selected Work (`src/components/portfolio/SelectedWorkList.astro`)**:
  - Supports `variant?: 'home' | 'work'`. Only `variant="home"` (Homepage `Selected Work`) needs the mobile 3-tier vertical card refactor; desktop (`md:`+) keeps the horizontal row + GSAP clip-path curtain sweep (`src/lib/motion/selected-work-motion.ts`).
  - `ProjectItem` (`src/lib/content/types.ts`) stores the project image URL in `banner_url: string` (the conceptual `project.image` referenced in the spec).
- **Theming**: Light mode is default (`:root`) and Dark mode is activated via `[data-theme="dark"]` on `<html>`. All hex values in the spec (`#000000`, `#0A0A0A`, `#141414`, `#1F1F1F`, `#222222`, `#8A8A8A`, `#A3A3A3`, `#FFFFFF`) map directly to dark mode and should have cohesive monochrome light-mode counterparts via CSS custom properties so toggling Light/Dark never breaks legibility or contrast.

## Goals / Non-Goals

**Goals:**
- Provide a single reusable Astro component (`src/components/layout/NavScrambleLink.astro`) + lightweight client controller (`src/lib/motion/nav-scramble.ts`) that powers both the brand link (`AZIS`) and all desktop navigation links (`HOME`, `ABOUT`, `WORK`, `BLOG`) with zero layout jitter and zero screen-reader noise.
- Isolate the Homepage `"GET IN TOUCH →"` bottom-to-top rising fill CTA styling from shared admin/blog `.button-primary` buttons.
- Refactor `SelectedWorkList.astro` (`variant="home"`) cleanly so `< 768px` renders the exact 3-tier vertical card layout (Tier 1 metadata, Tier 2 multi-line bold title, Tier 3 panoramic `aspect-[16/5]` banner/placeholder controlled by `hideEmptyMobilePlaceholder = false`) without disrupting `>= 768px` desktop curtain choreography or `/work` (`variant="work"`).
- Keep all animations `prefers-reduced-motion`-safe and deterministic to unit test in Vitest.

**Non-Goals:**
- Changing `/work` (`variant="work"`) mobile layout, `/about` closing CTA, or admin/blog `.button-primary` buttons.
- Modifying Supabase tables, `ProjectItem` schema, or CMS upload endpoints (`project.banner_url` is reused directly).
- Adding scramble or underline effects to `LocaleToggle.astro` (`EN / ID`), `ThemeToggle.astro`, or mobile drawer trigger buttons.

## Decisions

### 1. `<NavScrambleLink />` Architecture & Width-Stability

- **Decision**: Create `src/components/layout/NavScrambleLink.astro` rendering an `<a>` (`group relative inline-flex ...`) with:
  - `<span class="sr-only">{label}</span>` (or `aria-label={label}`) so screen readers always announce the stable original label.
  - A visual wrapper `aria-hidden="true"` containing an invisible static sizer `<span class="invisible select-none">{displayLabel}</span>` stacked behind an `absolute inset-0` scramble target `<span data-nav-scramble-text={displayLabel}>{displayLabel}</span>`.
  - A hairline underline bar `<span aria-hidden="true" class="nav-scramble-underline ..." />` positioned at `bottom-0 left-0 right-0 h-[1px]` using `origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`, and forced to `scale-x-100` when `isActive` (`aria-current="page"`).
- **Scramble Utility**: Add `HEADER_CIPHER_CHARSET = "!#$%&*+,-./:;<=>?@[]^_{|}~0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"` and `computeHeaderScrambleFrame(target, progress, pickGlyph)` + `runHeaderScramble(element, target, { durationMs: 350, frameIntervalMs: 32 })` in `src/lib/motion/text-scramble.ts`, driven by a small `initNavScramble()` module (`src/lib/motion/nav-scramble.ts`) bound to `[data-nav-scramble-link]` on `mouseenter` / `focus` and cancelled immediately on `mouseleave` / `blur` / `pagehide` / `prefers-reduced-motion` change.
- **Alternatives Considered**:
  - *Mutating raw anchor text directly without a hidden sizer*: Rejected because variable-width glyphs (`!`, `.`, `W`, `@`) in proportional display font (`AZIS`) or even monospace punctuation can shift sibling nav link widths mid-hover.
  - *Reusing `runSymbolCipherScramble`*: Rejected because `runSymbolCipherScramble` bursts symbols simultaneously and snaps back all at once (`420ms`), whereas the header spec requires symbolic + alphanumeric glyphs (`!#$%&*+,-./:;<=>?@[]^_{|}~0-9A-Z`) resolving progressively left-to-right over `350ms`.
- **Reconciling `BLOG` styling & `tests/unit/navbar-styles.test.ts`**:
  - Currently `Navbar.astro` applies `.nav-link-blog` (boxed inverted rectangle) to `BLOG`, and `tests/unit/navbar-styles.test.ts` asserts `.nav-link.nav-link-blog` contrast.
  - Because the spec requires `AZIS`, `HOME`, `ABOUT`, `WORK`, and `BLOG` to share the exact same hover micro-interaction (`#A3A3A3 -> #FFFFFF` + `1px` bottom underline expansion + cipher scramble), `Navbar.astro` will render `BLOG` with `<NavScrambleLink />` using the unified header link treatment (no conflicting solid box fill) and `tests/unit/navbar-styles.test.ts` will be updated to verify the unified `.nav-scramble-link` resting, hover, focus-visible, and active contrast rules in both Dark and Light themes.

### 2. Homepage `"GET IN TOUCH →"` Pill CTA Fill Isolation & Blend Mode

- **Decision**: Implement the rising fill pill directly in `src/components/portfolio/ContactBanner.astro` backed by dedicated `.cta-fill-pill` helper rules in `src/styles/global.css` (leaving `.button-primary` untouched for admin/blog).
- **Layering & Theme Handling**:
  - Root `<a>`: `cta-fill-pill group relative isolate inline-flex items-center gap-3 px-7 py-3.5 rounded-full border overflow-hidden cursor-pointer select-none no-underline` with dark-mode exact tokens (`bg-[#000000] border-white/75`) and light-mode semantic monochrome tokens (`bg-[var(--cta-pill-bg)] border-[var(--cta-pill-border)]`).
  - Fill layer: `<span aria-hidden="true" class="cta-fill-layer pointer-events-none absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)]" />` (using `bg-[#FFFFFF]` in dark mode and `bg-[#000000]` in light mode, or keeping `mix-blend-difference` with `#FFFFFF` foreground on `#000000` fill / `#FFFFFF` canvas so both themes invert cleanly!).
  - **Blend math across themes**:
    - In Dark mode (`--cta-pill-bg: #000000`, `--cta-pill-fill: #FFFFFF`) with `text-white mix-blend-difference` inside `isolate`:
      - Over `#000000` bg: `|#FFFFFF - #000000| = #FFFFFF` (crisp white text on black).
      - Over `#FFFFFF` rising fill: `|#FFFFFF - #FFFFFF| = #000000` (crisp black text on white).
    - In Light mode (`--cta-pill-bg: #FFFFFF`, `--cta-pill-fill: #000000`) with `text-white mix-blend-difference` inside `isolate`:
      - Over `#FFFFFF` bg: `|#FFFFFF - #FFFFFF| = #000000` (crisp black text on white).
      - Over `#000000` rising fill: `|#FFFFFF - #000000| = #FFFFFF` (crisp white text on black).
    - Isolating the stacking context on the pill anchor guarantees identical 21:1 real-time inversion in both Dark and Light themes.
  - Foreground arrow: `group-hover:translate-x-1 group-focus-visible:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`.
  - Reduced motion (`@media (prefers-reduced-motion: reduce)`): disable transitions on `.cta-fill-layer` and arrow, remove `translate-y-full` transition wipe, and apply instant hover/focus inversion (`background-color: var(--cta-pill-fill); color: var(--cta-pill-bg)` with `mix-blend-mode: normal`) and `transform: none` on the arrow.
- **Alternatives Considered**:
  - *Modifying global `.button-primary`*: Rejected because `.button-primary` is used across admin CMS forms and blog states where rising curtains and `mix-blend-difference` are unintended.
  - *Dual duplicate text layers clipped by `clip-path`*: Rejected because `mix-blend-difference` inside `isolate` matches the spec directly, avoids duplicating DOM text for screen readers, and delivers pixel-exact real-time character splitting as the fill edge crosses the baseline.

### 3. Mobile (`< 768px`) Selected Work 3-Tier Vertical Card & Placeholder Architecture

- **Decision**: Keep `SelectedWorkList.astro` (`variant="home"`) as a single responsive `<ul>` where each `<li><a>` cleanly branches its internal layout at the `md` (`768px`) breakpoint:
  - **Mobile (`< 768px`, `md:hidden` inner stack inside the `<a>` or responsive flex/grid)**:
    - Card container styling on mobile: `bg-[var(--work-mobile-card-bg)]` (`#0A0A0A` in dark mode, `#FAFAFA` in light mode), `border-b border-[var(--work-mobile-divider)]` (`#1F1F1F` in dark mode, `rgba(0,0,0,0.12)` in light mode), `px-5 py-6 flex flex-col`.
    - **Tier 1**: `<div class="flex items-center justify-between gap-4">` with zero-padded index (`font-mono-tech text-xs tracking-[0.06em] text-[var(--work-mobile-index)] shrink-0`, `#8A8A8A` in dark) and comma-separated uppercase tech stack (`font-mono-tech text-[11px] tracking-[0.06em] text-[var(--work-mobile-stack)] uppercase text-right`, `#A3A3A3` in dark).
    - **Tier 2**: `<h3 class="m-0 mt-3 font-sans-ui font-bold uppercase text-2xl sm:text-3xl leading-[1.1] tracking-[-0.01em] text-[var(--text-primary)]">{titleUpper}</h3>` — NO `truncate` class, allowing natural 1–2 line wrapping.
    - **Tier 3**: Rendered when `hasBanner || !hideEmptyMobilePlaceholder`, wrapped in `<div class="mt-4 w-full aspect-[16/5] overflow-hidden rounded-none bg-[var(--work-placeholder-bg)] border border-[var(--work-placeholder-border)]">` (`#141414` / `#222222` in dark mode):
      - When `hasBanner` (`Boolean(project.banner_url?.trim())`): `<img src={project.banner_url} alt={project.title} loading="lazy" decoding="async" class="block h-full w-full object-cover object-center" />`.
      - When `!hasBanner` and `!hideEmptyMobilePlaceholder`: structured monochrome placeholder surface (`.work-placeholder-surface`) with subtle grid/crosshair hairlines and centered monospace `[PREVIEW PLACEHOLDER]` label on `#141414` (and used consistently inside the desktop hover preview slot when `banner_url` is absent).
  - **Configuration Flag**: Expose `hideEmptyMobilePlaceholder?: boolean` as a prop on `SelectedWorkList.astro` defaulting to `false` (and optionally exported as a named default constant `DEFAULT_HIDE_EMPTY_MOBILE_PLACEHOLDER = false` so callers/tests can verify both states).
  - **Desktop (`>= 768px`)**: Retain the exact existing horizontal 2-column grid, GSAP `.work-layer` clip-path curtain sweep, `mix-blend-difference` foreground inversion, and desktop hover preview thumbnail (with the same monochrome placeholder fallback when `banner_url` is empty).
  - **Scoping `selected-work-motion.ts` on mobile**: Because mobile cards (`< 768px`) are stacked with real Tier 3 media/placeholders and no `mix-blend-difference` curtain overlay on the mobile card body, ensure `.work-layer` is `hidden md:flex` on `variant="home"` so touch taps on mobile never trigger a broken white curtain over the Tier 3 image!
- **Alternatives Considered**:
  - *Using one DOM tree with `mix-blend-difference` across both mobile and desktop*: Rejected because `mix-blend-difference` over an `<img>` banner in Tier 3 would invert photography colors! Separating the `md:hidden` mobile 3-tier layout from the `hidden md:grid` desktop curtain row guarantees full-color/accurate project images on mobile and preserves crisp desktop `mix-blend-difference` curtain inversion.
  - *Avoiding duplicate `<h3>` headings while preventing blend distortion on Tier 3 images*: Keep Tier 1 and Tier 2 inside a single semantic content wrapper with `md:mix-blend-difference` (normal ink tokens on `< 768px`, blend inversion on `>= 768px`) and a single `<h3>` using `md:truncate` (natural multi-line wrap on mobile, single-line on desktop), then place Tier 3 (`md:hidden`) as a sibling block beneath the text wrapper. This avoids duplicate `<h3>` elements in the accessibility tree and keeps mobile project imagery free of `mix-blend-difference` color distortion.

## Risks / Trade-offs

- **[Tailwind v4 `duration-350` utility]** → Tailwind v4 does not ship a built-in `duration-350` scale step by default; use `duration-[350ms]` (or custom CSS transition `350ms cubic-bezier(0.22, 1, 0.36, 1)`) so the compiled CSS always emits `350ms`.
- **[Contrast of `#8A8A8A` on `#0A0A0A` for WCAG AA]** → `#8A8A8A` on `#0A0A0A` has a contrast ratio of ~5.8:1 (passes WCAG AA 4.5:1), and `#A3A3A3` on `#0A0A0A` is ~7.8:1 (passes WCAG AAA). In light mode, ensure muted tokens remain `>= 4.5:1` (`#52525B` on `#FAFAFA` is ~7.2:1).
- **[Header hover scramble layout shift on proportional display font for `AZIS`]** → Mitigated by the invisible static sizer `<span>` reserving the exact rendered width and line-height of `AZIS` while the scrambled overlay animates in `absolute inset-0`.
- **[Existing `tests/unit/navbar-styles.test.ts` expectations for `.nav-link-blog`]** → Update the unit test alongside the `Navbar.astro` and `global.css` refactor so CI verifies contrast across all unified `<NavScrambleLink />` states in both themes rather than asserting the superseded boxed `BLOG` style.
- **[Client-side scramble initialization across Astro view transitions or page reload]** → Initialize `initNavScramble()` via a standard bundled `<script>` in `Navbar.astro` (matching `SelectedWorkList.astro`'s `<script>` pattern) with idempotent guard + `pagehide` cleanup so hover timers never leak.
