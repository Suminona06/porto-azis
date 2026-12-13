# ui-motion-and-mobile-work Specification

## Purpose

Defines 1:1 visual, motion, and responsive layout parity for the global top header hover choreography (random-character cipher scramble and expanding `1px` bottom underline), smooth GPU-composited GSAP open/close choreography for the mobile (`< 768px`) navigation drawer, the Homepage `"GET IN TOUCH →"` pill button bottom-to-top fill inversion animation, the 3-tier vertical mobile (`< 768px`) Homepage Selected Work card layout with panoramic banner placeholder and optional empty-state collapse, and `prefers-reduced-motion` accessibility behavior.

## Requirements

### Requirement: Global Header Hover Random-Character Scramble and Bottom Underline (1:1 Parity)

Every interactive brand and navigation item in the top header—from the left brand name (`AZIS` / full name) through `HOME`, `ABOUT`, `WORK`, and `BLOG`—SHALL share the exact hover micro-interaction observed in the reference video, explicitly excluding the language translate toggle (`EN / ID`) and theme switch.

#### Scenario: Random-character cipher scramble and bottom 1px white underline on hover

- **WHEN** the user hovers over (or focuses via keyboard) the left brand name or any navigation link (`HOME`, `ABOUT`, `WORK`, `BLOG`)
- **THEN** two synchronized effects SHALL trigger immediately:
  1. **Symbolic & Alphanumeric Character Scramble:** The label characters SHALL scramble rapidly through ASCII symbolic and alphanumeric glyphs (`!#$%&*+,-./:;<=>?@[]^_{|}~0-9A-Z`) and resolve progressively left-to-right back into the original uppercase text over `350ms` without causing horizontal layout shift, while text color transitions from `#A3A3A3` to crisp `#FFFFFF` in dark mode (and equivalent muted-to-primary ink in light mode).
  2. **Bottom Hairline Underline Expansion:** A `1px` solid `#FFFFFF` bottom border bar (`absolute bottom-0 left-0 right-0 h-[1px] bg-white` in dark mode, matching primary ink in light mode) SHALL expand smoothly from left to right (`origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`) directly beneath the text.

#### Scenario: Pointer leave restores non-active links and preserves active route underline

- **WHEN** the pointer leaves a non-active header link (or keyboard focus blurs from it)
- **THEN** any active cipher scramble SHALL cancel cleanly restoring the exact original label, and the bottom `1px` underline SHALL retract smoothly (`scale-x-100 -> scale-x-0`), whereas the currently active route link (`pathname === href`, or nested route matching that section) SHALL retain its persistent `1px solid #FFFFFF` bottom underline at rest.

#### Scenario: Language translate toggle and theme switch are excluded

- **WHEN** the user hovers over, focuses, or clicks the `EN / ID` translate switcher or the theme toggle in the header
- **THEN** neither control SHALL trigger the cipher character scramble or the expanding `1px` bottom underline effect.

### Requirement: Homepage "GET IN TOUCH →" Pill Button Bottom-to-Top Color Fill (1:1 Parity)

The `"GET IN TOUCH →"` CTA button inside the Homepage `"LET'S HAVE A CHAT"` section SHALL replicate the exact bottom-to-top liquid/curtain color inversion observed in the reference video while keeping its external destination behavior intact.

#### Scenario: Idle pill outline and rising #FFFFFF fill layer on hover

- **WHEN** the `"GET IN TOUCH →"` button is at rest
- **THEN** it SHALL render as a pill-shaped outline button (`group relative inline-flex items-center gap-3 px-7 py-3.5 rounded-full border border-white/75 bg-[#000000] overflow-hidden cursor-pointer select-none` in dark mode, with corresponding monochrome tokens in light mode) containing uppercase monospace text `GET IN TOUCH` and a right arrow (`→`) in `#FFFFFF`.

#### Scenario: Hover or focus sweeps fill upward with live mix-blend-difference inversion

- **WHEN** the user hovers over or focuses on the `"GET IN TOUCH →"` button
- **THEN** a solid `#FFFFFF` fill layer (`aria-hidden="true"`, `absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]`) SHALL sweep smoothly upward from the bottom edge (`100%`) to the top edge (`0%`)
- **THEN** the foreground text and arrow layer (`relative z-10 flex items-center gap-3 text-white mix-blend-difference`) SHALL invert dynamically in real time as the rising `#FFFFFF` fill passes behind each character—transitioning cleanly from `#FFFFFF` on `#000000` to `#000000` on `#FFFFFF`—while the `→` arrow shifts slightly rightward (`group-hover:translate-x-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]`).

#### Scenario: Pointer leave sweeps fill smoothly back downward

- **WHEN** the pointer leaves the `"GET IN TOUCH →"` button (and it is not keyboard-focused)
- **THEN** the `#FFFFFF` fill layer SHALL sweep smoothly back downward (`translate-y-0 -> translate-y-full`) to restore the `#000000` interior and original arrow resting offset.

### Requirement: Mobile Selected Work Cards with Panoramic Placeholder and Future Image Fallback (1:1 Parity)

The Homepage `Selected Work` section on mobile viewports (`< 768px`) SHALL match the exact 3-tier vertical card layout in the mobile reference screenshot rather than truncating titles or hiding media slots, while preserving the existing desktop (`>= 768px`) Selected Work row presentation.

#### Scenario: 3-tier vertical mobile card anatomy with image or default monochrome placeholder

- **WHEN** the Homepage Selected Work section renders on a mobile viewport (`< 768px`)
- **THEN** each project card (`bg-[#0A0A0A] border-b border-[#1F1F1F] px-5 py-6 flex flex-col` in dark mode, with semantic surface/divider tokens in light mode) SHALL structure its content in three vertical tiers:
  1. **Tier 1 — Top Monospace Metadata Row (`flex items-center justify-between gap-4`):** Zero-padded index (`01`, `02`, `font-mono text-xs tracking-[0.06em] text-[#8A8A8A] shrink-0`) on the left, paired with uppercase comma-separated tech stack tags (`font-mono text-[11px] tracking-[0.06em] text-[#A3A3A3] uppercase text-right`) on the right.
  2. **Tier 2 — Full Multi-Line ALL-CAPS Title (`mt-3`):** Bold geometric Sans-Serif uppercase project title (`font-sans font-bold uppercase text-2xl sm:text-3xl leading-[1.1] tracking-[-0.01em] text-white`) allowed to wrap naturally onto 1–2 lines with no `truncate` or `...` ellipsis truncation.
  3. **Tier 3 — Full-Width Panoramic Banner Slot (`mt-4 w-full aspect-[16/5] overflow-hidden rounded-none bg-[#141414] border border-[#222222]`):**
     - When `project.image` (stored as `project.banner_url`) is present and non-empty, render `<img src={project.image} alt={project.title} className="w-full h-full object-cover object-center" />`.
     - When `project.image` is empty and `hideEmptyMobilePlaceholder` is `false` (the current default), render a structured dark monochrome placeholder banner on `#141414` (matching the desktop monochrome placeholder language with subtle grid/crosshair or monospace `[PREVIEW PLACEHOLDER]` surface) so every mobile card preserves exact reference proportions.

#### Scenario: Future empty-placeholder collapse on mobile when hideEmptyMobilePlaceholder is enabled

- **WHEN** `hideEmptyMobilePlaceholder` is set to `true` and a project lacks a non-empty `project.image` (`project.banner_url`)
- **THEN** Tier 3 SHALL collapse automatically on mobile (`< 768px`), preserving a clean two-tier text-only card (Tier 1 metadata row and Tier 2 full wrapping title) without rendering an empty banner box.

#### Scenario: Desktop Selected Work presentation remains intact

- **WHEN** the Homepage Selected Work section renders on desktop viewports (`>= 768px`)
- **THEN** it SHALL preserve the horizontal numbered row layout, hover curtain reveal, and desktop preview thumbnail slot (also falling back to the structured monochrome placeholder surface when `project.banner_url` is absent).

### Requirement: Mobile Navigation Drawer Smooth GSAP Open and Close Choreography

The mobile (`< 768px`) navigation drawer (`#mobile-nav-drawer`) SHALL open and close with a smooth, editorial monochrome GSAP animation that remains lightweight and 60fps-capable across mobile devices and major mobile browsers (iOS Safari, Android Chrome, Samsung Internet, Firefox Mobile) while preserving full dialog accessibility.

#### Scenario: Smooth GPU-composited GSAP open choreography aligned with monochrome editorial theme

- **WHEN** the user activates the mobile menu trigger button (`#mobile-menu-open-btn`) on a mobile viewport (`< 768px`) with reduced motion disabled
- **THEN** `#mobile-nav-drawer` SHALL reveal smoothly via a GSAP timeline using only GPU-composited `transform` and `opacity` properties (`force3D: true`):
  1. The full-viewport drawer container glides downward into view (`yPercent: -100 -> 0`, `opacity: 0.96 -> 1`, `~0.48s` with `techAccordionEase` / `cubic-bezier(0.22, 1, 0.36, 1)`).
  2. The top drawer header bar (`NAVIGATION` label and square `X` close button) settles softly into place (`y: -8 -> 0`, `opacity: 0 -> 1`, with subtle close icon rotation settle `rotate: -45 -> 0`).
  3. The `/01` through `/04` navigation rows (`HOME`, `ABOUT`, `WORK`, `BLOG`) enter with a tight editorial stagger (`~0.045s` stagger, `y: 22 -> 0`, `opacity: 0 -> 1`, `~0.38s`) paired with left-to-right `1px` hairline divider reveals (`scaleX: 0 -> 1`, `transformOrigin: "left center"`).
  4. The drawer footer controls (`EN / ID` and theme toggle) settle gently (`y: 12 -> 0`, `opacity: 0 -> 1`) to complete the opening choreography.
- **THEN** the trigger button SHALL update `aria-expanded="true"`, body scrolling SHALL be locked cleanly while open, and keyboard focus SHALL move to `#mobile-menu-close-btn`.

#### Scenario: Crisp reverse GSAP close choreography on close button, Escape, or navigation

- **WHEN** the user closes the open mobile drawer via `#mobile-menu-close-btn` or the `Escape` key with reduced motion disabled
- **THEN** a faster asymmetric GSAP closing timeline (`~0.32s–0.34s` total) SHALL fade and subtly lift the drawer contents (`opacity: 0`, `y: -12`) while gliding the drawer container cleanly upward (`yPercent: 0 -> -100`, `editorialEase` / `cubic-bezier(0.77, 0, 0.175, 1)`)
- **THEN** upon timeline completion (`onComplete`), `#mobile-nav-drawer` SHALL receive `hidden`, `aria-expanded` SHALL reset to `"false"`, body scroll lock SHALL be released, temporary `will-change` and inline transform/opacity overrides SHALL be cleared, and focus SHALL return to `#mobile-menu-open-btn` when `restoreFocus` is requested.
- **WHEN** the user taps a mobile navigation link, resizes the viewport to desktop (`>= 768px`), or triggers `pagehide` while the drawer is open or closing
- **THEN** any active GSAP timeline SHALL be cleaned up without leaking `document.body.style.overflow = "hidden"` or leaving dialog state wedged.

#### Scenario: Rapid tap interruption safety and cross-browser mobile performance

- **WHEN** the user taps open and close rapidly mid-animation (interrupting an in-flight open or close timeline)
- **THEN** the controller SHALL immediately kill the in-flight GSAP timeline and transition cleanly into the newly requested state without leaving the drawer stuck `hidden`, stuck visible, or stuck with invisible (`opacity: 0`) items.
- **THEN** the mobile drawer animation SHALL NOT animate layout-triggering or heavy mobile-repaint properties (`height`, `top`, `left`, `clip-path`, `backdrop-filter`, or `filter`) on the full-screen overlay, and SHALL apply `will-change` only while animating and clear it immediately after completion.

### Requirement: Accessibility and Reduced-Motion Compliance

All new header hover effects, mobile navigation drawer open/close transitions, Homepage CTA fill transitions, and mobile Selected Work layouts SHALL remain keyboard-accessible, screen-reader-safe, and fully compliant with `prefers-reduced-motion: reduce`.

#### Scenario: Reduced motion disables scramble, drawer GSAP choreography, rising curtain wipe, and arrow translation

- **WHEN** the user has `prefers-reduced-motion: reduce` enabled
- **THEN** header navigation links SHALL NOT run character scramble intervals and SHALL apply hover/active ink and underline states without animated transforms
- **THEN** `#mobile-nav-drawer` SHALL bypass GSAP open/close timelines and toggle `hidden`, `aria-expanded`, body scroll lock, focus trap, `Escape` handling, and focus restoration instantaneously
- **THEN** the Homepage `"GET IN TOUCH →"` pill button SHALL disable the bottom-to-top translate wipe and arrow translation, using an instant `#FFFFFF` background and `#000000` foreground hover/focus color inversion instead
- **THEN** all card dimensions, wrapping titles, and panoramic banner proportions SHALL remain intact with zero layout shift.

#### Scenario: Screen readers read stable link text during cipher scramble

- **WHEN** assistive technology inspects or focuses a header `<NavScrambleLink />` item while a cipher scramble is running
- **THEN** the accessible name of the link SHALL remain the exact original label (e.g., `AZIS`, `HOME`, `ABOUT`, `WORK`, `BLOG`) rather than transient scrambled glyph strings.
