# Spec Delta

## MODIFIED Requirements

### Requirement: About and Site Profile Management
The system SHALL enable the authenticated owner on `/admin` to manage `site_profile`, `about_sections`, `skill_groups`, `activities`, and `certificates` (bilingual titles, issuer, category, issued year, optional credential ID/URL, preview image upload, and sort order).

#### Scenario: Owner updates About narrative and adds a milestone
- **WHEN** the owner edits an About narrative field or creates a new `activities` record with uploaded photo and saves
- **THEN** `/about` reflects the updated narrative and displays the new expandable milestone entry

#### Scenario: Owner creates or updates a certificate with preview image
- **WHEN** the owner creates or updates a `certificates` record with localized titles, issuer, issued year, and uploaded preview image and saves
- **THEN** `/about` displays the certificate slide in `/00-4` ordered by `sort_order` with its preview image and conditional verify link

#### Scenario: Invalid certificate URLs are rejected on save
- **WHEN** the owner submits a certificate with an unsafe `credential_url` or invalid `image_url`
- **THEN** the CMS API returns HTTP 400 with a descriptive validation error and the admin UI surfaces the error banner without losing form input

### Requirement: Admin Dashboard Resilience and UI States
The system SHALL present explicit empty states with primary creation actions, visible loading feedback during save/upload/delete requests, confirmation dialogs (`Escape` closable) before destructive deletes, and clear error banners across every `/admin` tab on both desktop and mobile viewports.

#### Scenario: Destructive delete requires keyboard-accessible confirmation
- **WHEN** the owner clicks Delete on a blog post, project, skill group, milestone, or certificate
- **THEN** a keyboard-trapped modal dialog asks for confirmation, closes on `Escape` or Cancel without deleting, and deletes only upon confirm
