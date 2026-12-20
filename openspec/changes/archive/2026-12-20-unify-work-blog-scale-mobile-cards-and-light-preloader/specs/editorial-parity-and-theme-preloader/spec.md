# editorial-parity-and-theme-preloader Specification

## Purpose

Establishes 1:1 visual and responsive parity across the `/work` mobile project cards and Hero clearance, the shared monumental editorial Serif display scale and seamless dark surface contrast across `/work` and `/blog`, and pre-hydration Light/Dark theme synchronization for the global multilingual Preloader and upward exit curtain.

## ADDED Requirements

### Requirement: Mobile `/work` Project Cards & Hero Clearance (1:1 Parity with Homepage)
The mobile `/work` page (`< 768px`) SHALL eliminate top navbar clipping and reuse the exact 3-tier vertical project card anatomy already implemented on the Homepage Selected Work section, while preserving semantic Light/Dark theme legibility and bilingual (`EN` / `ID`) copy.

#### Scenario: Mobile Hero top clearance (`< 768px`)
- **WHEN** the `/work` page renders on mobile viewports (`375px`–`767px`)
- **THEN** the Hero container SHALL apply sufficient top padding (`pt-28 sm:pt-36`) below the fixed top navigation bar so the `/03 WORKS` micro-index and Line 1 (`SELECTED`) are completely visible with generous breathing room and zero navbar overlap.

#### Scenario: Identical 3-tier vertical mobile project card layout
- **WHEN** the project list renders on `/work` across mobile viewports (`< 768px`)
- **THEN** each project card (`bg-[#080808] border-b border-[#1F1F1F] px-5 py-6 flex flex-col` in Dark Mode, theme-adapted via semantic tokens in Light Mode) SHALL match the Homepage mobile card structure 1:1:
  1. **Tier 1 - Top Monospace Metadata Row (`flex items-start justify-between gap-4`):** Zero-padded index (`01`, `02`, `font-mono text-xs tracking-[0.06em] text-[#8A8A8A] shrink-0` in Dark Mode) on the left, paired with right-aligned uppercase comma-separated tech stack tags (`font-mono text-[11px] tracking-[0.06em] text-[#A3A3A3] uppercase text-right` in Dark Mode) that wrap cleanly without single-line truncation.
  2. **Tier 2 - Full Multi-Line ALL-CAPS Bold Title (`mt-3`):** Bold geometric Sans-Serif uppercase project title (`font-sans font-bold uppercase text-2xl leading-[1.1] tracking-[-0.01em] text-white` in Dark Mode, primary ink in Light Mode) wrapping cleanly across 1–2 lines with zero `truncate` or `...` ellipsis clipping.
  3. **Tier 3 - Full-Width Panoramic Banner Slot (`mt-4 w-full aspect-[16/5] overflow-hidden rounded-none bg-[#121212] border border-[#222222]` in Dark Mode, theme-adapted in Light Mode):** Renders `<img src={project.image} alt={project.title} className="w-full h-full object-cover object-center" />` (sourced from `project.banner_url`) when a project image exists, or the structured monochrome grid `[PREVIEW PLACEHOLDER]` surface by default (`hideEmptyMobilePlaceholder = false`) so every mobile card on `/work` matches the Homepage 1:1.

#### Scenario: Optional empty-placeholder collapse parity on mobile `/work`
- **WHEN** `hideEmptyMobilePlaceholder` is explicitly enabled (`true`) on `/work` and a project has no image (`project.banner_url` is empty)
- **THEN** Tier 3 SHALL collapse cleanly on mobile (`< 768px`) to preserve a two-tier text card (Tier 1 metadata row + Tier 2 wrapping title) without rendering an empty placeholder frame.

### Requirement: Desktop `/work` Monumental Serif Scale & Seamless Surface (1:1 Parity with Reference)
The desktop `/work` Hero and project rows SHALL match the exact typographic scale, vertical rhythm, and deep `#000000` / `#050505` surface contrast of the editorial reference in Dark Mode while preserving crisp Light Mode polarity and directional hover curtain inversion.

#### Scenario: Monumental 2-line Serif display typography (`SELECTED` / `PROJECTS`)
- **WHEN** `/work` renders on tablet and desktop viewports
- **THEN** the 2-line uppercase editorial Serif headline (`SELECTED` on line 1, `PROJECTS` on line 2, localized in `ID`) SHALL scale up using the shared monumental display scale (`font-serif font-normal uppercase text-[clamp(2.85rem,8.4vw,8rem)] leading-[0.94] tracking-[-0.02em]`) while keeping the `<CipherText />` entrance decode and `prefers-reduced-motion` static fallback intact.

#### Scenario: Seamless `#000000` surface, metadata contrast & desktop row styling
- **WHEN** the `/work` Hero and desktop project index rows (`>= 768px`) render in Dark Mode
- **THEN** the Hero (`bg-[#000000] pt-36 pb-16 lg:pt-44 lg:pb-20 border-b border-[#1A1A1A]`, preserving `pt-28 pb-14` on mobile `< 640px`) SHALL display `/03 WORKS` (`font-mono text-[11px] tracking-[0.08em] text-[#737373] mb-5`) above the Serif headline and the bottom metadata row (`mt-8 flex items-center gap-8 font-mono text-[11px] tracking-[0.08em] text-[#595959] uppercase`).
- **THEN** the desktop project rows directly beneath the hairline divider SHALL sit on a deep seamless `#050505` / `#000000` surface (`divide-y divide-[#1A1A1A] border-b border-[#1A1A1A]`, eliminating the overly bright `#121212` / `#0A0A0A` gray row fill) with `#595959` index numbers, `#F5F5F5` ALL-CAPS bold Sans-Serif titles (`text-xl lg:text-[24px]`), `#737373` uppercase monospace tech stacks, and full `#FFFFFF` / `#000000` directional hover curtain inversion with symbol cipher scramble and right-side thumbnail preview.

### Requirement: Theme-Aware Preloader & Curtain Transition (Light & Dark Mode Sync)
The global Preloader and upward curtain wipe SHALL dynamically adapt its backdrop, typography, progress bar, exit curtain, and viewport scroll-lock styling to match the user's active color theme (`light` vs `dark`), including on initial page load, hard browser reload, and route navigation.

#### Scenario: Pre-hydration & runtime theme detection with zero dark-screen flash
- **WHEN** the Preloader mounts on initial load, hard reload, or route transition
- **THEN** the page SHALL resolve the active theme synchronously before first paint from the root theme state (`document.documentElement.classList.contains('light')`, `data-theme="light"` / `data-theme="dark"`, or persisted `localStorage` `theme` key) and apply matching preloader CSS tokens and `html.preloader-active` `color-scheme` / scrollbar styling so reloading in Light Mode renders the light preloader immediately with zero dark-screen flash.

#### Scenario: Light Mode Preloader palette & curtain wipe
- **WHEN** the active theme is Light Mode
- **THEN** the full-screen preloader backdrop SHALL render in crisp editorial off-white (`bg-[#FAFAFA]`), the centered uppercase Serif label (`"LOADING"` -> `"MEMUAT"` -> `"로딩 중"`) and bottom-right monospace percentage counter (`0%`–`100%`) SHALL render in deep ink black (`text-[#0A0A0A]`), the bottom `3px` horizontal progress bar SHALL fill in solid `#0A0A0A` over a `#E5E5E5` track, and the upward exit curtain panel (`duration: 600ms`, `ease: [0.77, 0, 0.175, 1]`) SHALL wipe upward in solid `#0A0A0A` to reveal the `#FAFAFA` / Light Mode page cleanly.

#### Scenario: Dark Mode Preloader palette & curtain wipe
- **WHEN** the active theme is Dark Mode
- **THEN** the Preloader SHALL preserve the `#000000` backdrop, `#FFFFFF` centered uppercase Serif label, `#FFFFFF` bottom-right monospace percentage and bottom `3px` progress bar, and `#FFFFFF` upward exit curtain wipe (`duration: 600ms`, `ease: [0.77, 0, 0.175, 1]`).

#### Scenario: Reduced motion bypasses preloader and curtain cleanly in both themes
- **WHEN** `prefers-reduced-motion: reduce` is enabled in either Light Mode or Dark Mode
- **THEN** the Preloader and upward exit curtain SHALL be bypassed immediately on load without locking scroll, flashing the opposite theme palette, or delaying page hero entrance completion (`azis:preloader-complete`).

### Requirement: Unified Monumental Serif Headline Scale on `/blog` (`DOCUMENTATION & NOTES`)
The Blog page (`/blog`) Hero headline, micro-index, and bottom metadata row SHALL share the exact same monumental editorial Serif display scale and metadata styling tokens as `/work` (`SELECTED PROJECTS`).

#### Scenario: Shared display Serif token across `/work` and `/blog` without subtitle collision or mobile overflow
- **WHEN** `/blog` renders `DOCUMENTATION` (line 1) and `& NOTES` (line 2, localized in `ID`)
- **THEN** it SHALL apply the exact same shared editorial Serif display token/class as `/work` (`font-serif font-normal uppercase text-[clamp(2.85rem,8.4vw,8rem)] leading-[0.94] tracking-[-0.02em]`)
- **THEN** on `1280px`–`1440px` desktop viewports, `DOCUMENTATION` SHALL scale dramatically to match `SELECTED PROJECTS` while the Hero grid/layout ensures zero overlap or collision with the right-aligned subtitle (`"Field notes, troubleshooting playbooks, and infrastructure experience."`)
- **THEN** on `375px` mobile viewports, the Hero headline and subtitle SHALL render cleanly with zero horizontal overflow.

#### Scenario: Identical micro-index and bottom metadata styling across `/work` and `/blog`
- **WHEN** both `/work` (`/03 WORKS`) and `/blog` (`/04 BLOG`) render their Hero sections
- **THEN** both pages SHALL share identical micro-index styling (`font-mono text-[11px] tracking-[0.08em] text-[#737373] mb-5` in Dark Mode, semantic muted ink in Light Mode) and identical bottom metadata row typography and spacing tokens (`mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 sm:gap-x-8 font-mono text-[11px] tracking-[0.08em] uppercase`).
