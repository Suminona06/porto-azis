# Design

## Context

See `proposal.md` for full audit motivation (`anti-slop/audit-007-2026-12-06.md`).

The portfolio's public pages follow a clear editorial system anchored on `design/DESIGN.md` and implemented across `src/pages/index.astro`, `src/pages/work.astro`, and `src/pages/about.astro`:
- `max-w-7xl` container grid with `flushTop={true}` on `BaseLayout`
- `Playfair Display` `font-normal` uppercase display lockups paired with `JetBrains Mono` metadata baselines and live GMT+7 clock (`src/lib/motion/clock.ts`)
- Zero-padded catalog indices (`01`, `02`, ...) and flush-left editorial closing CTAs above `Footer.astro`
- Full Light default + Dark mode CSS custom properties in `src/styles/global.css`

By contrast, `/blog/[slug]` is a **Read-mode** surface where comprehension, scanability, code ergonomics, and zero-friction loading outrank full-screen preloader transitions, whereas the `/blog` index acts as a top-level editorial catalog page sharing the exact entry choreography (`PreloaderCurtain`, `<CipherText />`, and `<StaggeredWords />`) used on `/` and `/work`.

## Goals / Non-Goals

**Goals:**
- Unify `/blog` and `/blog/[slug]` with the site's `max-w-7xl` editorial architecture, typography weight, surface cadence, and closing CTA rhythm, giving `/blog` 1:1 preloader and Hero text entrance parity with `/` and `/work` while keeping `/blog/[slug]` calm and preloader-free.
- Resolve all 11 findings from `anti-slop/audit-007-2026-12-06.md` across accessibility, touch targets, error resilience, performance, localization, theming, and typographic polish.
- Reuse shared GSAP motion primitives (`PreloaderCurtain.astro`, `CipherText.astro`, `StaggeredWords.astro`, `primitives.ts`, `text-scramble.ts`) on `/blog` with zero framework hydration and strict `prefers-reduced-motion: reduce` bypass, while keeping `/blog/[slug]` dependency-free.

**Non-Goals:**
- Reworking Homepage, `/work`, `/about`, or `/admin` CMS screens.
- Adding database migrations, new Supabase tables, pagination/backend full-text search, or comments/reactions.
- Adding `mix-blend-difference` hover inversions or scroll-jacking to blog rows (reading lists need calm scanability).

## Decisions

### 1. Shared Preloader + Hero Entrance Choreography on `/blog`; Instant Read-Mode Entry on `/blog/[slug]`
- **Decision**:
  - Enable `PreloaderCurtain` on `/blog` (`src/pages/blog/index.astro` uses `BaseLayout` with preloader enabled; `src/layouts/BaseLayout.astro` defaults `enablePreloader` to `false` only for `/admin` and `/blog/*` article detail routes such as `/blog/[slug]`).
  - Keep `enablePreloader={false}` on `src/pages/blog/[slug].astro` so readers clicking into or between long-form articles are never blocked by a preloader overlay.
  - Orchestrate `/blog` Hero text entrance (`src/lib/motion/blog-hero-motion.ts`) synchronized with `onPreloaderReady` (`azis:preloader-complete`):
    - Wrap both lines of the uppercase editorial Serif headline (`DOCUMENTATION` / `& NOTES`, localized in `ID`) in the shared `src/components/motion/CipherText.astro` (`durationMs={800}`, `charset="alnum"`, `trigger="manual"`).
    - Introduce/share `src/components/motion/StaggeredWords.astro` (backed by `computeSeededWordDelays` from `src/lib/motion/text-scramble.ts`, `duration: 900ms`, `opacity: 0 -> 1`) for the right-aligned Blog Hero description (`"Field notes, troubleshooting playbooks, and infrastructure experience."`, localized in `ID`).
    - Fade in the `/04 BLOG` micro-index, bottom monospace metadata row (`03 POSTS`, `EN / ID`, `'25`, live `hh:mm A (GMT +7)` clock), and the filter/search bar (`opacity: 0 -> 1`, `duration: 500ms`) with zero layout shift (opacity-only, no transforms that shift layout geometry).
    - Bypass all preloader, cipher scramble, staggered word, and fade animations immediately under `prefers-reduced-motion: reduce` (and live media-query toggle), rendering crisp static theme-adapted text.
- **Rationale**: Top-level navigation routes (`/`, `/work`, `/about`, `/blog`) deliver a cohesive brand entry gesture on initial load, reload, and route navigation, while `/blog/[slug]` protects long-form reading speed.
- **Alternative Considered**: Disabling `PreloaderCurtain` on `/blog` as well. Rejected because top-level route transitions between `/`, `/work`, and `/blog` felt visually inconsistent without the shared curtain wipe and Hero decode choreography.

### 2. Left Sticky TOC Rail on Desktop (`/blog/[slug]`) + Dedicated Mobile `<details>`
- **Decision**: On desktop (`lg:`), structure `/blog/[slug]` inside `max-w-7xl` as a 12-column editorial reading grid mirroring `/about`'s left-sticky rail pattern:
  - `lg:col-span-3`: Sticky TOC rail (`lg:sticky lg:top-28`) placed **first in DOM and visually on the left** so `Tab` order matches visual left-to-right reading order (fixing Audit #1 / WCAG 2.4.3) and trimming the oversized 4-column dead zone flagged by `impeccable detect` (`first-viewport-column-overflow`).
  - `lg:col-span-8 lg:col-start-5`: Main article reading column constrained to `max-w-[68ch]`.
  - On `< lg` viewports, render the collapsible `<details>` TOC inside the same single `<aside>` landmark (without duplicating `aria-label` across `<aside>` and `<nav>`, fixing Audit #5), with CSS-driven `+` to `-` / rotate state (`group-open:rotate-45`, static swap under `prefers-reduced-motion: reduce`) and `min-h-11` link rows (Audit #2).
  - Add a tiny vanilla `IntersectionObserver` script in `BlogToc.astro` to highlight the active heading link cleanly without scroll-event thrashing.
- **Alternative Considered**: Keeping TOC on the right and moving `<BlogToc>` after `<MarkdownProse>` in the DOM. Rejected because on mobile the TOC would drop below the entire article unless rendered twice, reintroducing duplicate DOM landmarks. Placing the sticky rail on the left solves both mobile-top and desktop left-to-right focus order in one unified DOM structure, while also echoing `/about`'s sticky section column.

### 3. Editorial Catalog Row Anatomy for `/blog` Index
- **Decision**: Upgrade `src/pages/blog/index.astro` and `src/components/blog/BlogIndexClient.astro` to match `/work`'s structural discipline adapted for Read mode:
  - Hero section (`flushTop={true}`, `pt-28 pb-14 sm:pt-36 sm:pb-16`, `border-b border-[var(--blog-divider)]`): `/04 BLOG` micro-index, 2-line `Playfair Display` `font-normal` display headline (`DOCUMENTATION` / `& NOTES` in EN; `DOKUMENTASI` / `& CATATAN` in ID), right-aligned concise subtitle on `lg:`, and a metadata baseline row (`03 NOTES` / `03 ARTIKEL`, active languages `ID / EN`, publication year span, live GMT+7 clock via `startJakartaClock`).
  - Utility Filter & Search Bar (`bg-[var(--bg-alt)] border-b border-[var(--blog-divider)]`):
    - Category buttons use horizontal scroll on `< md` (`flex-nowrap overflow-x-auto`) with `min-h-11 shrink-0` so 5+ CMS categories never push article rows below the first mobile viewport.
    - Search input pairs a visible label with an explicit `min-h-11 min-w-11` clear button (`hidden` when empty, revealed on input) and localized `aria-live="polite"` result count.
  - Article Rows (`max-w-7xl`, 12-column desktop row):
    - `lg:col-span-1`: Zero-padded monospaced index (`01`, `02`, ...) derived dynamically from list order.
    - `lg:col-span-7`: `Playfair Display` `font-normal` `text-wrap: balance` heading + `text-wrap: pretty` excerpt (2-3 lines max).
    - `lg:col-span-4`: Right-aligned monospaced metadata stack (`CATEGORY · LANG`, localized date, reading minutes) with no boxy `bg-[var(--bg-alt)]` chip (eliminating the hover color collision in Audit #8), paired with a subtle `→` directional cue that nudges `translateX(4px)` on hover/focus (`prefers-reduced-motion` safe).
  - Closing CTA Band: Flush-left editorial closing section (`border-t border-[var(--blog-divider)] py-20 sm:py-28`) mirroring `/work`'s `work-cta-link` underline + arrow animation, routing to `profile.contact_url`.

### 4. Projected Summary Queries (`fetchPublishedPostSummaries`)
- **Decision**: Add `BlogPostSummary` type (`Omit<BlogPost, 'content_markdown'>`) and `fetchPublishedPostSummaries(client)` in `src/lib/supabase/queries.ts` selecting only:
  `id, slug, title, excerpt, category, language, translation_group_id, cover_image_url, reading_minutes, published, published_at, created_at`
  Use it on `/blog/index.astro` and for Previous/Next lookup on `/blog/[slug].astro`, while keeping `fetchPublishedPosts` exported intact for backwards compatibility with any caller or test that expects full `BlogPost[]`.
- **Rationale**: Prevents pulling megabytes of Markdown bodies across SSR calls on every `/blog` and `/blog/[slug]` request without breaking existing TypeScript exports.

### 5. Resilient Copy Action, Error vs 404 Separation, and Inline Image CLS Protection
- **Decision**:
  - `src/pages/blog/[slug].astro`: Check `postRes.hasError` **before** `!post`. On `hasError`, set `Astro.response.status = 503` and render an explicit error panel (`role="alert"`) using `copy.blogErrorTitle`, `copy.blogErrorBody`, and a retry button (`window.location.reload()`). When `!post && !postRes.hasError`, set `Astro.response.status = 404` and render dedicated not-found copy (`copy.blogNotFoundTitle` / `copy.blogNotFoundBody`).
  - `src/lib/content/markdown.ts` + `src/components/blog/MarkdownProse.astro`:
    - Style the Copy button with `min-h-11 px-3.5` (`>= 44px` tall) and attach `data-copy-failed-label`.
    - In `MarkdownProse.astro`, if `navigator.clipboard.writeText` throws, try a temporary off-screen `<textarea>` + `document.execCommand('copy')` fallback; if that also fails, briefly update the button label and `[data-copy-live-region]` with the localized failure string.
    - For inline Markdown `<img>` elements rendered by `markdown.ts`, wrap or style with a clean fallback aspect container (`bg-[var(--bg-alt)]`, explicit CSS `aspect-ratio` fallback only when unmeasured, or `min-height: 200px` skeleton avoidance via `prose-editorial img` framing + `loading="lazy" decoding="async"`) and allow optional `width`/`height` passthrough in `sanitize-html` so authored/future dimensions are preserved without stripping.

### 6. Semantic Blog Tokens & Bilingual Consistency
- **Decision**:
  - Add blog surface/divider/meta tokens in `src/styles/global.css` (`--blog-divider`, `--blog-row-hover`, `--blog-meta-ink`) tuned to >=4.5:1 WCAG AA contrast in both Light and Dark themes (`#52525b` on `#ffffff`/`#fafafa` in Light; `#a1a1aa` on `#000000`/`#0a0a0a` in Dark).
  - Pass `locale` into `BlogIndexClient.astro`, format dates via `Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-US', { year: 'numeric', month: 'short', day: '2-digit' })`, and source singular/plural post labels (`blogCountSingular`, `blogCountPlural`) and all ARIA labels from `src/lib/content/i18n.ts`.

## Risks / Trade-offs

- **Inline Markdown Image Intrinsic Dimensions**: Markdown image syntax (`![alt](url)`) does not natively encode pixel `width`/`height`. -> **Mitigation**: Allow `width`/`height` attributes through `sanitize-html` when present, apply `width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover;` ONLY when an explicit wrapper or cover is used, and for arbitrary inline Markdown images use `display: block; max-width: 100%; height: auto; background: var(--bg-alt);` paired with `contain-intrinsic-size` / `min-height` discipline so non-16:9 screenshots (like tall terminal captures) are never distorted or cropped.
- **Horizontal Category Strip on Mobile**: Users with many categories might not notice off-screen chips on 375px screens. -> **Mitigation**: Keep buttons compact (`min-h-11 px-4 whitespace-nowrap`) with subtle horizontal padding bleed and `aria-label` on the filter group; visible peeking of the next button naturally signals scrollability without heavy gradient masks.
- **Blog Index Entry Choreography vs Article Reading Speed**: Running `PreloaderCurtain` on `/blog` adds the ~1.56s entry gesture on top-level `/blog` visits while `/blog/[slug]` remains instant. -> **Mitigation**: Keep `enablePreloader={false}` strictly on `/blog/[slug]`, reuse the exact shared GSAP preloader/cipher/stagger primitives already shipped for `/` and `/work`, keep all reveal transitions opacity-only to prevent CLS, and honor `prefers-reduced-motion: reduce` immediately.
