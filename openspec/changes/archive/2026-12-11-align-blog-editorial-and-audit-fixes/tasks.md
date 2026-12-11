# Tasks

## 1. Data Layer, i18n Copy, and Read-Mode Preloader Foundation

- [x] 1.1 Add `BlogPostSummary` type in `src/lib/content/types.ts` and `fetchPublishedPostSummaries` in `src/lib/supabase/queries.ts` selecting summary columns without `content_markdown` (with placeholder fallback parity), and add unit test assertions in `tests/unit/queries.test.ts` verifying column projection and fallback behavior (`npm test -- tests/unit/queries.test.ts`).
- [x] 1.2 Extend `UiCopy` (`EN_COPY` and `ID_COPY`) in `src/lib/content/i18n.ts` with localized blog strings: 2-line hero lockup (`blogPageLine1`, `blogPageLine2`), singular/plural post counters (`blogCountSingular`, `blogCountPlural`), ARIA labels (`blogCategoryFilterAriaLabel`, `blogArticleNavAriaLabel`, `blogSearchClearLabel`), dedicated 404 copy (`blogNotFoundTitle`, `blogNotFoundBody`), copy failure label (`blogCopyFailed`), and closing CTA strings (`blogCtaTitle`, `blogCtaButton`); add unit test checks in `tests/unit/i18n.test.ts` verifying both `en` and `id` keys are populated and contain zero em dashes (`npm test -- tests/unit/i18n.test.ts`).
- [x] 1.3 Update `src/layouts/BaseLayout.astro` so `enablePreloader` defaults to `false` on `/blog` and `/blog/*` (alongside `/admin`), and confirm `src/pages/blog/index.astro` and `src/pages/blog/[slug].astro` pass `enablePreloader={false}` so Read-mode routes render immediately without GSAP preloader overhead; verify via `npm run check`.

## 2. Blog Theme Tokens, Typography Polish, and Markdown Ergonomics

- [x] 2.1 Add semantic Light and Dark blog tokens (`--blog-divider`, `--blog-row-hover`, `--blog-meta-ink`), `text-wrap: balance` / `text-wrap: pretty` utilities on blog headings and `.prose-editorial p`, inline image layout-space framing, and reduced-motion rules for blog hover arrows and TOC disclosure toggles in `src/styles/global.css`; verify clean compilation with `npm run check`.
- [x] 2.2 Update `src/lib/content/markdown.ts` to render fenced code block Copy buttons with `>= 44px` minimum height (`min-h-11 px-3.5`), include `data-copy-failed-label`, and allow `width`/`height` attributes on sanitized `<img>` tags; update `tests/unit/markdown.test.ts` to assert Copy button touch-target classes, failed-label attribute, and image attribute passthrough (`npm test -- tests/unit/markdown.test.ts`).
- [x] 2.3 Upgrade `src/components/blog/MarkdownProse.astro` copy handler to fall back to temporary `<textarea>` + `document.execCommand('copy')` when Clipboard API is unavailable, and announce localized copy failure via button text and `[data-copy-live-region]` when both methods fail; verify via `npm run check` and inspect error-path logic.

## 3. Editorial Blog Index (`/blog`) Overhaul

- [x] 3.1 Refactor `src/pages/blog/index.astro` to use `flushTop={true}`, `enablePreloader={false}`, `max-w-7xl px-6 sm:px-10 lg:px-12`, and `fetchPublishedPostSummaries`: render the `/04 BLOG` Hero with 2-line `Playfair Display` `font-normal` headline, right-aligned concise subtitle, monospaced metadata baseline row (localized count, active languages, year span, live GMT+7 clock via `startJakartaClock`), and a flush-left editorial closing CTA band above the footer; verify with `npm run check`.
- [x] 3.2 Refactor `src/components/blog/BlogIndexClient.astro` to accept `locale` and `BlogPostSummary[]`: build a `--bg-alt` filter/search utility band with horizontally scrollable mobile category buttons (`min-h-11 shrink-0`), an explicit `>= 44x44px` search clear button, localized `aria-live` post count + localized `Intl.DateTimeFormat` dates, and 12-column editorial catalog rows (`01`, `02`, ... index, `Playfair Display` `font-normal` balanced title, pretty-wrapped excerpt, non-boxy monospaced `CATEGORY · LANG` metadata with hover contrast preserved, and subtle `→` read cue); verify with `npm run check` and zero hardcoded `"POSTS"` or `'en-CA'` strings.

## 4. Article Detail (`/blog/[slug]`) Layout, TOC Accessibility, and Error Resilience

- [x] 4.1 Refactor `src/components/blog/BlogToc.astro` so `<aside>` does not duplicate `<nav>`'s `aria-label`, mobile `<details>` toggles its visible `+`/`-` indicator cleanly (`prefers-reduced-motion` aware), all mobile TOC links meet `min-h-11` (`>= 44px`), desktop TOC uses a clean 3-column sticky rail, and a lightweight `IntersectionObserver` highlights the active heading link; verify with `npm run check`.
- [x] 4.2 Refactor `src/pages/blog/[slug].astro` to use `flushTop={true}`, `enablePreloader={false}`, `max-w-7xl px-6 sm:px-10 lg:px-12`, and `fetchPublishedPostSummaries` for Prev/Next navigation: separate `postRes.hasError` (HTTP `503` error state with retry button) from `!post` (HTTP `404` dedicated not-found state), place `<BlogToc>` in the left `lg:col-span-3` sticky rail before `lg:col-span-8 lg:col-start-5` `<MarkdownProse>` so DOM order matches desktop left-to-right keyboard focus order, upgrade the translation notice link to `min-h-11`, localize dates and article navigation `aria-label`, and align Prev/Next cards with the editorial hairline style; verify with `npm run check`.

## 5. End-to-End Integration, Accessibility, and Impeccable Re-Audit

- [x] 5.1 Run full static, unit, and production build checks (`npm run check && npm test && npm run build`) and confirm zero errors or regressions across all test suites.
- [x] 5.2 Re-run `.agents/skills/impeccable/scripts/impeccable detect --json` on `/blog` and `/blog/checklist-troubleshooting-linux-server-down` (Light and Dark, `EN` and `ID`), verify zero `unbalanced-heading`, `straggler`, or `first-viewport-column-overflow` regressions, confirm keyboard `Tab`/`Enter`/`Space` order, 44px touch targets, and Light/Dark hover contrast, and record the follow-up verification report in `anti-slop/`.

## 6. Blog Index (`/blog`) Preloader, Curtain Wipe & Hero Entrance Choreography

- [x] 6.1 Wire `/blog` (`src/layouts/BaseLayout.astro` and `src/pages/blog/index.astro`) into the shared `PreloaderCurtain` (`#000000` multilingual `"LOADING"` -> `"MEMUAT"` -> `"로딩 중"` preloader + `0%`–`100%` counter + `3px` `#FFFFFF` progress bar + `600ms` `#FFFFFF` upward curtain wipe) lifecycle so first-time load, hard reload, and route navigation trigger the preloader identically to `/` and `/work` (while keeping `/blog/[slug]` preloader-free with `enablePreloader={false}`).
- [x] 6.2 Apply the shared `<CipherText />` (`src/components/motion/CipherText.astro`, `800ms`, `alnum` uppercase `A-Z`/`0-9` scramble) to both lines of the `/04 BLOG` Serif headline (`DOCUMENTATION` and `& NOTES`, localized in `ID`) synchronized with preloader exit (`azis:preloader-complete`), preserving the existing layout, typography, and colors.
- [x] 6.3 Extract/apply the shared `<StaggeredWords />` (`src/components/motion/StaggeredWords.astro`, `900ms` randomized/staggered `opacity: 0 -> 1` reveal matching Homepage Hero) to the right-side description (`"Field notes, troubleshooting playbooks, and infrastructure experience."`, localized in `ID`) and add `500ms` opacity-only fade-in reveals to the `/04 BLOG` micro-index, bottom monospace metadata row (`03 POSTS`, `EN / ID`, `'25`, live `hh:mm A (GMT +7)` clock), and filter/search bar (`ALL`, category tabs, `SEARCH ARTICLES`) without layout shift.
- [x] 6.4 Verify `/blog` reload and route navigation choreography on desktop (`1440px`) and mobile (`375px`) across Light and Dark modes (`EN` and `ID`), including `prefers-reduced-motion: reduce` immediate static fallback and clean `npm run check && npm test && npm run build`.

## Workflow follow-up

- Archive the change with `openspec-archive-change` after implementation and review pass.
- Re-run `/impeccable audit` on `/blog` and `/blog/[slug]` to confirm the score improvement over the 12/20 baseline.
