export type Locale = 'en' | 'id';

export interface UiCopy {
  skipToContent: string;
  navHome: string;
  navAbout: string;
  navWork: string;
  navBlog: string;
  navMenuOpen: string;
  navMenuClose: string;
  navTitle: string;
  themeLabel: string;
  themeLight: string;
  themeDark: string;
  basedIn: string;
  mostFavoriteTech: string;
  selectedWorkHeading: string;
  viewAllWork: string;
  homeCtaTitle: string;
  homeCtaSubtitle: string;
  homeCtaButton: string;
  aboutTagEngineer: string;
  aboutProgressionHeading: string;
  aboutActivitiesHeading: string;
  aboutActivitiesKeywords: string;
  aboutActivitiesSpan: string;
  aboutCertificatesHeading: string;
  aboutCertificatesKeywords: string;
  aboutCertificatesPrevLabel: string;
  aboutCertificatesNextLabel: string;
  aboutCertificatesPreviewLabel: string;
  aboutCertificatesVerifyLabel: string;
  aboutCertificatesCloseLabel: string;
  aboutCertificatesRailLabel: string;
  aboutCertificatesTrackLabel: string;
  aboutCertificatesCounterLabel: string;
  aboutCertificatesCredentialIdLabel: string;
  aboutPersonalInterestHeading: string;
  aboutPersonalInterestLine1: string;
  aboutPersonalInterestLine2: string;
  aboutClosingWatermarkRole: string;
  aboutClosingLine1: string;
  aboutClosingLine2: string;
  aboutClosingLine3: string;
  aboutCtaButton: string;
  worksIndexLabel: string;
  worksPageTitle: string;
  worksPageLine1: string;
  worksPageLine2: string;
  worksCountLabel: string;
  worksTotalCompleted: string;
  worksEngineeringNote: string;
  worksCtaTitle: string;
  worksCtaButton: string;
  blogIndexLabel: string;
  blogPageTitle: string;
  blogPageLine1: string;
  blogPageLine2: string;
  blogPageSubtitle: string;
  blogCountSingular: string;
  blogCountPlural: string;
  blogCategoryFilterAriaLabel: string;
  blogArticleNavAriaLabel: string;
  blogSearchLabel: string;
  blogSearchPlaceholder: string;
  blogSearchClearLabel: string;
  blogCategoryAll: string;
  blogReadingTimeSuffix: string;
  blogEmptyTitle: string;
  blogEmptyBody: string;
  blogNoMatchTitle: string;
  blogNoMatchBody: string;
  blogNotFoundTitle: string;
  blogNotFoundBody: string;
  blogResetFilters: string;
  blogErrorTitle: string;
  blogErrorBody: string;
  blogRetry: string;
  blogBackToIndex: string;
  blogTocLabel: string;
  blogCopyCode: string;
  blogCopiedCode: string;
  blogCopyFailed: string;
  blogWrittenInIndonesian: string;
  blogWrittenInEnglish: string;
  blogReadTranslation: string;
  blogPrevArticle: string;
  blogNextArticle: string;
  blogCtaTitle: string;
  blogCtaButton: string;
  placeholderNotice: string;
  adminLinkLabel: string;
}

const EN_COPY: UiCopy = {
  skipToContent: 'Skip to main content',
  navHome: 'HOME',
  navAbout: 'ABOUT',
  navWork: 'WORK',
  navBlog: 'BLOG',
  navMenuOpen: 'Menu',
  navMenuClose: 'Close menu',
  navTitle: 'NAVIGATION',
  themeLabel: 'Theme',
  themeLight: 'LIGHT',
  themeDark: 'DARK',
  basedIn: 'BASED IN INDONESIA',
  mostFavoriteTech: 'MOST FAVORITE TECH',
  selectedWorkHeading: 'SELECTED WORK',
  viewAllWork: 'VIEW ALL PROJECTS',
  homeCtaTitle: "LET'S HAVE A CHAT",
  homeCtaSubtitle: 'WHETHER IT IS AN INFRASTRUCTURE QUESTION OR A COLLABORATION, MY INBOX IS OPEN.',
  homeCtaButton: 'GET IN TOUCH →',
  aboutTagEngineer: 'ENGINEER',
  aboutProgressionHeading: 'A JOURNEY OF PROGRESSION',
  aboutActivitiesHeading: 'ACTIVITIES & MILESTONES',
  aboutActivitiesKeywords: 'INFRASTRUCTURE • DEVOPS • OBSERVABILITY',
  aboutActivitiesSpan: "(ACTIVITIES / '24–'26)",
  aboutCertificatesHeading: 'CERTIFICATES & CREDENTIALS',
  aboutCertificatesKeywords: 'CLOUD • LINUX • DEVOPS • INFRASTRUCTURE',
  aboutCertificatesPrevLabel: 'Previous certificate',
  aboutCertificatesNextLabel: 'Next certificate',
  aboutCertificatesPreviewLabel: 'PREVIEW',
  aboutCertificatesVerifyLabel: 'VERIFY',
  aboutCertificatesCloseLabel: 'Close certificate preview',
  aboutCertificatesRailLabel: 'Certificates and credentials carousel',
  aboutCertificatesTrackLabel: 'Certificate slider progress',
  aboutCertificatesCounterLabel: 'Active certificate',
  aboutCertificatesCredentialIdLabel: 'ID',
  aboutPersonalInterestHeading: 'PERSONAL INTEREST',
  aboutPersonalInterestLine1: 'PERSONAL',
  aboutPersonalInterestLine2: 'INTEREST',
  aboutClosingWatermarkRole: 'SYSTEMS & WEB ENGINEER',
  aboutClosingLine1: 'FROM RELIABLE INFRASTRUCTURE TO',
  aboutClosingLine2: 'SCALABLE WEB SYSTEMS,',
  aboutClosingLine3: "LET'S BUILD TOGETHER.",
  aboutCtaButton: 'CONTACT ME →',
  worksIndexLabel: '/03 WORKS',
  worksPageTitle: 'SELECTED PROJECTS',
  worksPageLine1: 'SELECTED',
  worksPageLine2: 'PROJECTS',
  worksCountLabel: 'PROJECTS',
  worksTotalCompleted: 'TOTAL PROJECTS COMPLETED',
  worksEngineeringNote:
    'ENGINEERED FROM CONCEPT TO DEPLOYMENT WITH CLEAN ARCHITECTURE, SECURITY, AND RESPONSIVE DESIGN.',
  worksCtaTitle: 'HAVE A PROJECT IN MIND?',
  worksCtaButton: 'GET IN TOUCH →',
  blogIndexLabel: '/04 BLOG',
  blogPageTitle: 'DOCUMENTATION & NOTES',
  blogPageLine1: 'DOCUMENTATION',
  blogPageLine2: '& NOTES',
  blogPageSubtitle: 'Field notes, troubleshooting playbooks, and infrastructure experience.',
  blogCountSingular: 'POST',
  blogCountPlural: 'POSTS',
  blogCategoryFilterAriaLabel: 'Blog category filters',
  blogArticleNavAriaLabel: 'Adjacent articles',
  blogSearchLabel: 'Search articles',
  blogSearchPlaceholder: 'Search by topic, service, or error...',
  blogSearchClearLabel: 'Clear search',
  blogCategoryAll: 'ALL',
  blogReadingTimeSuffix: 'min read',
  blogEmptyTitle: 'No published articles yet',
  blogEmptyBody: 'Documentation and field notes published through the CMS will appear here.',
  blogNoMatchTitle: 'No matching articles',
  blogNoMatchBody: 'Try another keyword or clear the selected category filter.',
  blogNotFoundTitle: 'Article not found',
  blogNotFoundBody: 'This note may have been moved, renamed, or is no longer published.',
  blogResetFilters: 'Reset filters',
  blogErrorTitle: 'Unable to load articles',
  blogErrorBody: 'Check your connection or database status and try loading again.',
  blogRetry: 'Try again',
  blogBackToIndex: 'Back to all notes',
  blogTocLabel: 'On this page',
  blogCopyCode: 'Copy',
  blogCopiedCode: 'Copied',
  blogCopyFailed: 'Copy failed',
  blogWrittenInIndonesian: 'This article is written in Indonesian.',
  blogWrittenInEnglish: 'This article is written in English.',
  blogReadTranslation: 'Read English version',
  blogPrevArticle: 'Previous note',
  blogNextArticle: 'Next note',
  blogCtaTitle: 'NEED HELP WITH YOUR STACK?',
  blogCtaButton: 'GET IN TOUCH →',
  placeholderNotice: '[PLACEHOLDER] Sample structure awaiting your real content in /admin.',
  adminLinkLabel: 'CMS',
};

const ID_COPY: UiCopy = {
  skipToContent: 'Lompat ke konten utama',
  navHome: 'BERANDA',
  navAbout: 'TENTANG',
  navWork: 'KARYA',
  navBlog: 'BLOG',
  navMenuOpen: 'Menu',
  navMenuClose: 'Tutup menu',
  navTitle: 'NAVIGASI',
  themeLabel: 'Tema',
  themeLight: 'TERANG',
  themeDark: 'GELAP',
  basedIn: 'BERBASIS DI INDONESIA',
  mostFavoriteTech: 'TEKNOLOGI FAVORIT',
  selectedWorkHeading: 'PROYEK PILIHAN',
  viewAllWork: 'LIHAT SEMUA PROYEK',
  homeCtaTitle: 'MARI BERDISKUSI',
  homeCtaSubtitle: 'BAIK UNTUK DISKUSI INFRASTRUKTUR MAUPUN KOLABORASI KERJA, KOTAK MASUK SAYA TERBUKA.',
  homeCtaButton: 'HUBUNGI SAYA →',
  aboutTagEngineer: 'ENGINEER',
  aboutProgressionHeading: 'PERJALANAN PROGRESI',
  aboutActivitiesHeading: 'AKTIVITAS & PENCAPAIAN',
  aboutActivitiesKeywords: 'INFRASTRUKTUR • DEVOPS • OBSERVABILITAS',
  aboutActivitiesSpan: "(AKTIVITAS / '24–'26)",
  aboutCertificatesHeading: 'SERTIFIKAT & KREDENSIAL',
  aboutCertificatesKeywords: 'CLOUD • LINUX • DEVOPS • INFRASTRUKTUR',
  aboutCertificatesPrevLabel: 'Sertifikat sebelumnya',
  aboutCertificatesNextLabel: 'Sertifikat berikutnya',
  aboutCertificatesPreviewLabel: 'PRATINJAU',
  aboutCertificatesVerifyLabel: 'VERIFIKASI',
  aboutCertificatesCloseLabel: 'Tutup pratinjau sertifikat',
  aboutCertificatesRailLabel: 'Slider sertifikat dan kredensial',
  aboutCertificatesTrackLabel: 'Progres slider sertifikat',
  aboutCertificatesCounterLabel: 'Sertifikat aktif',
  aboutCertificatesCredentialIdLabel: 'ID',
  aboutPersonalInterestHeading: 'MINAT PRIBADI',
  aboutPersonalInterestLine1: 'MINAT',
  aboutPersonalInterestLine2: 'PRIBADI',
  aboutClosingWatermarkRole: 'SYSTEMS & WEB ENGINEER',
  aboutClosingLine1: 'DARI INFRASTRUKTUR ANDAL HINGGA',
  aboutClosingLine2: 'SISTEM WEB TERUKUR,',
  aboutClosingLine3: 'MARI BANGUN BERSAMA.',
  aboutCtaButton: 'KONTAK SAYA →',
  worksIndexLabel: '/03 KARYA',
  worksPageTitle: 'PROYEK PILIHAN',
  worksPageLine1: 'PROYEK',
  worksPageLine2: 'PILIHAN',
  worksCountLabel: 'PROYEK',
  worksTotalCompleted: 'TOTAL PROYEK SELESAI',
  worksEngineeringNote:
    'DIRANCANG DARI KONSEP HINGGA DEPLOYMENT DENGAN ARSITEKTUR BERSIH, KEAMANAN, DAN DESAIN RESPONSIF.',
  worksCtaTitle: 'PUNYA PROYEK DALAM PIKIRAN?',
  worksCtaButton: 'HUBUNGI SAYA →',
  blogIndexLabel: '/04 BLOG',
  blogPageTitle: 'DOKUMENTASI & CATATAN',
  blogPageLine1: 'DOKUMENTASI',
  blogPageLine2: '& CATATAN',
  blogPageSubtitle: 'Catatan lapangan, panduan troubleshooting, dan pengalaman infrastruktur.',
  blogCountSingular: 'ARTIKEL',
  blogCountPlural: 'ARTIKEL',
  blogCategoryFilterAriaLabel: 'Filter kategori blog',
  blogArticleNavAriaLabel: 'Artikel sebelumnya dan berikutnya',
  blogSearchLabel: 'Cari artikel',
  blogSearchPlaceholder: 'Cari topik, layanan, atau catatan...',
  blogSearchClearLabel: 'Hapus pencarian',
  blogCategoryAll: 'SEMUA',
  blogReadingTimeSuffix: 'menit baca',
  blogEmptyTitle: 'Belum ada artikel terbit',
  blogEmptyBody: 'Dokumentasi dan catatan pengalaman yang diterbitkan lewat CMS akan tampil di sini.',
  blogNoMatchTitle: 'Tidak ada artikel yang cocok',
  blogNoMatchBody: 'Coba kata kunci lain atau hapus filter kategori yang aktif.',
  blogNotFoundTitle: 'Artikel tidak ditemukan',
  blogNotFoundBody: 'Catatan ini mungkin telah dipindahkan, diubah alamatnya, atau tidak lagi diterbitkan.',
  blogResetFilters: 'Reset filter',
  blogErrorTitle: 'Gagal memuat artikel',
  blogErrorBody: 'Periksa koneksi atau status database lalu coba muat ulang.',
  blogRetry: 'Muat ulang',
  blogBackToIndex: 'Kembali ke daftar catatan',
  blogTocLabel: 'Daftar isi',
  blogCopyCode: 'Salin',
  blogCopiedCode: 'Tersalin',
  blogCopyFailed: 'Gagal menyalin',
  blogWrittenInIndonesian: 'Artikel ini ditulis dalam Bahasa Indonesia.',
  blogWrittenInEnglish: 'Artikel ini ditulis dalam Bahasa Inggris.',
  blogReadTranslation: 'Baca versi Indonesia',
  blogPrevArticle: 'Catatan sebelumnya',
  blogNextArticle: 'Catatan berikutnya',
  blogCtaTitle: 'BUTUH DISKUSI INFRASTRUKTUR?',
  blogCtaButton: 'HUBUNGI SAYA →',
  placeholderNotice: '[PLACEHOLDER] Contoh struktur awal menunggu pengisian konten asli Anda di /admin.',
  adminLinkLabel: 'CMS',
};

/** Normalizes query/cookie input into a supported UI locale. */
export function resolveLocale(raw: string | null | undefined): Locale {
  if (!raw) return 'en';
  const normalized = raw.trim().toLowerCase();
  return normalized === 'id' ? 'id' : 'en';
}

/** Resolves localized text and falls back to whichever translation exists. */
export function pickLocale(
  enValue: string | null | undefined,
  idValue: string | null | undefined,
  locale: Locale,
): string {
  const primary = locale === 'id' ? idValue : enValue;
  const fallback = locale === 'id' ? enValue : idValue;
  if (primary && primary.trim().length > 0) return primary.trim();
  if (fallback && fallback.trim().length > 0) return fallback.trim();
  return '';
}

export function getUiCopy(locale: Locale): UiCopy {
  return locale === 'id' ? ID_COPY : EN_COPY;
}

/**
 * Splits a CMS About headline into a 2-line staggered display lockup (`\n`, literal `\n`, or `|`),
 * falling back to `fallbackLine1` / `fallbackLine2` when a legacy single-line bio sentence is stored.
 */
export function splitHeadlineLockup(
  headline: string | null | undefined,
  fallbackLine1: string,
  fallbackLine2: string,
): [string, string] {
  const cleanFallback1 = fallbackLine1.trim().toUpperCase();
  const cleanFallback2 = fallbackLine2.trim().toUpperCase();
  const raw = (headline ?? '').replace(/\\r\\n|\\n/g, '\n').trim();
  if (!raw) {
    return [cleanFallback1, cleanFallback2];
  }

  const explicitParts = raw
    .split(/\r?\n|\|/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (explicitParts.length >= 2) {
    return [explicitParts[0]!.toUpperCase(), explicitParts[1]!.toUpperCase()];
  }

  // Legacy single-line long bio sentences fall back to the concise 2-line display lockup
  // so the About Hero never overlaps the bottom-right monochrome portrait.
  if (raw.length > 48 || raw.includes('[PLACEHOLDER]') || raw.includes('[SAMPLE]')) {
    return [cleanFallback1, cleanFallback2];
  }

  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const splitIdx = Math.ceil(words.length / 2);
    return [
      words.slice(0, splitIdx).join(' ').toUpperCase(),
      words.slice(splitIdx).join(' ').toUpperCase(),
    ];
  }

  return [raw.toUpperCase(), cleanFallback2];
}

/** Splits localized Journey copy into trimmed non-empty paragraphs (normalizing escaped `\n`). */
export function splitJourneyParagraphs(journey: string | null | undefined): string[] {
  return (journey ?? '')
    .replace(/\\r\\n|\\n/g, '\n')
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Splits localized Personal Interest copy into two balanced narrative paragraphs (above and below media),
 * stripping legacy `[PLACEHOLDER]` / `[SAMPLE]` tags and filling Paragraph 2 from `fallbackParagraph2`
 * when a single-paragraph CMS value is stored.
 */
export function splitInterestParagraphs(
  interest: string | null | undefined,
  fallbackParagraph2 = '',
): [string, string] {
  const parts = splitJourneyParagraphs(interest)
    .map((p) => p.replace(/^\[(?:PLACEHOLDER|SAMPLE)\]\s*/i, '').trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return [parts[0]!, parts.slice(1).join(' ')];
  }
  if (parts.length === 1) {
    return [parts[0]!, fallbackParagraph2.trim()];
  }
  return ['', fallbackParagraph2.trim()];
}

/**
 * Normalizes legacy ALL-CAPS philosophy strings into clean sentence-case while leaving
 * intentionally mixed-case CMS copy untouched.
 */
export function normalizeSentenceCase(value: string | null | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) return '';
  if (trimmed !== trimmed.toUpperCase()) return trimmed;
  const cleaned = trimmed.replace(/^\[(?:PLACEHOLDER|SAMPLE)\]\s*/i, '');
  const lower = cleaned.toLowerCase();
  return lower.replace(/[a-z]/, (char) => char.toUpperCase());
}

/**
 * Formats an active project timeline span from project year strings (e.g., `'23–'25` or `'25`),
 * falling back to `'25–'26` when no valid 4-digit years are present.
 */
export function formatProjectYearSpan(
  years: Array<string | number | null | undefined>,
  fallbackSpan = "'25–'26",
): string {
  const parsed = years
    .map((raw) => Number.parseInt(String(raw ?? '').replace(/[^0-9]/g, ''), 10))
    .filter((y) => Number.isFinite(y) && y >= 2000 && y <= 2100);

  if (parsed.length === 0) {
    return fallbackSpan;
  }

  const minShort = String(Math.min(...parsed)).slice(-2);
  const maxShort = String(Math.max(...parsed)).slice(-2);
  return minShort === maxShort ? `'${minShort}` : `'${minShort}–'${maxShort}`;
}

/**
 * Formats a non-negative integer into a zero-padded 2-digit string (`00`, `09`, `12`).
 */
export function formatZeroPaddedCount(count: number): string {
  const safe = Number.isFinite(count) ? Math.max(0, Math.round(count)) : 0;
  return String(safe).padStart(2, '0');
}

