# Spec Delta

## MODIFIED Requirements

### Requirement: Relational Portfolio and Blog Schema
The system SHALL persist site content in Supabase PostgreSQL tables covering `site_profile`, `projects`, `posts`, `about_sections`, `skill_groups`, `activities`, and `certificates` (ordered bilingual certifications with issuer, category, issued year, optional credential ID/URL, and preview image URL).

#### Scenario: Schema supports all public and admin entities
- **WHEN** database migrations are applied to a Supabase PostgreSQL project
- **THEN** all seven tables, indexes (including `idx_certificates_sort_order`), unique slug constraint on `posts`, and `updated_at` triggers (including `trg_certificates_updated_at`) are created without conflicts

### Requirement: Row-Level Security and Single-Owner Admin Access
The system SHALL enforce Row-Level Security on all tables and Storage objects so anonymous visitors can read only published posts and public portfolio/about rows, while create, update, and delete operations require an authenticated single-owner Supabase Auth session.

#### Scenario: Unauthenticated write request is rejected
- **WHEN** an unauthenticated request attempts to insert, update, or delete rows in `posts`, `projects`, `site_profile`, `about_sections`, `skill_groups`, `activities`, or `certificates`
- **THEN** Supabase RLS rejects the mutation with an authorization error

#### Scenario: Draft blog posts are hidden from public queries
- **WHEN** an unauthenticated visitor requests `/blog` or `/blog/[slug]` for an unpublished draft post
- **THEN** the query excludes the draft post and `/blog/[slug]` returns HTTP 404

### Requirement: Supabase Storage Bucket for Portfolio and Blog Media
The system SHALL configure a public-read `portfolio-media` Supabase Storage bucket allowing authenticated image uploads (JPEG, PNG, WebP, AVIF) for project banners, blog covers/inline images, About profile/activity photos, and certificate preview images (`certificates` folder) with file size and MIME validation.

#### Scenario: Authenticated owner uploads a project or blog image
- **WHEN** an authenticated admin uploads a valid image under the size limit through the CMS upload endpoint
- **THEN** the file is stored in `portfolio-media` and its public URL is returned for persistence in the database

#### Scenario: Authenticated owner uploads a certificate preview image
- **WHEN** an authenticated admin uploads a valid certificate preview image with `folder=certificates` through the CMS upload endpoint
- **THEN** the file is stored under `certificates/` in `portfolio-media` and its public URL is returned for persistence in `public.certificates`

#### Scenario: Invalid file type or oversized upload is rejected
- **WHEN** an upload attempts to send an unsupported MIME type or oversized file
- **THEN** the server rejects the upload with a descriptive validation error

### Requirement: Labeled Placeholder Fallback Data When Unconfigured or Empty
The system SHALL serve an explicit `[PLACEHOLDER]` starter dataset tailored for Azis Muhamad Fadli (IT Support, DevOps, and Cloud Engineer) whenever Supabase environment variables are absent or tables return no rows (including 8 clearly labeled placeholder certificate records referencing `/placeholders/certificate-placeholder.svg`), clearly flagging sample status without fabricating real achievements.

#### Scenario: Site runs locally before Supabase credentials or content exist
- **WHEN** a user runs the application without configured Supabase environment variables or before inserting rows
- **THEN** public pages render complete layout previews (including the 8-item Certificates & Credentials slider on `/about`) using clearly marked `[SAMPLE]` / `[PLACEHOLDER]` entries and zero runtime crashes
