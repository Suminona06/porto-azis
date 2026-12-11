# blog-reading Specification

## Purpose

Defines the cozy, documentation-friendly Blog index and article reader designed in alignment with DESIGN.md and editorial Read ergonomics for Azis Muhamad Fadli's technical guides and experience sharing.

## Requirements

### Requirement: Editorial Blog Index with Category Filtering and Search
The system SHALL render `/blog` on the site-wide `max-w-7xl` editorial grid (`flushTop`) matching the horizontal alignment, typography grammar, and section cadence of the Homepage, `/work`, and `/about`. The page SHALL present:
1. An editorial Hero header displaying the `/04 BLOG` micro-index, a two-line uppercase `Playfair Display` `font-normal` display headline, and a monospaced metadata baseline row showing the localized article count, active language coverage, year span, and live Asia/Jakarta (`GMT+7`) clock alongside a concise subtitle.
2. A secondary-surface filter and search bar containing category filter buttons (horizontally scrollable on narrow mobile viewports so articles remain reachable near the fold), a labeled keyword search input with an explicit `>= 44x44px` clear action when non-empty, and a localized `aria-live="polite"` result counter.
3. Published articles ordered newest-first in a 12-column editorial catalog row layout displaying a zero-padded monospaced index (`01`, `02`, ...), balanced `Playfair Display` `font-normal` title (`text-wrap: balance`), excerpt (`text-wrap: pretty`), non-colliding monospaced metadata (category, language tag `ID`/`EN`, localized publication date, reading time), and a subtle directional read cue (`→`) with clear Light and Dark hover contrast.
4. A flush-left editorial closing CTA band above the global footer linking directly to the configured contact URL.

#### Scenario: Blog index aligns visually with Homepage and sibling pages
- **WHEN** a visitor opens `/blog` on desktop (`1440px`) or mobile (`375px`) in Light or Dark mode
- **THEN** the Hero, filter bar, article rows, and closing CTA align to the same `max-w-7xl` container axis as the Navbar and Footer, headings use `Playfair Display` `font-normal` with balanced wrapping, and hovering an article row preserves full contrast on every metadata label without any badge disappearing into the row background

#### Scenario: Visitor filters and searches published articles
- **WHEN** a visitor selects a category filter or types a query into the labeled blog search input while UI locale is `EN` or `ID`
- **THEN** the list updates to show only matching published articles, the `aria-live` counter updates in the active locale (`EN`: `POST`/`POSTS`, `ID`: `ARTIKEL`), dates format according to the active locale, filter group ARIA labels match the active locale, and activating the clear button clears the search query and restores focus cleanly

#### Scenario: Blog index handles empty, filtered-empty, and error states
- **WHEN** zero posts are published, a filter/search yields zero matches, or the database query fails
- **THEN** the page renders an explicit empty, zero-match (with a localized "Reset filter" button), or error state with a retry action instead of a blank screen

### Requirement: Cozy Long-Form Reading Column and Wayfinding
The system SHALL render `/blog/[slug]` on the `max-w-7xl` editorial grid (`flushTop`) with a calm reading column constrained to `65ch`-`72ch` width, generous line-height (`1.75`), `text-wrap: pretty` body paragraphs, accessible high-contrast ink on Light (`#ffffff`/`#fafafa`) and Dark (`#000000`/`#0a0a0a`) surfaces, an auto-generated Table of Contents (collapsible `<details>` on mobile with dynamic open/closed indicator and `>= 44px` link targets; sticky 3-column rail on desktop whose DOM order matches visual keyboard focus order and highlights the active heading), Previous/Next article navigation with localized ARIA labels, and distinct handling for database errors versus missing articles.

#### Scenario: Reader opens a technical article on desktop or mobile
- **WHEN** a visitor opens `/blog/[slug]` on mobile (`375px`) or desktop (`1440px`)
- **THEN** headings link cleanly from the Table of Contents, body prose stays within a comfortable reading measure without horizontal overflow, Previous/Next links navigate to adjacent posts with localized ARIA labels, desktop keyboard `Tab` traversal follows visual left-to-right reading order without jumping backwards across columns, `<aside>`/`<nav>` landmarks carry no duplicate accessible names, mobile TOC `<details>` toggles its visible `+`/`-` state when expanded, every mobile TOC link meets the `44px` minimum touch target, and active TOC links reflect the section currently in view

#### Scenario: Article detail separates database failure from missing slug (404)
- **WHEN** `/blog/[slug]` encounters a database/network query failure versus a nonexistent or unpublished slug
- **THEN** a database failure returns an error status (`503`) showing localized error copy and a retry action, whereas a missing or draft slug returns HTTP `404` with dedicated not-found copy and a link back to `/blog`

### Requirement: Technical Documentation Code Blocks with Copy Action
The system SHALL render sanitized Markdown elements (headings, lists, blockquotes, responsive tables, and inline images with reserved layout aspect/height space to prevent layout shifts) and style fenced code blocks in `JetBrains Mono` with a language label and an accessible Copy button meeting the `>= 44px` minimum touch target height while providing visible and `aria-live` feedback for both copy success and copy failure.

#### Scenario: Reader copies a configuration or command snippet
- **WHEN** a visitor activates the `>= 44px` Copy button on a fenced code block
- **THEN** the snippet text is copied via the Clipboard API (or a safe fallback when unavailable) and the button updates its visible label and `aria-live` status to confirm copy success

#### Scenario: Clipboard write fails or is blocked by the browser
- **WHEN** both the Clipboard API and fallback copy attempt fail
- **THEN** the Copy button displays a localized failure status briefly and announces the failure through the `aria-live` region rather than failing silently

### Requirement: Flexible Single-Language and Linked-Translation Display
The system SHALL display every published article regardless of UI locale (`EN` or `ID`), mark each article's authored language (`ID` / `EN`), and surface a quiet translation notice with a `>= 44px` tap-friendly direct link when a linked counterpart exists in the active locale.

#### Scenario: Indonesian article viewed while UI locale is EN
- **WHEN** a visitor in `EN` mode opens or lists a post authored only in `ID`
- **THEN** the post remains visible with its `ID` language marker, localized publication date, and a brief notice indicating the article is written in Indonesian, plus a `>= 44px` touch-friendly link to the English translation whenever a linked counterpart exists

### Requirement: Instant Read-Mode Entry and Projected Article Summary Queries
The system SHALL prioritize immediate reading speed on `/blog/[slug]` article detail routes by bypassing the full-screen animated preloader curtain on article pages (while `/blog` index executes the shared preloader and Hero entrance choreography specified in `blog-page`) and SHALL load only summary metadata columns (excluding full Markdown article bodies) when querying the published post list for `/blog` and Previous/Next navigation.

#### Scenario: Reader opens a long-form article without preloader delay
- **WHEN** a visitor opens `/blog/[slug]` or navigates between adjacent articles
- **THEN** the article page renders immediately without displaying the `PreloaderCurtain` overlay or blocking first paint behind preloader animation

#### Scenario: Blog index and Previous/Next navigation avoid fetching full article bodies
- **WHEN** the server fetches the list of published posts for `/blog` or computes Previous/Next links on `/blog/[slug]`
- **THEN** the database query selects only article summary metadata fields (omitting `content_markdown`), keeping SSR query payload bounded as the archive grows
