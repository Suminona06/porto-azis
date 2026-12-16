# Proposal

## Why

Visual inspection across mobile (`375px`) and desktop (`1440px`) viewports revealed four parity gaps across `/work`, `/blog`, and the global Preloader:
1. On mobile (`< 768px`), `/work` still renders the legacy single-line horizontal project row (truncating project titles with `...` and hiding the panoramic preview slot) instead of reusing the Homepage's 3-tier vertical mobile card anatomy, and its Hero requires reliable top clearance below the fixed `64px` navbar so `/03 WORKS` and `SELECTED` are never clipped.
2. On desktop (`>= 768px`), `/work` caps its `SELECTED` / `PROJECTS` Serif headline at `96px` and uses an elevated `#0A0A0A` row fill (`--work-page-row-bg`), rather than the monumental display scale (`clamp(2.85rem, 8.4vw, 8rem)`) and seamless `#050505` / `#000000` row contrast of the editorial reference.
3. On `/blog`, `DOCUMENTATION` / `& NOTES` uses a smaller bespoke scale (`lg:text-[88px]`) instead of sharing the exact same monumental Serif display token, micro-index styling, and metadata row styling as `/work`.
4. The global `<PreloaderCurtain />` and `html.preloader-active` styles hardcode a `#000000` backdrop and `#FFFFFF` ink/bar/curtain regardless of active theme, causing a jarring dark-screen flash whenever a visitor loads or hard-reloads the site in Light Mode.

## What Changes

- **Mobile `/work` Hero clearance & 3-tier vertical project card parity (`< 768px`)**:
  - Guarantee mobile Hero top padding (`pt-28 sm:pt-36`) below the fixed top navigation bar so `/03 WORKS` and `SELECTED` render with generous breathing room and zero navbar clipping.
  - Refactor the `variant="work"` mobile layout (`< 768px`) inside `SelectedWorkList.astro` to match the Homepage Selected Work 3-tier vertical card structure 1:1: Tier 1 top monospace metadata row (`01` index left + wrapping right-aligned uppercase tech stack), Tier 2 full multi-line ALL-CAPS bold Sans-Serif title with zero `truncate` / `...` clipping, and Tier 3 full-width `aspect-[16/5]` sharp-cornered panoramic banner slot rendering `project.banner_url` (conceptually `project.image`) or the structured dark grid `[PREVIEW PLACEHOLDER]` surface by default (`hideEmptyMobilePlaceholder = false`).
  - Align shared mobile card dark-mode tokens (`#080808` card fill, `#1F1F1F` divider, `#8A8A8A` index, `#A3A3A3` stack, `#121212` placeholder fill, `#222222` placeholder border) with semantic Light Mode equivalents.
- **Desktop `/work` monumental Serif scale & seamless `#050505` / `#000000` surface**:
  - Introduce a shared monumental editorial Serif display token/utility (`font-serif font-normal uppercase text-[clamp(2.85rem,8.4vw,8rem)] leading-[0.94] tracking-[-0.02em]`) and apply it to `SELECTED` / `PROJECTS`.
  - Refine the `/work` Hero spacing (`bg-[#000000] pt-28 pb-14 sm:pt-36 sm:pb-16 lg:pt-44 lg:pb-20 border-b border-[#1A1A1A]` in dark mode, theme-adapted in light mode), `/03 WORKS` micro-index (`#737373`, `mb-5`), and bottom metadata row (`#595959`, `mt-8 gap-8`).
  - Deepen `/work` desktop project row backgrounds to seamless `#050505` / `#000000` (`divide-y divide-[#1A1A1A] border-b border-[#1A1A1A]`), with `#595959` index numbers, `#F5F5F5` ALL-CAPS bold Sans-Serif titles (`text-xl lg:text-[24px]`), `#737373` uppercase monospace tech stacks, and preserved `#FFFFFF` / `#000000` hover curtain inversion.
- **Unified monumental Serif scale & editorial metadata on `/blog`**:
  - Apply the exact same shared monumental Serif display token to `/blog`'s `DOCUMENTATION` / `& NOTES` headline, structuring the desktop Hero grid (`1280px`–`1440px`) so the wider 13-character `DOCUMENTATION` line scales dramatically without colliding with the right-aligned subtitle (`"Field notes, troubleshooting playbooks, and infrastructure experience."`), while keeping mobile (`375px`) overflow-free.
  - Unify `/04 BLOG` micro-index and bottom metadata row typography/contrast tokens with `/03 WORKS`.
- **Theme-aware Preloader & upward exit curtain (`light` & `dark` sync)**:
  - Synchronize theme resolution pre-hydration (in `BaseLayout.astro` inline `<head>` script + CSS custom properties on `:root` vs `[data-theme="dark"]` + `PreloaderCurtain.astro` runtime sync reading `data-theme`, `html.light`, and `localStorage.getItem('theme')`) so hard reloads in Light Mode render the Light Preloader on first paint with zero dark-screen flash.
  - Render Light Mode Preloader in crisp editorial off-white (`#FAFAFA` backdrop, `#0A0A0A` Serif label & monospace percentage counter, `#0A0A0A` `3px` progress bar over a `#E5E5E5` track, solid `#0A0A0A` upward exit curtain wipe over `600ms` with `ease: [0.77, 0, 0.175, 1]`, and matching light `color-scheme` / `scrollbar-color`).
  - Preserve Dark Mode Preloader (`#000000` backdrop, `#FFFFFF` Serif label, counter, `3px` progress bar, and `#FFFFFF` upward exit curtain wipe) and strict `prefers-reduced-motion: reduce` bypass in both themes.

## Capabilities

### New Capabilities

- `editorial-parity-and-theme-preloader`: Defines 1:1 mobile 3-tier vertical `/work` project cards with Hero navbar clearance, unified monumental Serif display typography and seamless `#050505` / `#000000` desktop row styling across `/work` and `/blog`, and pre-hydration Light/Dark theme synchronization for the global multilingual Preloader and upward exit curtain.

### Modified Capabilities

<!-- None declared as separate delta specs; this proposal consolidates the four cross-cutting parity requirements into the single `editorial-parity-and-theme-preloader` specification, superseding legacy mobile `/work` row truncation, `96px`/`88px` desktop Hero caps, and dark-only preloader colors described in earlier specs (`work-page`, `blog-page`, `ui-motion-and-mobile-work`). -->

## Impact

- **Pages & Components**:
  - `src/pages/work.astro` — Hero top/bottom padding, shared monumental Serif display class, micro-index and metadata tokens, `SelectedWorkList` integration.
  - `src/pages/blog/index.astro` — Shared monumental Serif display class on `DOCUMENTATION` / `& NOTES`, collision-free desktop subtitle alignment (`1280px`–`1440px`), shared micro-index and metadata styling.
  - `src/components/portfolio/SelectedWorkList.astro` — Unified `< 768px` 3-tier vertical mobile card rendering across both `variant="home"` and `variant="work"` (`hideEmptyMobilePlaceholder = false` default), and refined `>= 768px` `/work` row surface, typography (`text-xl lg:text-[24px]`), and `#1A1A1A` dividers.
  - `src/components/portfolio/PreloaderCurtain.astro` — Theme-aware CSS token bindings, progress bar `#E5E5E5` track in Light Mode, and synchronous theme resolution guard.
  - `src/layouts/BaseLayout.astro` — Pre-hydration theme attribute/class resolution before `preloader-active` activation to guarantee zero dark flash on Light Mode reload.
  - `src/styles/global.css` — Shared `.editorial-display-hero` (or equivalent token/utility), Light/Dark preloader CSS custom properties (`--preloader-bg`, `--preloader-ink`, `--preloader-track`, `--preloader-bar`, `--preloader-curtain`), theme-aware `html.preloader-active` `color-scheme` / `scrollbar-color`, and updated `--work-page-*` / `--work-mobile-*` / `--work-placeholder-*` dark/light tokens.
- **Tests**:
  - `tests/unit/selected-work-mobile.test.ts` — Update dark mobile card/placeholder token assertions (`#080808` / `#121212`) and extend coverage to `variant="work"`, shared monumental display typography across `/work` and `/blog`, and theme-aware Preloader tokens/markup.
- **Design / Accessibility Note for Review**:
  - In Dark Mode, the reference metadata hex `#595959` on `#000000` yields ~`3.0:1` contrast (below WCAG AA `4.5:1` for small text in `design-system-theming`), while `#737373` on `#000000` is ~`4.48:1`. Light Mode tokens will remain >= `4.5:1`, and Dark Mode follows the requested reference values unless you prefer bumping muted dark metadata to `#767676` (`4.6:1`) during implementation.
