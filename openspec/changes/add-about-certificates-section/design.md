# Design

## Context

See `proposal.md` for motivation and scope. On `/about` (`src/pages/about.astro`), all public content is SSR-fetched via `fetchAboutData(supabase)` (`src/lib/supabase/queries.ts`) with bilingual `EN`/`ID` resolution (`src/lib/content/i18n.ts`), Light/Dark CSS custom properties (`src/styles/global.css`), and GSAP 3.15 (`gsap` + `ScrollTrigger`) motion orchestration in `src/lib/motion/about-motion.ts`. Admin CRUD lives in `src/components/admin/AboutManager.astro` backed by `src/pages/api/cms/about.ts` and `src/pages/api/cms/upload.ts` (`portfolio-media` bucket).

## Goals / Non-Goals

**Goals:**
- Deliver a smooth, GSAP-driven horizontal peek-rail Certificates & Credentials slider at `/00-4` with a continuous fluid hairline trackbar and full-resolution Lightbox modal.
- Maintain strict alignment with `design/DESIGN.md` and `src/styles/global.css` (flat monochrome aesthetic, zero `box-shadow`, sharp `rounded-none` frames, Playfair Display + Plus Jakarta Sans + JetBrains Mono, full Light and Dark theme parity).
- Integrate end-to-end with Supabase (`public.certificates` + RLS + seed) and `/admin` (`AboutManager.astro` + `/api/cms/about` + `/api/cms/upload`) with 8 labeled placeholder starter items.
- Re-index Personal Interest to `/00-5` and Closing Editorial CTA to `/00-6` cleanly without breaking existing `ScrollTrigger` pins or parallax calculations.

**Non-Goals:**
- Auto-playing carousel timers (avoids distracting motion and WCAG motion issues).
- Importing external carousel libraries (Swiper, Embla, Splide); GSAP is already bundled and gives exact editorial easing control.
- PDF rendering/parsing for certificates (preview images use standard web image formats JPEG/PNG/WebP/AVIF already accepted by `/api/cms/upload`).

## Decisions

### 1. GSAP-Powered Horizontal Rail + Fluid Continuous Trackbar
- **Decision**: Use a native horizontal scrollable rail (`overflow-x-auto`, hidden scrollbar, `overscroll-x-contain`) enhanced with GSAP (`gsap.to` / `gsap.quickTo` + `ScrollTrigger` entrance reveal) for:
  1. **Viewport entrance**: `ScrollTrigger` (`once: true`) staggered reveal of `/00-4` header elements and visible cards (`y: 18 -> 0`, `opacity: 0 -> 1`, `ease: techAccordionEase` `[0.22, 1, 0.36, 1]`).
  2. **Silky button stepping & trackbar click-to-scrub**: Animate `rail.scrollLeft` via a GSAP proxy tween (`duration: 0.72`, `ease: 'power3.out'`, `overwrite: 'auto'`) so clicking `PREV`/`NEXT`, pressing `ArrowLeft`/`ArrowRight`, or clicking anywhere along the bottom trackbar glides smoothly without native `scroll-behavior: smooth` browser inconsistencies.
  3. **Pointer drag on desktop**: Mouse drag (`pointerdown` / `pointermove` / `pointerup`) with gentle inertia glide via GSAP tween, while preserving native touch swipe on mobile/trackpad and preventing accidental preview-click triggers after drag travel (`> 6px`).
  4. **Fluid bottom trackbar**: Drive the hairline progress bar's `scaleX` (from a minimum visible thumb ratio `1 / count` up to `1`, anchored `transform-origin: left center`) via `gsap.quickTo(fillEl, 'scaleX', { duration: 0.28, ease: 'power3.out' })` updated on every rail `scroll` event. This guarantees 60fps GPU-composited motion that trails and settles smoothly during swipe, drag, wheel, or button jumps.
  5. **Lightbox modal open/close**: Animate backdrop opacity (`0 -> 1`, `0.28s`) and modal frame (`y: 16 -> 0`, `scale: 0.98 -> 1`, `opacity: 0 -> 1`, `0.36s`, `power3.out`) with reverse tween on close before hiding DOM.
- **Alternatives considered**:
  - *Pure `translateX` track with GSAP `Draggable`*: Works on desktop, but hijacks native mobile touch inertia and trackpad horizontal two-finger scrolling. Native `scrollLeft` + GSAP proxy tween + `quickTo` trackbar gives effortless trackpad/touch physics AND silky GSAP-eased stepping/dragging.
  - *CSS-only `scroll-snap`*: Lacks custom easing control for button stepping, desktop drag inertia, and damped fluid trackbar animation.

### 2. Certificate Card Proportions & Uncropped Preview Framing
- **Decision**: Render cards in a horizontal flex rail with responsive peek widths:
  - Mobile (`< 640px`): `w-[84vw] max-w-[360px]` (~1.15 visible)
  - Tablet (`640px - 1023px`): `w-[56vw] max-w-[440px]` (~1.65 visible)
  - Desktop (`>= 1024px`): `w-[42%] max-w-[520px]` (~2.25 visible)
  Each card preview uses `aspect-[4/3]`, `rounded-none`, `1px solid var(--about-divider)`, `bg-[var(--bg-alt)]`, inner padding `p-3 sm:p-4`, and `object-contain` on the `<img>` so real landscape/portrait certificates never lose corner text or seals. Subtle hover scale (`group-hover:scale-[1.015]`, `700ms cubic-bezier(0.22,1,0.36,1)`) operates inside `overflow-hidden`.
- **Alternatives considered**:
  - `object-cover` edge-to-edge: Crops borders, certificate numbers, and issuer logos on standard A4/letter certificates.

### 3. Relational Schema & 8-Item Placeholder Strategy
- **Decision**: Create `supabase/migrations/0003_certificates.sql` defining `public.certificates`:
  - Columns: `id uuid primary key default gen_random_uuid()`, `title_en text not null`, `title_id text not null default ''`, `issuer text not null default ''`, `category text not null default 'Certification'`, `issued_year text not null default ''`, `credential_id text not null default ''`, `credential_url text not null default ''`, `image_url text not null default ''`, `sort_order int not null default 0`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
  - Index `idx_certificates_sort_order (sort_order asc)`, trigger `trg_certificates_updated_at` reusing `public.set_updated_at()`, and RLS matching `activities` (public `SELECT`, split authenticated non-anonymous `INSERT`/`UPDATE`/`DELETE`).
  - Idempotent seed in `0003_certificates.sql` (`insert ... where not exists (select 1 from public.certificates)`) inserting 8 clearly marked `[PLACEHOLDER]` items using `/placeholders/certificate-placeholder.svg`, mirrored in `PLACEHOLDER_ABOUT.certificates` (`src/lib/content/placeholder.ts`) so offline/unconfigured/empty states work identically.
- **Alternatives considered**:
  - Storing certificates as JSONB inside `about_sections`: Breaks parity with `skill_groups` and `activities`, complicates per-item delete/sort/upload workflows in `AboutManager.astro`.

### 4. ScrollTrigger Layout Refresh After Insertion Above Personal Interest
- **Decision**: Inserting `/00-4` above `/00-5` Personal Interest shifts vertical document offsets for Personal Interest's word-illumination and image parallax `ScrollTrigger`s. `initAboutMotion()` will initialize the Certificates slider cleanly and rely on fixed `aspect-[4/3]` media containers (preventing CLS) plus `ScrollTrigger.refresh()` after setup and on image load/resize so downstream triggers stay exact.

## Risks / Trade-offs

- [Supabase migration not yet applied in an active environment] -> Mitigation: `fetchAboutData()` wraps the `certificates` query alongside `skill_groups`/`activities` and falls back to `PLACEHOLDER_ABOUT.certificates` (8 items) whenever the query errors or returns 0 rows, preventing runtime crashes before `supabase db push` / migration execution.
- [Desktop pointer drag accidentally opens Lightbox on mouseup] -> Mitigation: Track pointer travel delta; suppress card preview click handler when horizontal drag distance exceeds `6px`.
- [Lightbox focus escape or background scroll bleed] -> Mitigation: Lock `document.body.style.overflow = 'hidden'` while modal is open, restore on close, trap/manage `Tab` focus inside modal, close on `Escape` or backdrop click, and return focus to the originating button.
- [Reduced-motion users receiving unwanted GSAP tweens] -> Mitigation: Check `prefersReducedMotion()` and subscribe to `getReducedMotionMediaQuery()` inside `initAboutMotion()`; in reduced-motion mode, set `rail.scrollLeft` and trackbar `scaleX` immediately without tweening, disable entrance/hover/modal animations, and show full-contrast static states.

## Migration Plan

1. Apply `supabase/migrations/0003_certificates.sql` to Supabase PostgreSQL (creates `public.certificates`, index, trigger, RLS policies, and seeds 8 placeholder items if table is empty).
2. Deploy updated Astro app (`queries.ts`, `about.ts`, `upload.ts`, `about.astro`, `CertificatesSlider.astro`, `about-motion.ts`, `AboutManager.astro`).
3. Rollback strategy: Reverting app code gracefully ignores `public.certificates`; migration rollback is a simple `drop table if exists public.certificates;` if ever needed.
