# Proposal

## Why

The `/about` page currently transitions directly from visual-heavy `/00-3` Activities & Milestones cards into `/00-4` Personal Interest without showcasing formal technical certifications and verifiable credentials. Adding a dedicated `/00-4` Certificates & Credentials section completes the professional credibility narrative (Identity -> Journey -> Tech Stack -> Activities -> Certificates & Credentials) before shifting to Personal Interest (`/00-5`) and Closing Editorial CTA (`/00-6`), while breaking vertical scroll monotony with a smooth GSAP-driven horizontal peek-rail showcase.

## What Changes

- Insert a new `/00-4` **Certificates & Credentials** section on `/about` styled strictly to `design/DESIGN.md` and `src/styles/global.css` Light/Dark tokens (flat, zero `box-shadow`, sharp `rounded-none` frames, hairline dividers, Playfair Display + Plus Jakarta Sans + JetBrains Mono typography).
- Build a **Horizontal Peek Rail Slider** (`~2.2-2.5` cards visible on desktop, `~1.15` cards on mobile with natural swipe/drag and prev/next controls) powered by **GSAP** for smooth stepping, drag/scroll interpolation, fluid bottom trackbar progress synchronization, hover polish, and a Lightbox modal for full-resolution certificate previews.
- Re-index downstream About sections so **Personal Interest** becomes `/00-5` and **Closing Editorial CTA** becomes `/00-6`.
- Add full **Supabase & Admin CMS** integration via a new `public.certificates` table (with RLS policies, sort-order index, and `updated_at` trigger), `/api/cms/about` CRUD actions (`upsert_certificate`, `certificate` delete), `certificates` folder support in `/api/cms/upload`, and certificate management UI inside `AboutManager.astro`.
- Seed and provide **8 clearly labeled placeholder certificates** (using a dedicated monochrome SVG placeholder `/placeholders/certificate-placeholder.svg`) so the slider renders and operates end-to-end immediately until real credentials are populated via `/admin`.

## Capabilities

### New Capabilities

<!-- None: all behavioral changes extend existing durable capabilities cleanly. -->

### Modified Capabilities

- `about-page`: Add `/00-4` Certificates & Credentials horizontal peek-rail slider, GSAP motion and continuous fluid trackbar, certificate image preview with Lightbox modal, bilingual `EN`/`ID` support, Light/Dark theme parity, and reduced-motion accessibility; re-index Personal Interest to `/00-5` and Closing Editorial CTA to `/00-6`.
- `supabase-cms-backend`: Add `public.certificates` table, RLS policies, `certificates` storage upload folder, `fetchAboutData` certificates query, and 8 labeled placeholder starter records.
- `admin-cms-ui`: Extend `/admin` About management panel and `/api/cms/about` endpoints with full CRUD, image upload, URL validation, and delete confirmation for certificates.

## Impact

- **Database / Supabase**: New SQL migration (`supabase/migrations/0003_certificates.sql`) creating `public.certificates`, indexes, trigger, RLS policies, and idempotent 8-row placeholder seed.
- **Data & API Layer**: `src/lib/content/types.ts`, `src/lib/content/placeholder.ts`, `src/lib/content/i18n.ts`, `src/lib/supabase/queries.ts`, `src/pages/api/cms/about.ts`, `src/pages/api/cms/upload.ts`.
- **Public UI & Motion**: `src/pages/about.astro`, new `src/components/portfolio/CertificatesSlider.astro`, `src/lib/motion/about-motion.ts` (GSAP slider, continuous trackbar, entrance & lightbox choreography), `src/styles/global.css`, `public/placeholders/certificate-placeholder.svg`.
- **Admin UI**: `src/components/admin/AboutManager.astro`, `src/pages/admin/index.astro` (passing `certificates` into `AboutManager`).
- **Tests**: Unit tests for `fetchAboutData` placeholder/live certificate normalization and GSAP slider/trackbar math helpers in `tests/unit/`.
