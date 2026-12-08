# Spec Delta: blog-page

## Purpose

Defines the Blog page (`/blog`) entry choreography—mounting the shared multilingual `#000000` preloader and upward `#FFFFFF` curtain wipe alongside Homepage-parity Hero text entrance animations (`<CipherText />` and `<StaggeredWords />`) and `prefers-reduced-motion` accessibility—while preserving the existing `/04 BLOG` layout, typography, colors, filter tabs, and search bar.

## ADDED Requirements

### Requirement: Shared Preloader & Curtain Wipe on Blog Load / Reload
The Blog page (`/blog`) SHALL mount and execute the exact shared preloader and upward curtain transition currently active on the Homepage (`/`) and Work (`/work`) pages on initial load, browser reload, and client-side route navigation.

#### Scenario: Multilingual preloader & progress bar on /blog entry
- **WHEN** the user visits or reloads `/blog`
- **THEN** the full-screen `#000000` preloader SHALL run from `0%` to `100%`, cycling the centered uppercase Serif label (`"LOADING"` -> `"MEMUAT"` -> `"로딩 중"`), updating the bottom-right monospace percentage counter (`0%`–`100%`), and filling the bottom `3px` `#FFFFFF` horizontal progress bar (`scaleX: 0 -> 1`).

#### Scenario: Upward #FFFFFF curtain exit into Blog Hero
- **WHEN** preloader progress reaches `100%`
- **THEN** the solid `#FFFFFF` vertical curtain panel SHALL wipe upward across the viewport (`duration: 600ms`, `ease: [0.77, 0, 0.175, 1]`) and immediately trigger the Blog Hero text entrance choreography upon exit.

### Requirement: Blog Hero Text Entrance Choreography (1:1 Parity with Homepage)
The Blog Hero section (`/04 BLOG`) SHALL reuse the exact shared motion primitives from the Homepage Hero (`<CipherText />` and `<StaggeredWords />`) so text animates from randomized characters into final copy immediately after the preloader curtain clears while preserving the existing `/04 BLOG` layout, typography, colors, filter tabs, and search bar.

#### Scenario: Primary 2-line Serif headline random-character cipher decode
- **WHEN** the preloader curtain exits on `/blog` (and on page reload / first-time load)
- **THEN** both lines of the uppercase editorial Serif headline (`DOCUMENTATION` on line 1 and `& NOTES` on line 2, localized in `ID`) SHALL animate using the shared `<CipherText />` progressive left-to-right character scramble (`A-Z`, `0-9` uppercase glyphs resolving into final characters over `800ms`), matching the exact scramble behavior and timing of `AZIS MUHAMAD FADLI` on the Homepage and `SELECTED` / `PROJECTS` on the Work page.

#### Scenario: Right-side description staggered word fade-in
- **WHEN** the primary Serif headline begins decoding
- **THEN** the right-aligned Blog Hero description (`"Field notes, troubleshooting playbooks, and infrastructure experience."`, localized in `ID`) SHALL reveal word-by-word using the shared `<StaggeredWords />` randomized/staggered `opacity: 0 -> 1` transition (`duration: 900ms`), matching the Homepage Hero paragraph choreography.

#### Scenario: Synchronized metadata row & filter controls reveal
- **WHEN** the Blog Hero headline settles
- **THEN** the top micro-index (`/04 BLOG`), bottom monospace metadata row (`03 POSTS`, `EN / ID`, `'25`, and live `hh:mm A (GMT +7)` clock), and the filter/search bar (`ALL`, `CLOUD`, `DEVOPS`, `TROUBLESHOOTING`, `SEARCH ARTICLES`) SHALL fade in smoothly (`opacity: 0 -> 1`, `duration: 500ms`) without layout shift.

### Requirement: Accessibility & Reduced-Motion Compliance
The Blog page (`/blog`) SHALL honor `prefers-reduced-motion: reduce` across the preloader curtain, random-character cipher decode, staggered word fades, and metadata/filter reveal animations.

#### Scenario: Reduced motion bypasses preloader and hero text animations
- **WHEN** `prefers-reduced-motion` is enabled
- **THEN** the system SHALL bypass the preloader curtain animation, random-character cipher scramble, and staggered word fades on `/blog` to render crisp static text (`#FFFFFF` in Dark mode, theme-adapted in Light mode) immediately without layout shift.
