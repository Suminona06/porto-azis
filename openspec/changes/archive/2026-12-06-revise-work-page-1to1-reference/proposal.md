# Proposal: Revise Work Page for 1:1 Reference Parity

## Why

While the Homepage (`/`) and About Page (`/about`) already follow the high-contrast editorial reference system, the Work Page (`/work`, `src/pages/work.astro`) still pairs a mismatched single-line Hero header with the Homepage's boxed `SelectedWorkList` (clip-path curtain + `mix-blend-difference`), a side-by-side `TOTAL PROJECTS LISTED` block, and the reused Homepage `ContactBanner`. Overhauling `/work` into the exact 4-band editorial layout—Work Hero, full-width Interactive Project Index Rows, `TOTAL PROJECTS COMPLETED` split summary band, and flush-left `HAVE A PROJECT IN MIND?` closing CTA—delivers 1:1 visual and motion parity with the reference video while preserving Azis Muhamad Fadli's portfolio projects from Supabase/CMS, direct external links, bilingual (`EN` / `ID`) copy, and Light/Dark theme support.

## What Changes

- **Overhaul Work Hero Header & Live Metadata Row (`src/pages/work.astro` + `src/lib/motion/clock.ts` + `src/lib/motion/work-motion.ts`):**
  - Remove extra decorative lines, filters, the legacy right-aligned hero count, and stacked intro paragraphs; render on a pure `#000000` surface (`var(--bg-primary)` in Dark mode, theme-adapted in Light mode) with `flushTop={true}` on `BaseLayout` (`pt-28 pb-14 sm:pt-36 sm:pb-20 px-5 sm:px-8 border-b border-[#1F1F1F]`).
  - Render the top monospace micro-index `/03 WORKS` (`font-mono text-[11px] tracking-[0.08em] text-[#666666] mb-4 block`) above a 2-line uppercase editorial Serif display title `SELECTED` (line 1) and `PROJECTS` (line 2) (`font-serif uppercase text-white text-5xl sm:text-7xl lg:text-[96px] leading-[0.95] tracking-[-0.02em]`), animated on entrance (or immediately after `azis:preloader-complete`) using the shared `<CipherText />` progressive character decode (`800ms`).
  - Render a single horizontal metadata baseline row directly beneath `PROJECTS` (`mt-6 sm:mt-8`, `flex flex-wrap items-center gap-6 sm:gap-8 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#666666] uppercase`) displaying: (1) dynamic project count (`<N> PROJECTS`, e.g., `9 PROJECTS`), (2) active timeline span (`'25–'26` or matching portfolio year span), and (3) real-time GMT+7 clock (`hh:mm A`, reusing the shared live Jakarta clock helper in `src/lib/motion/clock.ts` without altering Home's `hh:mm A (GMT +7)` format).
- **Build Full-Width Interactive Project Index Rows (`src/components/portfolio/WorkProjectList.astro` + `src/lib/motion/work-motion.ts` + `src/lib/motion/text-scramble.ts`):**
  - Introduce a dedicated `/work` full-width project index component (`bg-[#0A0A0A] divide-y divide-[#1F1F1F] border-b border-[#1F1F1F]`) so the Homepage's `SelectedWorkList.astro` stays untouched and free of regressions.
  - Render each idle row (`group relative flex items-center justify-between gap-4 px-5 sm:px-8 py-6 sm:py-7 bg-[#0A0A0A] text-white transition-colors duration-200 ease-out cursor-pointer overflow-hidden`) as a direct external link (`target="_blank" rel="noopener noreferrer"`) with:
    1. **Left Group:** Zero-padded monospace index (`01`, `02`, etc.) paired with the project title in ALL-CAPS Bold geometric Sans-Serif (`font-sans font-bold uppercase text-lg sm:text-2xl lg:text-[26px] leading-none tracking-[-0.01em] truncate`).
    2. **Center-Right Tech Stack Column:** Comma-separated uppercase monospace tags (`hidden md:block w-[300px] lg:w-[380px] shrink-0 text-left font-mono text-[11px] tracking-[0.08em] text-[#8A8A8A] uppercase truncate`).
    3. **Far-Right Thumbnail Slot:** Reserved preview container (`w-[116px] sm:w-[156px] h-[50px] sm:h-[62px] shrink-0 flex items-center justify-end`, invisible at rest `opacity-0`).
  - On row hover or keyboard focus (`hover` / `focus-visible`), simultaneously execute:
    1. Full-row pure white inversion (`hover:bg-[#FFFFFF] focus-visible:bg-[#FFFFFF]`) with index, project title, and tech stack flipping to `#000000`.
    2. Dual cipher text scramble (`320ms`–`400ms`, charset `A-Z`, `0-9`, and symbolic glyphs `#@%&*[]/;:`) across both Project Title and Tech Stack, resolving cleanly to the final `#000000` strings and cancelling immediately on pointer leave / blur.
    3. Sharp right-side thumbnail reveal (`w-full h-full object-cover rounded-none border border-black/15`, `opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]`) with a clean monochrome fallback if a project lacks `banner_url`.
- **Implement `TOTAL PROJECTS COMPLETED` Split Summary Band (`src/pages/work.astro` + `src/lib/motion/work-motion.ts` + `src/lib/content/i18n.ts`):**
  - Replace the legacy counter block directly below the project rows with the 2-column summary band (`bg-[#0D0D0D] border-b border-[#1F1F1F] py-14 sm:py-20 px-5 sm:px-8`, `flex flex-col md:flex-row md:items-end justify-between gap-8`).
  - Render the left column with uppercase monospace label `TOTAL PROJECTS COMPLETED` (`font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#666666] uppercase mb-3`) stacked above the zero-padded 2-digit dynamic count (`String(projects.length).padStart(2, '0')`) in large editorial Serif (`font-serif text-white text-5xl sm:text-6xl lg:text-[64px] leading-none tracking-tight`), animating with a smooth one-shot count-up/reveal on viewport entry (`once: true`).
  - Render the right column with the concise uppercase monospace engineering statement (`max-w-[44ch]`, `leading-[1.65]`): `ENGINEERED FROM CONCEPT TO DEPLOYMENT WITH CLEAN ARCHITECTURE, SECURITY, AND RESPONSIVE DESIGN.` (localized in `ID` via `i18n.ts`).
- **Build Flush-Left `HAVE A PROJECT IN MIND?` Closing CTA (`src/pages/work.astro` + `src/styles/global.css` + `src/lib/content/i18n.ts`):**
  - Remove the reused Homepage `ContactBanner` from `/work` and replace it with a flush-left editorial closing section (`bg-[#000000] border-b border-[#1F1F1F] py-24 sm:py-32 lg:py-36 px-5 sm:px-8`) aligned to the main container axis (not centered, not a rectangular/pill button).
  - Render uppercase editorial Serif heading `HAVE A PROJECT IN MIND?` (`font-serif uppercase text-white text-3xl sm:text-4xl lg:text-[44px] leading-[1.1] tracking-[-0.01em]`) above an inline uppercase monospace `GET IN TOUCH` link (`mt-6 sm:mt-7`, `pb-1.5`, `#D4D4D4` -> `#FFFFFF`) with a crisp `16px` `1.5px`-stroke right arrow (`→`) pointing directly to `profile.contact_url`.
  - Animate a `1px solid #FFFFFF` bottom underline expanding left-to-right (`origin-left scale-x-0 group-hover:scale-x-100 duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`) concurrently with a rightward arrow glide (`translate-x-0 group-hover:translate-x-1.5`) on hover/focus.
- **Responsive Mobile Layout & Reduced-Motion Accessibility:**
  - On mobile (`< 768px`), render the tech stack as a compact uppercase monospace sub-line directly beneath the project title (`md:hidden font-mono text-[10px] tracking-[0.06em] text-[#8A8A8A] group-hover:text-black/75 mt-1.5 truncate`) and size the right preview thumbnail slot to `w-[88px] h-[44px]` so `375px` viewports remain free of horizontal overflow.
  - Under `prefers-reduced-motion: reduce`, bypass Hero `<CipherText />` decode, dual row cipher scrambles, summary counter count-up animation, thumbnail scale transitions, and CTA arrow/underline translations while keeping crisp `#FFFFFF` / `#000000` hover/focus inversion intact.

## Capabilities

### New Capabilities
- `work-page`: 1:1 reference-aligned Work Page (`/work`) covering the `/03 WORKS` editorial Hero with `<CipherText />` 2-line Serif headline and live metadata baseline row (`<N> PROJECTS`, timeline span, live GMT+7 `hh:mm A` clock), full-width interactive project index rows with `#FFFFFF` / `#000000` hover/focus inversion, dual Title + Tech Stack cipher scramble (`320ms`–`400ms`), and sharp `rounded-none` right-side preview thumbnail reveal, `TOTAL PROJECTS COMPLETED` 2-column split summary band with viewport-triggered count-up Serif counter and uppercase monospace philosophy copy, flush-left `HAVE A PROJECT IN MIND?` closing CTA with left-to-right `1px` `#FFFFFF` underline expansion and arrow glide, responsive `< 768px` mobile layout, and `prefers-reduced-motion` accessibility while preserving portfolio CMS projects and bilingual/theme support.

### Modified Capabilities
- None (existing `public-portfolio`, `design-system-theming`, and `about-page` contracts remain satisfied while `/work` behavior is specified in detail under `work-page`).

## Impact

- **Affected Files (planned for implementation):**
  - Pages & components: `src/pages/work.astro`, new `src/components/portfolio/WorkProjectList.astro` (leaving `src/components/portfolio/SelectedWorkList.astro` intact for `/`)
  - Shared/page motion & clock helpers: `src/lib/motion/clock.ts`, `src/lib/motion/text-scramble.ts`, new `src/lib/motion/work-motion.ts`
  - Content & styles: `src/lib/content/i18n.ts`, `src/styles/global.css`
  - Unit tests: `tests/unit/motion-utils.test.ts`, `tests/unit/i18n.test.ts` (coverage for `hh:mm A` clock format, dual-scramble charset/convergence, timeline span helper, and Work copy strings)
- **Compatibility & Guardrails:** No new npm dependencies required (uses existing Astro v7, Tailwind CSS v4, GSAP, `ScrollTrigger`, and shared `<CipherText />` primitive); preserves Supabase `projects` / `site_profile` CMS contracts, direct external project/contact URLs, `EN` / `ID` locale switching, Light/Dark theme CSS tokens, and `azis:preloader-complete` synchronization.
