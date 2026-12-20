# Tasks

## 1. Database Schema, Placeholder Assets & Content Data Layer

- [x] 1.1 Create `supabase/migrations/0003_certificates.sql` defining `public.certificates` (`id`, `title_en`, `title_id`, `issuer`, `category`, `issued_year`, `credential_id`, `credential_url`, `image_url`, `sort_order`, `created_at`, `updated_at`), `idx_certificates_sort_order`, `trg_certificates_updated_at`, split RLS policies matching `activities`, and idempotent 8-row `[PLACEHOLDER]` seed data; verify SQL syntax and schema consistency against `0001_initial_schema.sql`.
- [x] 1.2 Create monochrome editorial placeholder SVG at `public/placeholders/certificate-placeholder.svg` (compatible with both Light and Dark themes) and verify the asset renders cleanly with explicit `4:3` proportions.
- [x] 1.3 Add `CertificateItem` interface and `certificates: CertificateItem[]` on `AboutBundle` in `src/lib/content/types.ts`, add 8 labeled `[PLACEHOLDER]` entries in `src/lib/content/placeholder.ts`, and add localized `EN`/`ID` UI copy keys for `/00-4` Certificates & Credentials (heading, domain keywords, prev/next/preview/verify/close labels) in `src/lib/content/i18n.ts`; verify with `npm run check`.
- [x] 1.4 Extend `fetchAboutData` in `src/lib/supabase/queries.ts` to query `certificates` ordered by `sort_order asc`, sanitize `image_url` (`sanitizeMediaUrlOrFallback`) and `credential_url` (`sanitizeExternalUrlOrFallback`), and fall back to the 8 placeholder items when unconfigured, errored, or empty; add/update unit tests in `tests/unit/queries.test.ts` and verify `npm test` passes.

## 2. CMS API Endpoints & Admin UI Integration

- [x] 2.1 Add `'certificates'` to `ALLOWED_FOLDERS` in `src/pages/api/cms/upload.ts` and extend `src/pages/api/cms/about.ts` (`GET` returns `certificates`, `PUT` supports `action: 'upsert_certificate'` with `title_en`, `isSafeMediaUrl`, and `isSafeExternalUrl` validation, `DELETE` supports `entity: 'certificate'`); verify typecheck passes via `npm run check`.
- [x] 2.2 Update `src/pages/admin/index.astro` and `src/components/admin/AboutManager.astro` to pass and manage `certificates` (list with edit/delete actions, upsert form with bilingual titles, issuer, category, issued year, optional credential ID/URL, sort order, image upload via `/api/cms/upload` with `folder=certificates`, loading/error/empty states, and `Escape`-closable delete confirmation modal); verify with `npm run check`.

## 3. Public `/about` Section `/00-4` Slider, Lightbox & Re-indexing

- [x] 3.1 Build `src/components/portfolio/CertificatesSlider.astro` implementing Pola 2 (Horizontal Peek Rail) aligned with `design/DESIGN.md` and `src/styles/global.css`: `/00-4` micro-index, serif heading, domain keywords, zero-padded counter (`01 / 08`), `44px x 44px` Prev/Next buttons, sharp `rounded-none` `aspect-[4/3]` padded editorial mat preview cards (`object-contain`), conditional `VERIFY` link (omitted when `credential_url` is empty), fluid hairline bottom track bar, and accessible full-resolution Lightbox modal (`z-[9998]`/`z-[9999]`).
- [x] 3.2 Integrate `CertificatesSlider` into `src/pages/about.astro` as Section `/00-4` between `/00-3` Activities & Milestones and Personal Interest, update Personal Interest micro-index from `/00-4` to `/00-5`, and update Closing Editorial CTA micro-index from `/00-5` to `/00-6`; add any needed semantic CSS custom properties and scrollbar-hide / trackbar / modal styles in `src/styles/global.css` for both Light and Dark themes, verifying with `npm run check`.

## 4. GSAP Slider Choreography, Fluid Trackbar & Reduced-Motion Support

- [ ] 4.1 Implement pure helper functions (`computeCertificateTrackProgress`, `computeCertificateActiveIndex`, `computeCertificateStepTarget`) and wire GSAP slider orchestration inside `src/lib/motion/about-motion.ts`: `ScrollTrigger` (`once: true`) entrance reveal, GSAP proxy tween (`power3.out`) for Prev/Next/Arrow/trackbar-click smooth scrolling, desktop pointer drag with inertia and `> 6px` click-suppression threshold, `gsap.quickTo` continuous `scaleX` fluid bottom trackbar updates, Lightbox open/close GSAP animations with focus management and `Escape`/backdrop close, `ScrollTrigger.refresh()` for downstream `/00-5` triggers, and full `prefers-reduced-motion: reduce` bypass + runtime listener.
- [ ] 4.2 Add unit tests for the pure certificate slider/trackbar math helpers in `tests/unit/motion-utils.test.ts` and verify `npm test` passes.

## 5. End-to-End Verification & Quality Audit

- [ ] 5.1 Run full static and build checks (`npm run check`, `npm test`, `npm run build`) and verify zero TypeScript, Astro, test, or build errors.
- [ ] 5.2 Verify `/about` and `/admin` behavior across desktop (`1440px`) and mobile (`375px`), Light and Dark themes, `EN` and `ID` locales, keyboard navigation (`Tab`, `ArrowLeft`/`ArrowRight`, `Escape`), reduced motion, and run the post-implementation `antislop` (AFTER mode) audit before delivery.

## Workflow follow-up

- Apply `supabase/migrations/0003_certificates.sql` to the target Supabase project when deploying.
- Run `/openspec-archive-change` once implementation and review checks are complete.
