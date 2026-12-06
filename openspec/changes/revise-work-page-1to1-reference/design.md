# Design: Work Page 1:1 Reference Parity

## Context

See `proposal.md` for motivation and `specs/work-page/spec.md` for behavioral requirements.

Current state observed in the codebase:
- `src/pages/work.astro` renders with default `BaseLayout` (`flushTop = false`, adding `pt-16`), displays a single-line `<h1>` (`SELECTED PROJECTS`) alongside a right-aligned `totalPadded` label, mounts `src/components/portfolio/SelectedWorkList.astro` (which is shared with the Homepage `/` in `src/pages/index.astro`), renders a side-by-side counter band (`TOTAL PROJECTS LISTED`), and closes with `ContactBanner.astro`.
- `src/components/portfolio/SelectedWorkList.astro` and `src/lib/motion/selected-work-motion.ts` implement the Homepage's vertical `clip-path` curtain sweep + `mix-blend-difference` + pure-punctuation symbol scramble across Index, Title, and Tech Stack.
- `src/components/motion/CipherText.astro` and `src/lib/motion/primitives.ts` already exist and synchronize entrance decodes with `window.__azisPreloaderDone` / `azis:preloader-complete` and `prefersReducedMotion()`.
- `src/lib/motion/clock.ts` exports `formatJakartaTime12h(date)` returning `hh:mm A (GMT +7)` and `startJakartaClock(target)`.
- `src/styles/global.css` defines Light (`:root`) and Dark (`[data-theme="dark"]`) semantic CSS custom properties plus `font-display` (`Playfair Display`), `font-sans-ui` (`Plus Jakarta Sans`), and `font-mono-tech` (`JetBrains Mono`).

## Goals / Non-Goals

**Goals:**
- Deliver 1:1 layout, typography, surface contrast (`#000000`, `#0A0A0A`, `#0D0D0D`, `#1F1F1F`, `#FFFFFF` hover inversion), motion choreography, and responsive mobile (`375px`) parity across all four `/work` sections.
- Reuse existing shared primitives (`<CipherText />`, `onPreloaderReady`, `clock.ts`, `text-scramble.ts`, `easing.ts`) without introducing new dependencies.
- Keep Homepage `/` (`SelectedWorkList.astro` and `selected-work-motion.ts`) completely untouched so existing landing-page motion contracts do not regress.
- Preserve Supabase `projects` / `site_profile` data loading, direct external links, `EN` / `ID` locale switching, and Light/Dark theme legibility.

**Non-Goals:**
- Modifying the Homepage `/` `SelectedWorkList` interaction model or `ContactBanner` on `/`.
- Adding client-side category filters, search inputs, or internal project detail routes (projects remain direct external links).
- Changing Supabase database schemas or Admin CMS forms.

## Decisions

### 1. Dedicated `WorkProjectList.astro` + `src/lib/motion/work-motion.ts` (vs. branching `SelectedWorkList.astro`)
- **Decision:** Create a dedicated `src/components/portfolio/WorkProjectList.astro` and `src/lib/motion/work-motion.ts` for `/work`, leaving `SelectedWorkList.astro` and `selected-work-motion.ts` exclusively for `/`.
- **Rationale:** The Homepage's `SelectedWorkList` uses a GSAP vertical `clip-path` curtain (`0.55s`) with `mix-blend-difference`, boxed container padding, and an optional header/`VIEW ALL PROJECTS` footer, whereas `/work` requires edge-to-edge full-width rows (`bg-[#0A0A0A] divide-y divide-[#1F1F1F] border-b border-[#1F1F1F]`), crisp `duration-200` white background inversion (`hover:bg-[#FFFFFF]` / `focus-visible:bg-[#FFFFFF]`), dual Title + Tech Stack scramble (`320ms`–`400ms`), mobile sub-line tech stack, and `opacity-0 scale-95 -> opacity-100 scale-100` thumbnail reveal. Branching one component for two different visual and motion systems would create fragile conditionals and risk breaking `/` tests.
- **Alternative Considered:** Adding a `variant="work"` prop to `SelectedWorkList.astro`. Rejected because both DOM structure and hover/motion controllers diverge significantly.

### 2. Dual Alphanumeric + Symbol Scramble Helper in `src/lib/motion/text-scramble.ts`
- **Decision:** Add a `WORK_ROW_CIPHER_CHARSET` (`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@%&*[]/;:`) and a progressive-or-burst `runWorkRowDualScramble(targets, { durationMs: 360, frameIntervalMs: 32 })` helper in `src/lib/motion/text-scramble.ts` (with a pure frame function exported for unit testing).
- **Rationale:** The existing `SYMBOL_CIPHER_CHARSET` omits `A-Z` and `0-9`, while `CIPHER_ALPHABET` omits `#@%&*[]/;:`. Exporting a dedicated frame computation function keeps unit testing deterministic and guarantees exact final string restoration and immediate cancellation on `mouseleave` / `blur` / `pagehide` / reduced-motion change.

### 3. Shared Jakarta Clock Formatting Extension in `src/lib/motion/clock.ts`
- **Decision:** Extend `formatJakartaTime12h(date, options?: { includeZone?: boolean })` (or add `formatJakartaTimeShort`) and pass the option through `startJakartaClock(target, options)` defaulting to `includeZone: true`.
- **Rationale:** Home Hero continues displaying `hh:mm A (GMT +7)` unchanged, while the Work Hero metadata baseline row reuses the exact same GMT+7 minute-polling lifecycle to display `hh:mm A` (`e.g. 06:15 PM`).

### 4. Theme-Adaptive CSS Variables with Exact Dark Mode Hex Parity
- **Decision:** Define Work Page semantic CSS tokens in `src/styles/global.css` (`--work-page-row-bg`, `--work-page-summary-bg`, `--work-page-divider`, `--work-page-meta`, `--work-page-stack`, `--work-page-cta-link`) mapped in `[data-theme="dark"]` to the exact reference values (`#0A0A0A`, `#0D0D0D`, `#1F1F1F`, `#666666`, `#8A8A8A`, `#D4D4D4`, with `#FFFFFF` / `#000000` hover inversion) and WCAG-compliant light surfaces/inks in `:root`.
- **Rationale:** Guarantees pixel-exact hex parity in Dark mode (the reference palette) without breaking the site's global Light/Dark toggle (`design-system-theming`).

### 5. `BaseLayout flushTop={true}` & Full-Width Band Alignment
- **Decision:** Pass `flushTop={true}` to `BaseLayout` on `src/pages/work.astro` (matching `about.astro` and `index.astro`) and align the Hero, Project Index Rows, `TOTAL PROJECTS COMPLETED` summary band, and `HAVE A PROJECT IN MIND?` closing CTA on a consistent horizontal axis (`px-5 sm:px-8`) with crisp full-bleed `border-b border-[#1F1F1F]` rules between bands.
- **Rationale:** Prevents double top padding (`pt-16` + `pt-28`) beneath the fixed `64px` navbar and ensures flush-left vertical alignment across `/03 WORKS`, `SELECTED` / `PROJECTS`, `01` row indices, `TOTAL PROJECTS COMPLETED`, and `HAVE A PROJECT IN MIND?`.

### 6. Viewport-Triggered Serif Counter (`once: true`) in `src/lib/motion/work-motion.ts`
- **Decision:** Register `ScrollTrigger` in `work-motion.ts` to animate the zero-padded `TOTAL PROJECTS COMPLETED` Serif number from `00` to `String(projects.length).padStart(2, '0')` over `~700ms` (`power2.out`, `once: true`) when the summary band enters the viewport, while rendering the final zero-padded count directly in SSR HTML so no-JS / reduced-motion visitors immediately see the exact count (`09`, etc.).
- **Rationale:** Prevents CLS and guarantees SSR/reduced-motion correctness while providing the smooth count-up reveal on scroll.

### 7. Project Timeline Span Computation
- **Decision:** Derive the Hero timeline span dynamically from `projects.map(p => p.year)` (e.g., min/max 2-digit years formatted as `'25–'26` using an en-dash, collapsing to `'25` if all projects share one year, with a clean fallback when no valid years exist).
- **Rationale:** Automatically stays accurate as Azis adds or updates projects in the Supabase CMS without hardcoding static years.

## Risks / Trade-offs

- **[Risk] Dual cipher scramble could briefly widen proportional Sans-Serif title glyphs and cause slight text jitter during hover.** → **Mitigation:** Keep the title container constrained with `min-w-0 flex-1 truncate` (matching the spec's layout-locked row structure) and fixed column widths on desktop (`w-[300px] lg:w-[380px]`, `w-[116px] sm:w-[156px]`) so sibling columns never shift horizontally during scramble frames.
- **[Risk] Touch devices do not fire desktop hover cleanly and could leave a row stuck in scrambled state.** → **Mitigation:** Ensure `work-motion.ts` cancels active scrambles on `mouseleave`, `blur`, `pointercancel`, and `pagehide`, and keep row tap/click navigation immediate (`<a>` direct navigation).
- **[Risk] Projects without `banner_url` in Supabase CMS could show a broken image icon inside the revealed thumbnail slot.** → **Mitigation:** Render a clean sharp-cornered dark neutral fallback frame (`rounded-none border border-black/15 bg-[#141414]`) whenever `banner_url` is empty.
- **[Risk] Placeholder notice banner could disrupt the minimalist 1:1 Work Hero rhythm when running without Supabase env vars.** → **Mitigation:** Keep the Work Hero clean and free of extra boxed notices or decorative bars inside the hero rhythm (or render any dev-only notice outside the hero headline composition only if required, matching `about.astro` which omits the boxed placeholder banner from the Hero).
