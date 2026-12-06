# work-page Specification

## Purpose

Defines the 1:1 reference-aligned Work Page (`/work`) experience—including the `/03 WORKS` editorial Hero with `<CipherText />` 2-line Serif headline and live metadata row, full-width interactive project index rows reusing the Homepage's directional vertical curtain sweep, `mix-blend-difference` inversion, symbol cipher scramble, and sharp right-side thumbnail reveal adapted to Work Page proportions, `TOTAL PROJECTS COMPLETED` 2-column split summary band, flush-left `HAVE A PROJECT IN MIND?` closing CTA with hover underline/arrow transition, responsive `< 768px` mobile layout, and `prefers-reduced-motion` accessibility—while preserving Azis Muhamad Fadli's portfolio projects from CMS, direct external links, bilingual (`EN` / `ID`) copy, and Light/Dark theme legibility.

## ADDED Requirements

### Requirement: Work Hero Header & Live Metadata Row (1:1 Parity)
The Work page Hero SHALL eliminate extra decorative lines, filters, legacy right-aligned hero counts, or stacked intro paragraphs and render the exact high-contrast editorial layout from the reference while preserving bilingual (`EN` / `ID`) copy and Light/Dark theme legibility.

#### Scenario: Micro-index, 2-line oversized Serif headline, and entrance decode
- **WHEN** the Work page mounts (or immediately after preloader exit via `azis:preloader-complete`)
- **THEN** it SHALL render on a pure `#000000` surface in Dark mode (`var(--bg-primary)`, theme-adapted in Light mode) with top clearance and a crisp bottom hairline (`pt-28 pb-14 sm:pt-36 sm:pb-20 px-5 sm:px-8 border-b border-[#1F1F1F]`):
  1. Top monospace micro-index `/03 WORKS` (`font-mono text-[11px] tracking-[0.08em] text-[#666666] mb-4 block`, localized when `ID` is active).
  2. Two-line uppercase editorial Serif display title `SELECTED` (line 1) and `PROJECTS` (line 2) (`font-serif uppercase text-white text-5xl sm:text-7xl lg:text-[96px] leading-[0.95] tracking-[-0.02em]`, localized when `ID` is active), animated on entrance using the shared `<CipherText />` progressive character decode (`800ms`) with zero layout jitter and full accessible text for assistive technologies.

#### Scenario: Bottom metadata baseline row
- **WHEN** the hero headline renders
- **THEN** directly beneath `PROJECTS` (`mt-6 sm:mt-8`), it SHALL render a single horizontal row of uppercase monospace metadata (`flex flex-wrap items-center gap-6 sm:gap-8 font-mono text-[10px] sm:text-[11px] tracking-[0.08em] text-[#666666] uppercase`):
  1. Dynamic project count (`<N> PROJECTS`, e.g., `9 PROJECTS`, computed dynamically from the fetched portfolio project list).
  2. Active timeline span (`'25–'26` or matching portfolio year span derived from the project list).
  3. Real-time GMT+7 clock (`hh:mm A`, reusing the shared live Jakarta clock helper and updating automatically as minutes advance).

### Requirement: Interactive Project Index Rows with Directional Curtain Inversion, Symbol Cipher Scramble & Thumbnail Reveal
The project list SHALL render full-width interactive rows preserving all portfolio projects and their direct external URL links (`target="_blank" rel="noopener noreferrer"`), reusing the Homepage Selected Work directional vertical curtain sweep and symbol scramble choreography adapted to the Work Page layout and sizing.

#### Scenario: Idle row structure & typography
- **WHEN** the project list renders below the Hero (`bg-[#0A0A0A] border-b border-[#1F1F1F]` in Dark mode, theme-adapted in Light mode)
- **THEN** each full-width project row (`border-b border-[#1F1F1F]`, inner row `px-5 sm:px-8 py-6 sm:py-7`) SHALL display:
  1. **Left Group (`flex items-center gap-5 sm:gap-10 min-w-0 flex-1`):** Zero-padded monospace index (`01`, `02`, etc., `font-mono text-[11px] tabular-nums tracking-[0.06em] shrink-0`, muted at rest) paired with the project title in ALL-CAPS Bold geometric Sans-Serif (`font-sans font-bold uppercase text-lg sm:text-2xl lg:text-[26px] leading-none tracking-[-0.01em] truncate`).
  2. **Center-Right Tech Stack Column (`hidden md:block w-[300px] lg:w-[380px] shrink-0 text-left font-mono text-[11px] tracking-[0.08em] uppercase truncate`, muted at rest):** Comma-separated uppercase tech stack tags (e.g., `DOCKER, PROMETHEUS, GRAFANA, NGINX`).
  3. **Far-Right Thumbnail Slot (`w-[88px] h-[44px] sm:w-[116px] sm:h-[50px] md:w-[156px] md:h-[62px] shrink-0`):** Clipped inside the hidden vertical curtain layer at rest (`clip-path: inset(100% 0% 0% 0%)`) so the idle row remains minimal with zero layout shift when revealed.

#### Scenario: Hover and keyboard focus state — Directional white curtain sweep, symbol cipher scramble & right preview image
- **WHEN** the user hovers (or focuses via keyboard) on any project row
- **THEN** the row SHALL execute three simultaneous effects matching the Homepage Selected Work motion quality at Work Page sizing:
  1. **Direction-Aware High-Contrast Curtain Inversion:** A full-bleed inverse curtain (`#FFFFFF` in Dark mode, `#000000` in Light mode) SHALL sweep vertically from the entry edge (`0.55s power3.out` enter, `0.45s power3.inOut` leave with smooth row-to-row and mid-flight reversals), inverting the `mix-blend-difference` index, project title, and tech stack cleanly to crisp `#000000` (Dark mode) or `#FFFFFF` (Light mode) at full opacity.
  2. **Simultaneous Cipher Text Scramble:** The row index, **Project Title**, and **Tech Stack** string SHALL trigger a fast `420ms` simultaneous symbol cipher scramble resolving cleanly into the exact final strings, and cancelling immediately back to exact original strings on pointer leave or blur.
  3. **Sharp Right-Side Thumbnail Reveal:** The project's preview thumbnail (`w-full h-full object-cover rounded-none border border-black/15`) SHALL reveal smoothly inside the sweeping curtain layer on the far right of the row (or render a clean sharp-cornered dark neutral fallback frame when `banner_url` is unset).

#### Scenario: Clicking or activating a project row opens its external destination
- **WHEN** a visitor clicks or presses `Enter` on a project row
- **THEN** the browser SHALL open the project's configured `external_url` in a new tab with `rel="noopener noreferrer"`

### Requirement: "TOTAL PROJECTS COMPLETED" Split Summary Section (1:1 Parity)
Directly below the project rows, the Work page SHALL display the exact 2-column summary band from the reference.

#### Scenario: Oversized Serif counter & right-aligned uppercase monospace engineering statement
- **WHEN** the user scrolls past the final project row
- **THEN** a summary band (`bg-[#0D0D0D] border-b border-[#1F1F1F] py-20 sm:py-28 lg:py-32 px-5 sm:px-8` in Dark mode, theme-adapted in Light mode) SHALL render a 2-column split (`flex flex-col md:flex-row md:items-end justify-between gap-10`):
  1. **Left Column:** Uppercase monospace label `TOTAL PROJECTS COMPLETED` (`font-mono text-[11px] sm:text-xs tracking-[0.1em] text-[#666666] uppercase mb-5 sm:mb-6`, localized in `ID`) above a zero-padded 2-digit dynamic count (e.g., `09`, `String(projects.length).padStart(2, '0')`) in oversized editorial Serif (`font-serif text-white text-6xl sm:text-7xl lg:text-[96px] leading-[0.9] tracking-[-0.02em]`), animating with a smooth one-shot count-up/reveal on viewport entry (`once: true`).
  2. **Right Column:** Concise uppercase monospace engineering statement aligned to the lower baseline of the counter (`font-mono text-[11px] sm:text-xs leading-[1.7] tracking-[0.08em] text-[#666666] uppercase max-w-[44ch] md:pb-2`): `ENGINEERED FROM CONCEPT TO DEPLOYMENT WITH CLEAN ARCHITECTURE, SECURITY, AND RESPONSIVE DESIGN.` (localized in `ID`).

### Requirement: "HAVE A PROJECT IN MIND?" Closing CTA Section (1:1 Parity)
At the bottom of the Work page above the global footer, the closing CTA SHALL replace the reused Homepage `ContactBanner` and match the flush-left editorial layout and hover underline choreography of the reference while routing directly to the configured external contact URL.

#### Scenario: Flush-left Serif heading & `GET IN TOUCH →` hover underline/arrow transition
- **WHEN** the closing section renders (`bg-[#000000] border-b border-[#1F1F1F] py-24 sm:py-32 lg:py-36 px-5 sm:px-8` in Dark mode, theme-adapted in Light mode)
- **THEN** it SHALL display flush-left with the main container axis (NOT centered and NOT a rectangular or pill button):
  1. Uppercase editorial Serif heading `HAVE A PROJECT IN MIND?` (`font-serif uppercase text-white text-3xl sm:text-4xl lg:text-[44px] leading-[1.1] tracking-[-0.01em]`, localized in `ID`).
  2. Below the heading (`mt-6 sm:mt-7`), a minimalist inline uppercase monospace link (`group relative inline-flex items-center gap-3 pb-1.5 font-mono text-[11px] sm:text-xs tracking-[0.12em] uppercase text-[#D4D4D4] hover:text-[#FFFFFF] transition-colors duration-300`) reading `GET IN TOUCH` (localized in `ID`) followed by a crisp horizontal right arrow (`→`, `16px`, `1.5px` stroke), linked directly to `profile.contact_url`.
- **WHEN** the user hovers or focuses `GET IN TOUCH →`
- **THEN** a `1px solid #FFFFFF` bottom underline (`absolute bottom-0 left-0 right-0 h-[1px] bg-white origin-left scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`) SHALL expand smoothly from left to right while the `→` arrow glides rightward (`translate-x-0 group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`).

### Requirement: Responsive Mobile Layout & Reduced-Motion Accessibility
The Work page SHALL reflow cleanly across mobile (`375px`) and desktop (`1440px`) viewports without horizontal overflow and SHALL honor `prefers-reduced-motion: reduce` across all animations and interactive micro-transitions.

#### Scenario: Mobile viewport (`< 768px`) renders compact sub-line tech stack and resized preview thumbnail without overflow
- **WHEN** `/work` renders on a mobile viewport narrower than `768px` (such as `375px`)
- **THEN** each project row SHALL hide the desktop center-right tech stack column, display the tech stack as a compact uppercase monospace sub-line directly beneath the project title (`md:hidden font-mono text-[10px] tracking-[0.06em] mt-1.5 truncate`), and size the far-right preview thumbnail slot to `w-[88px] h-[44px]` (`sm:w-[116px] sm:h-[50px] md:w-[156px] md:h-[62px]` on larger screens) so zero content overflows horizontally.

#### Scenario: Reduced motion disables scrambles, curtain clip sweeps, count-up, and translations while preserving high-contrast hover inversion
- **WHEN** `prefers-reduced-motion: reduce` is enabled (either on initial load or toggled at runtime)
- **THEN** the Work Hero `<CipherText />` headline, project-row cipher scrambles, vertical clip-path curtain sweeps, `TOTAL PROJECTS COMPLETED` count-up reveal, and closing CTA arrow/underline motion transitions SHALL be bypassed (rendering final values immediately at crisp static contrast), while preserving crisp `#FFFFFF` / `#000000` full-row hover/focus inversion (opacity fade without spatial wipe) and direct link navigation.
