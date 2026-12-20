-- Add certificates table for /about (/00-4) Certificates & Credentials slider and /admin CMS

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_id text not null default '',
  issuer text not null default '',
  category text not null default 'Certification',
  issued_year text not null default '',
  credential_id text not null default '',
  credential_url text not null default '',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_certificates_sort_order
  on public.certificates (sort_order asc);

drop trigger if exists trg_certificates_updated_at on public.certificates;
create trigger trg_certificates_updated_at
before update on public.certificates
for each row execute function public.set_updated_at();

-- Enable Row Level Security
alter table public.certificates enable row level security;

-- Public Read Policy
drop policy if exists "Public read certificates" on public.certificates;
create policy "Public read certificates"
  on public.certificates for select
  to anon, authenticated
  using (true);

-- Authenticated Non-Anonymous Owner Write Policies (split per command to match activities)
drop policy if exists "Owner insert certificates" on public.certificates;
create policy "Owner insert certificates"
  on public.certificates for insert
  to authenticated
  with check (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "Owner update certificates" on public.certificates;
create policy "Owner update certificates"
  on public.certificates for update
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  )
  with check (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

drop policy if exists "Owner delete certificates" on public.certificates;
create policy "Owner delete certificates"
  on public.certificates for delete
  to authenticated
  using (
    (select auth.uid()) is not null
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- Idempotent 8-row [PLACEHOLDER] starter seed (only inserts when table is empty)
-- Replace entries directly through the /admin CMS after setting up authentication.
insert into public.certificates (
  id,
  title_en,
  title_id,
  issuer,
  category,
  issued_year,
  credential_id,
  credential_url,
  image_url,
  sort_order
)
select
  seed.id::uuid,
  seed.title_en,
  seed.title_id,
  seed.issuer,
  seed.category,
  seed.issued_year,
  seed.credential_id,
  seed.credential_url,
  seed.image_url,
  seed.sort_order
from (
  values
    (
      '66666666-6666-4666-8666-666666666601',
      '[PLACEHOLDER] Cloud Architecture Foundations',
      '[PLACEHOLDER] Dasar Arsitektur Cloud',
      'Sample Cloud Academy',
      'CLOUD',
      '2025',
      'CERT-CLD-001',
      'https://example.com/verify/cert-cld-001',
      '/placeholders/certificate-placeholder.svg',
      1
    ),
    (
      '66666666-6666-4666-8666-666666666602',
      '[PLACEHOLDER] Linux Systems Administration',
      '[PLACEHOLDER] Administrasi Sistem Linux',
      'Sample Open Systems Lab',
      'LINUX',
      '2025',
      'CERT-LNX-002',
      'https://example.com/verify/cert-lnx-002',
      '/placeholders/certificate-placeholder.svg',
      2
    ),
    (
      '66666666-6666-4666-8666-666666666603',
      '[PLACEHOLDER] Container & Orchestration Operations',
      '[PLACEHOLDER] Operasional Container & Orkestrasi',
      'Sample Infrastructure Board',
      'DEVOPS',
      '2024',
      'CERT-OPS-003',
      'https://example.com/verify/cert-ops-003',
      '/placeholders/certificate-placeholder.svg',
      3
    ),
    (
      '66666666-6666-4666-8666-666666666604',
      '[PLACEHOLDER] Infrastructure as Code Fundamentals',
      '[PLACEHOLDER] Fundamental Infrastructure as Code',
      'Sample Automation Guild',
      'IAC',
      '2024',
      'CERT-IAC-004',
      '',
      '/placeholders/certificate-placeholder.svg',
      4
    ),
    (
      '66666666-6666-4666-8666-666666666605',
      '[PLACEHOLDER] Enterprise Network & DNS Diagnostics',
      '[PLACEHOLDER] Diagnostik Jaringan & DNS Enterprise',
      'Sample Network Institute',
      'NETWORK',
      '2024',
      'CERT-NET-005',
      'https://example.com/verify/cert-net-005',
      '/placeholders/certificate-placeholder.svg',
      5
    ),
    (
      '66666666-6666-4666-8666-666666666606',
      '[PLACEHOLDER] IT Support & Endpoint Reliability',
      '[PLACEHOLDER] IT Support & Keandalan Endpoint',
      'Sample Service Desk Council',
      'IT SUPPORT',
      '2023',
      'CERT-ITS-006',
      'https://example.com/verify/cert-its-006',
      '/placeholders/certificate-placeholder.svg',
      6
    ),
    (
      '66666666-6666-4666-8666-666666666607',
      '[PLACEHOLDER] Observability & Incident Response',
      '[PLACEHOLDER] Observabilitas & Respons Insiden',
      'Sample SRE Collective',
      'OBSERVABILITY',
      '2023',
      '',
      '',
      '/placeholders/certificate-placeholder.svg',
      7
    ),
    (
      '66666666-6666-4666-8666-666666666608',
      '[PLACEHOLDER] Cloud Security & Access Governance',
      '[PLACEHOLDER] Keamanan Cloud & Tata Kelola Akses',
      'Sample Security Foundation',
      'SECURITY',
      '2023',
      'CERT-SEC-008',
      'https://example.com/verify/cert-sec-008',
      '/placeholders/certificate-placeholder.svg',
      8
    )
) as seed (
  id,
  title_en,
  title_id,
  issuer,
  category,
  issued_year,
  credential_id,
  credential_url,
  image_url,
  sort_order
)
where not exists (select 1 from public.certificates)
on conflict (id) do nothing;
