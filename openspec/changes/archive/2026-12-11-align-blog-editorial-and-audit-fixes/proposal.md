# Proposal

## Why

An Impeccable + Anti-Slop technical and visual audit (`anti-slop/audit-007-2026-12-06.md`) scored the Blog pages (`/blog` and `/blog/[slug]`) at **12/20 (Acceptable)** compared to **16/20 (Good)** on the Homepage. While the Homepage, `/work`, and `/about` share a cohesive `max-w-7xl` high-contrast editorial identity, the Blog currently drifts from the site's layout, typography, localization, and interaction grammar, while also carrying 6 P1 accessibility, resilience, and performance issues (blocking preloader on reading routes, reversed desktop TOC keyboard order, undersized touch targets, silent clipboard failures, and database errors masked as 404s).

## What Changes

- **Editorial Theme Alignment on `/blog` and `/blog/[slug]`**:
  - Align both blog routes to the site-wide `max-w-7xl` container (`px-6 sm:px-10 lg:px-12`) with `flushTop={true}` so header, list, prose, and footer axes line up identically with Homepage, `/work`, and `/about`.
  - Upgrade `/blog` Hero to match the `/work` editorial catalog grammar: `/04 BLOG` micro-index, 2-line `Playfair Display` `font-normal` display headline, and a monospaced metadata baseline row (localized article count, active languages, year span, and live GMT+7 clock).
  - Refactor the category filter + search bar into a dedicated secondary-surface utility band (`--bg-alt`) with horizontal scrollable mobile category tabs (preventing multi-row wrapping above the fold) and an explicit 44x44px search clear control.
  - Redesign `/blog` article rows into a 12-column editorial catalog layout featuring zero-padded indices (`01`, `02`, ...), `Playfair Display` `font-normal` balanced headings, clean monospaced metadata (removing boxy category pills that disappear on hover), and a subtle directional read cue (`→`).
  - Add a flush-left editorial closing CTA band above the global footer on `/blog` (matching `/work` and `/about` cadence) routing to `profile.contact_url`.
  - Restructure `/blog/[slug]` into a balanced `max-w-7xl` 12-column layout (3-column sticky TOC rail + 8-column `68ch` reading measure) with active-section TOC highlighting while preserving calm Read-mode ergonomics.
- **Accessibility & Touch Target Remediation (Audit #1, #2, #5)**:
  - Align DOM order with visual focus order on desktop `/blog/[slug]` so keyboard `Tab` never jumps backwards across columns (WCAG 2.4.3).
  - Enforce `>= 44px` minimum touch targets on code block `Copy` buttons, mobile TOC links, search clear action, and translation notice links (WCAG 2.5.8 / R-03).
  - Fix mobile `<details>` TOC indicator so `+` transitions visually when expanded, and remove duplicate `aria-label` landmarks wrapping nested `<aside>` / `<nav>`.
- **Resilience & Error State Hardening (Audit #3, #4)**:
  - Distinguish database/network failures (`postRes.hasError`, HTTP 503 with retry action) from missing slugs (HTTP 404 with dedicated not-found copy) on `/blog/[slug]`.
  - Add a clipboard fallback and visible + `aria-live` failure feedback when `navigator.clipboard.writeText` fails in `MarkdownProse`.
- **Editorial Entry Choreography, Performance & Query Optimization (Audit #6, #10)**:
  - Mount the shared `PreloaderCurtain` (`#000000` multilingual preloader + `600ms` `#FFFFFF` upward curtain wipe) and Homepage-parity Hero text entrance choreography (`<CipherText />` 2-line Serif decode, `<StaggeredWords />` description fade-in, and synchronized metadata/filter bar reveals) on `/blog` for 1:1 visual parity with `/` and `/work` while honoring `prefers-reduced-motion: reduce`.
  - Keep `PreloaderCurtain` disabled (`enablePreloader={false}`) on `/blog/[slug]` article detail routes so readers moving into long-form articles reach prose immediately without a preloader block.
  - Add an explicit column-projected query (`fetchPublishedPostSummaries`) for `/blog` index and `/blog/[slug]` prev/next navigation so full `content_markdown` bodies are not transferred on list views.
  - Reserve aspect-ratio / layout space on inline Markdown images to reduce CLS risk.
- **Complete Bilingual Localization & Typographic Polish (Audit #8, #9, #11)**:
  - Localize post counters (`POST`/`POSTS` vs `ARTIKEL`), `Intl.DateTimeFormat` (`en-US` vs `id-ID`), and ARIA labels (`Blog category filters`, `Article navigation`, search clear, copy failure) via `src/lib/content/i18n.ts`.
  - Eliminate hover contrast collision on category metadata, and apply `text-wrap: balance` on blog headings and `text-wrap: pretty` on excerpts and prose paragraphs.

## Capabilities

### New Capabilities
- `blog-page`: Defines `/blog` entry choreography with 1:1 parity to `/` and `/work`, including the shared multilingual `#000000` preloader and upward `#FFFFFF` curtain wipe, `<CipherText />` 2-line Serif headline decode, `<StaggeredWords />` subtitle fade-in, synchronized metadata and filter/search reveals, and `prefers-reduced-motion` compliance.

### Modified Capabilities
- `blog-reading`: Aligns `/blog` and `/blog/[slug]` editorial layout, grid (`max-w-7xl`), typography, metadata bar, closing CTA, instant Read-mode entry (no preloader block) on `/blog/[slug]`, desktop/mobile TOC focus order and controls, `>= 44px` touch targets, distinct DB-error vs 404 handling, clipboard fallback feedback, projected summary queries, and complete `EN`/`ID` localization.

## Impact

- **Pages & Components**:
  - `src/pages/blog/index.astro`
  - `src/pages/blog/[slug].astro`
  - `src/components/blog/BlogIndexClient.astro`
  - `src/components/blog/BlogToc.astro`
  - `src/components/blog/MarkdownProse.astro`
  - `src/components/motion/CipherText.astro` (reused for `/blog` 2-line Serif Hero headline decode)
  - `src/components/motion/StaggeredWords.astro` (shared staggered word fade-in primitive matching Homepage Hero)
  - `src/layouts/BaseLayout.astro` (keep preloader enabled on `/blog` index; skip preloader by default on `/admin` and `/blog/*` article detail routes)
- **Libraries & Styles**:
  - `src/lib/motion/blog-hero-motion.ts` (orchestrates `/blog` Hero `<CipherText />`, `<StaggeredWords />`, and metadata/filter bar entrance synchronized with `azis:preloader-complete`, plus reduced-motion fallback)
  - `src/lib/content/i18n.ts` (new localized labels for blog hero lockup, counters, ARIA labels, copy error, 404 vs error, closing CTA)
  - `src/lib/content/markdown.ts` (44px Copy button styling, inline image layout-shift protection)
  - `src/lib/supabase/queries.ts` (summary-column projection for list & prev/next navigation)
  - `src/styles/global.css` (blog-specific editorial surface/hover tokens, `text-wrap: balance`/`pretty`, mobile TOC toggle state, reduced-motion support)
- **Tests**:
  - Update/extend `tests/unit/i18n.test.ts`, `tests/unit/markdown.test.ts`, and `tests/unit/queries.test.ts` to cover new localized copy, 44px Copy button markup, inline image attributes, and projected post summaries.
- **Out of Scope**:
  - Homepage, `/work`, `/about`, `/admin` CMS UI, and database schema migrations are not modified.
  - Public comments, reactions, newsletters, and multi-author roles remain out of scope per `PRODUCT.md`.
