# Spec Delta

## ADDED Requirements

### Requirement: Certificates & Credentials Section Header (/00-4)
The About page SHALL render a dedicated `/00-4` Certificates & Credentials section between `/00-3` Activities & Milestones and `/00-5` Personal Interest, styled consistently with the high-contrast monochrome editorial design system across both Light and Dark themes.

#### Scenario: Micro-index, serif display heading, domain metadata, and slider header controls
- **WHEN** the Certificates & Credentials section renders on `/about`
- **THEN** it SHALL display:
  1. Top monospace micro-index `/00-4` aligned flush-left in muted ink.
  2. Uppercase editorial Serif heading `CERTIFICATES & CREDENTIALS` (localized `SERTIFIKAT & KREDENSIAL` in `ID`).
  3. A sub-header metadata row displaying localized domain keywords on the left and slider navigation controls on the right: a zero-padded active counter (`01 / 08`) plus previous and next icon buttons with at least `44px x 44px` tap targets, `1px` crisp borders, `rounded-none` or full-pill consistency with the design system, and high-contrast hover inversion.

### Requirement: Horizontal Peek-Rail Certificate Slider & Fluid Track Bar
The Certificates & Credentials section SHALL present certificate cards inside a horizontal peek-rail slider paired with a continuous hairline progress track bar beneath the rail, with smooth motion and zero horizontal page overflow.

#### Scenario: Multi-card peek layout across desktop, tablet, and mobile viewports
- **WHEN** a visitor views the Certificates & Credentials slider
- **THEN** desktop viewports (`>= 1024px`) SHALL display roughly `2.2` to `2.5` cards across the container width so the next certificate peeks visibly on the right edge, tablet viewports (`640px` to `1023px`) SHALL display roughly `1.5` to `1.8` cards, and mobile viewports (`< 640px`) SHALL display roughly `1.1` to `1.2` cards with natural touch swipe and zero document-level horizontal overflow.

#### Scenario: Smooth stepping, pointer drag, and fluid continuous bottom track bar
- **WHEN** the visitor clicks Previous/Next buttons, drags/swipes the rail horizontally, scrolls horizontally, or clicks a point along the bottom track bar
- **THEN** the slider SHALL glide smoothly to the target position without abrupt jumps, the zero-padded counter (`01 / 08`) SHALL update accurately to reflect the leading visible certificate, and the bottom hairline track bar SHALL interpolate continuously and fluidly in sync with horizontal rail progress rather than snapping in coarse discrete steps.

#### Scenario: Edge boundary states for Previous and Next controls
- **WHEN** the slider is at the beginning or end of the horizontal rail
- **THEN** the corresponding boundary button (`Previous` at start, `Next` at end) SHALL expose an accessible disabled state (`disabled`, `cursor: not-allowed`, reduced opacity) while remaining keyboard-safe.

### Requirement: Certificate Preview Card & Full-Resolution Lightbox Modal
Each slide card SHALL present an uncropped sharp-framed certificate preview alongside structured metadata and open a full-resolution Lightbox modal on preview interaction.

#### Scenario: Sharp editorial certificate preview card with conditional verify link
- **WHEN** a certificate card renders in the horizontal rail
- **THEN** it SHALL display:
  1. A sharp rectangular (`rounded-none`), `aspect-[4/3]` preview frame with a `1px` hairline border, zero `box-shadow`, and padded editorial mat (`object-contain`) so edge text, seals, and signatures on real certificates are never cropped; when no custom image URL is set, it SHALL render `/placeholders/certificate-placeholder.svg`.
  2. Monospace metadata row showing zero-padded index (`/01`), category, and issued year.
  3. Certificate title in geometric sans-serif (resolved via active locale `EN`/`ID` with automatic fallback), issuer name, and optional credential ID when populated.
  4. A `PREVIEW` button to open the full-resolution preview modal, and a `VERIFY` external link (`target="_blank"`, `rel="noopener noreferrer"`) rendered ONLY when a valid `credential_url` is present (never rendering a dead link when empty).

#### Scenario: Opening, navigating, and closing the certificate Lightbox modal
- **WHEN** a visitor clicks a certificate preview image or its `PREVIEW` button
- **THEN** a high-contrast Lightbox modal SHALL open smoothly above page chrome displaying the full-resolution certificate image, localized title, issuer, issued year, optional credential ID, optional external verify link, previous/next certificate controls inside the modal, and a clear close button.
- **WHEN** the visitor presses `Escape`, clicks the backdrop, or clicks the close button
- **THEN** the Lightbox modal SHALL close smoothly and restore keyboard focus to the triggering element.

### Requirement: Certificates Slider Responsive, Keyboard & Reduced-Motion Accessibility
The Certificates & Credentials slider and Lightbox modal SHALL be fully operable by keyboard and honor `prefers-reduced-motion: reduce`.

#### Scenario: Keyboard operation across slider and Lightbox
- **WHEN** a keyboard user navigates to the Certificates & Credentials section
- **THEN** all interactive controls (Previous/Next buttons, card preview buttons, verify links, trackbar scrub control, and modal controls) SHALL be reachable via `Tab` with visible focus indicators, `ArrowLeft` and `ArrowRight` SHALL step the slider when focused within the rail/controls or open Lightbox, and `Escape` SHALL close an open Lightbox.

#### Scenario: Reduced motion bypasses smooth interpolation and hover scaling
- **WHEN** `prefers-reduced-motion: reduce` is enabled
- **THEN** section entrance animations, slider transitions, trackbar interpolation smoothing, hover image zoom, and Lightbox open/close scale transitions SHALL render immediately in crisp static states without animated motion.

### Requirement: Bilingual CMS Continuity & Downstream About Sections (With Certificates)
The system SHALL continue sourcing localized About content (`EN` / `ID` with automatic fallback) from the CMS data layer (`about_sections`, `skill_groups`, `activities`, `certificates`, and `site_profile`), render Light and Dark themes legibly across all refactored sections, and replace the reused Homepage `ContactBanner` with the dedicated `/00-6` Closing Editorial CTA section below `/00-5`.

#### Scenario: Switching locale updates all About sections including Certificates & Credentials and /00-6 Closing CTA
- **WHEN** a visitor toggles between `EN` and `ID` on `/about`
- **THEN** the top metadata micro-labels, 2-line Hero display lockup, `A JOURNEY OF PROGRESSION` heading, 3-paragraph narrative, Tech Stack philosophy intro (`philosophy_en`/`philosophy_id`) and `skill_groups` categories, Activities & Milestones heading/metadata/cards (`activities`), Certificates & Credentials `/00-4` heading/metadata/cards/controls (`certificates`), Personal Interest `/00-5` 2-line heading and 2-paragraph narrative (`interest_en`/`interest_id`), and `/00-6` Closing Editorial CTA (3-line display statement and `CONTACT ME →` action) SHALL render in the active language with automatic fallback if a translation is empty

### Requirement: Dedicated `/00-6` Closing Editorial CTA Replaces Homepage `ContactBanner`
The About page SHALL remove the reused Homepage `"Let's have a chat"` CTA component below Section `/00-5` and render the dedicated Section `/00-6` Closing Editorial CTA instead.

#### Scenario: Dedicated `/00-6` section replaces Homepage `ContactBanner`
- **WHEN** the About page renders below the `/00-5` Personal Interest section
- **THEN** it SHALL completely remove the Homepage `"Let's have a chat"` CTA section and render the dedicated About Page `/00-6` closing section instead.

## RENAMED Requirements

- FROM: ``### Requirement: Right Column `/00-5` Micro-Index, 3-Line ALL-CAPS Sans Statement & `CONTACT ME →` Link``
- TO: ``### Requirement: Right Column `/00-6` Micro-Index, 3-Line ALL-CAPS Sans Statement & `CONTACT ME →` Link``

## MODIFIED Requirements

### Requirement: 2-Column Asymmetric Split Layout & Micro-Indexed Header (1:1 Parity)
The Personal Interest section SHALL render below the `/00-4` Certificates & Credentials section using the exact 2-column editorial split from the reference video, indexed as `/00-5`.

#### Scenario: Section spacing, surface, and 12-column desktop grid
- **WHEN** the user scrolls past the `/00-4` Certificates & Credentials section into the Personal Interest section
- **THEN** the section SHALL render on the primary surface (`--bg-primary`) with generous vertical padding (`py-24 sm:py-32 lg:py-40`) and a 12-column desktop grid (`grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-x-12 items-start`).

#### Scenario: Left column micro-index & 2-line serif heading (`lg:col-span-4` or `lg:col-span-5`)
- **WHEN** the left column renders
- **THEN** it SHALL contain ONLY:
  1. Top monospace micro-index `/00-5` (`font-mono text-[11px] tracking-[0.08em]` in `--about-meta-ink`, `mb-3 block`).
  2. Two-line uppercase editorial Serif heading `PERSONAL` (line 1) and `INTEREST` (line 2) (`font-serif uppercase text-3xl sm:text-4xl lg:text-[42px] leading-[1.08] tracking-[-0.01em]`).
- **THEN** the left column SHALL align cleanly to the top baseline (`self-start`, non-sticky) with NO body paragraphs beneath it on desktop.

### Requirement: Responsive Mobile Layout & Reduced-Motion Accessibility
The Personal Interest section SHALL stack cleanly in reading order on narrow viewports and bypass motion/hover effects when reduced motion is preferred.

#### Scenario: Mobile (`< 1024px`) vertical stacking order
- **WHEN** the Personal Interest section renders on mobile (`< 1024px`)
- **THEN** it SHALL stack elements in a single clean vertical column in exact reading order: (1) `/00-5` + `PERSONAL INTEREST`, (2) Paragraph 1, (3) Full-width `aspect-[16/10]` `rounded-none` photo, and (4) Paragraph 2, maintaining identical font ratios and scroll-scrubbed illumination.

#### Scenario: Reduced Motion (`prefers-reduced-motion`)
- **WHEN** `prefers-reduced-motion` is enabled
- **THEN** the Personal Interest section SHALL bypass scroll-scrubbed opacity transitions and image hover scaling to render crisp static primary body text immediately.

### Requirement: Top Hairline Divider & 2-Column Asymmetric Split Grid (1:1 Reference Parity)
The `/00-6` section SHALL render with a top hairline divider and the exact 12-column asymmetric split proportions from the reference (`lg:col-span-6 xl:col-span-7` left watermark canvas, `lg:col-span-6 xl:col-span-5` right CTA column).

#### Scenario: Top border rule & section spacing
- **WHEN** the user scrolls past the second paragraph of Personal Interest
- **THEN** the `/00-6` section SHALL begin with a full-width subtle hairline top divider (`border-t` using `--border-light`) on `--bg-primary` with generous vertical padding (`py-24 sm:py-32 lg:py-40`).

#### Scenario: Asymmetric 12-column split (`lg:col-span-6 xl:col-span-7` / `lg:col-span-6 xl:col-span-5`)
- **WHEN** rendered on desktop (`>= 1024px`)
- **THEN** the section SHALL allocate `lg:col-span-6 xl:col-span-7` to the left negative-space watermark canvas and `lg:col-span-6 xl:col-span-5` to the right CTA column so the `/00-6` block sits cleanly in the right-hand ~42% editorial column matching the reference screenshot.

### Requirement: Right Column `/00-6` Micro-Index, 3-Line ALL-CAPS Sans Statement & `CONTACT ME →` Link
The right column (`lg:col-span-6 xl:col-span-5`) SHALL display the `/00-6` micro-index, the 3-line ALL-CAPS geometric Sans-Serif closing statement, and the bold minimalist `CONTACT ME →` anchor with smooth left-to-right origin-swap underline and arrow hover micro-interactions.

#### Scenario: Micro-index & 3-line uppercase Sans-Serif display copy
- **WHEN** the right column renders
- **THEN** it SHALL display:
  1. Monospace micro-index `/00-6` (`font-mono text-[11px] tracking-[0.08em]` in `--about-meta-ink`, `mb-3.5 block`).
  2. A crisp 3-line **ALL-CAPS geometric Sans-Serif** closing statement (`font-sans font-medium uppercase text-xl sm:text-2xl lg:text-[22px] xl:text-[24px] leading-[1.24] tracking-[-0.01em]`) fitting cleanly on 3 lines on desktop and matching the visual scale of the reference:
     - Line 1: `FROM RELIABLE INFRASTRUCTURE TO`
     - Line 2: `SCALABLE WEB SYSTEMS,`
     - Line 3: `LET'S BUILD TOGETHER.`

#### Scenario: Bold `CONTACT ME →` link & smooth left-to-right open/close underline animation
- **WHEN** the CTA link renders beneath the 3-line headline (`mt-7 lg:mt-8`)
- **THEN** it SHALL render as a bold inline anchor (`closing-cta-link inline-flex items-center font-mono text-xs font-semibold tracking-[0.08em] uppercase`) linking to the contact action (`mailto:` or `/contact` matching existing site contact behavior via `profile.contact_url`), containing `CONTACT ME` and a crisp elongated horizontal right arrow SVG (`→`, `24px` width, `1.85px` stroke).
- **THEN** at rest, the link SHALL have **no visible underline** (`transform-origin: right center; transform: scaleX(0)`).
- **WHEN** the user hovers over or focuses `CONTACT ME →`
- **THEN** a `1.5px` solid primary-ink bottom underline (`transform-origin: left center; transform: scaleX(1); transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1)`) SHALL smoothly sweep from left to right across the full width of the text and arrow, while the `→` arrow simultaneously glides rightward (`translateX(8px)`, `650ms`, `cubic-bezier(0.22, 1, 0.36, 1)`).
- **WHEN** the pointer leaves the link
- **THEN** the underline SHALL swap origin to `right center` and sweep smoothly out from left to right (`scaleX(1) -> scaleX(0)` over `650ms`, so the left end disappears first) while the arrow glides smoothly back to `translateX(0)`.

### Requirement: Accessibility & Reduced-Motion Compliance
Section `/00-6` SHALL honor `prefers-reduced-motion: reduce` by disabling sliding arrow translation while maintaining high-contrast hover feedback.

#### Scenario: Reduced motion disables arrow translation while preserving `#FFFFFF` hover visibility
- **WHEN** `prefers-reduced-motion` is enabled
- **THEN** the `CONTACT ME →` link SHALL disable the sliding arrow translation (`group-hover:translate-x-0`) while maintaining high-contrast primary-ink (`#FFFFFF` in Dark mode, `#000000` in Light mode) hover visibility.

## REMOVED Requirements

### Requirement: Bilingual CMS Continuity & Downstream About Sections
**Reason**: Superseded by `Bilingual CMS Continuity & Downstream About Sections (With Certificates)` to include `certificates` and re-indexed `/00-5` Personal Interest and `/00-6` Closing Editorial CTA.
**Migration**: Use `Bilingual CMS Continuity & Downstream About Sections (With Certificates)`.

### Requirement: Remove Homepage "Let's Have a Chat" Component from About Page
**Reason**: Superseded by `Dedicated /00-6 Closing Editorial CTA Replaces Homepage ContactBanner` after shifting Personal Interest to `/00-5` and Closing Editorial CTA to `/00-6`.
**Migration**: Use `Dedicated /00-6 Closing Editorial CTA Replaces Homepage ContactBanner`.
