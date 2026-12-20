import { describe, expect, it } from 'vitest';
import {
  fetchAboutData,
  fetchPortfolioProjects,
  fetchPublishedPostBySlug,
  fetchPublishedPostSummaries,
  fetchPublishedPosts,
  fetchSiteProfile,
} from '../../src/lib/supabase/queries';

describe('queries fallback and error handling', () => {
  it('returns Azis placeholder data when Supabase client is unavailable', async () => {
    const profileResult = await fetchSiteProfile(null);
    expect(profileResult.isPlaceholder).toBe(true);
    expect(profileResult.data.display_name).toContain('AZIS');
    expect(profileResult.data.favorite_tech.length).toBeGreaterThanOrEqual(5);

    const projectsResult = await fetchPortfolioProjects(null);
    expect(projectsResult.isPlaceholder).toBe(true);
    expect(projectsResult.data.length).toBeGreaterThan(0);

    const aboutResult = await fetchAboutData(null);
    expect(aboutResult.isPlaceholder).toBe(true);
    expect(aboutResult.data.skillGroups.length).toBeGreaterThan(0);
    expect(aboutResult.data.activities.length).toBeGreaterThan(0);
    expect(aboutResult.data.certificates).toHaveLength(8);
    for (const cert of aboutResult.data.certificates) {
      expect(cert.title_en).toContain('[PLACEHOLDER]');
      expect(cert.title_id).toContain('[PLACEHOLDER]');
      expect(cert.image_url).toBe('/placeholders/certificate-placeholder.svg');
    }

    const blogResult = await fetchPublishedPosts(null);
    expect(blogResult.isPlaceholder).toBe(true);
    expect(blogResult.hasError).toBe(false);
    expect(blogResult.posts.length).toBeGreaterThan(0);

    const firstSlug = blogResult.posts[0].slug;
    const postResult = await fetchPublishedPostBySlug(firstSlug, null);
    expect(postResult.post?.slug).toBe(firstSlug);
  });

  it('returns empty non-error state when configured Supabase has zero published posts', async () => {
    const mockClient = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: async () => ({ data: [], error: null }),
          }),
        }),
      }),
    };

    const result = await fetchPublishedPosts(mockClient as never);
    expect(result.isPlaceholder).toBe(false);
    expect(result.hasError).toBe(false);
    expect(result.posts).toEqual([]);
  });

  it('returns error state when configured Supabase query fails', async () => {
    const mockClient = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: async () => ({ data: null, error: new Error('db connection timeout') }),
          }),
        }),
      }),
    };

    const result = await fetchPublishedPosts(mockClient as never);
    expect(result.isPlaceholder).toBe(false);
    expect(result.hasError).toBe(true);
    expect(result.posts).toEqual([]);
  });

  it('projects summary columns without content_markdown and preserves placeholder parity', async () => {
    const fallback = await fetchPublishedPostSummaries(null);
    expect(fallback.isPlaceholder).toBe(true);
    expect(fallback.hasError).toBe(false);
    expect(fallback.posts.length).toBeGreaterThan(0);
    for (const post of fallback.posts) {
      expect('content_markdown' in post).toBe(false);
      expect(post.slug).toBeTruthy();
      expect(post.title).toBeTruthy();
    }

    let capturedSelect = '';
    const mockClient = {
      from: () => ({
        select: (columns: string) => {
          capturedSelect = columns;
          return {
            eq: () => ({
              order: async () => ({
                data: [
                  {
                    id: 'post-1',
                    slug: 'linux-triage',
                    title: 'Linux Triage',
                    excerpt: 'Quick checks.',
                    category: 'Linux',
                    language: 'id',
                    translation_group_id: null,
                    cover_image_url: '',
                    reading_minutes: 4,
                    published: true,
                    published_at: '2026-03-01T00:00:00Z',
                    created_at: '2026-03-01T00:00:00Z',
                  },
                ],
                error: null,
              }),
            }),
          };
        },
      }),
    };

    const result = await fetchPublishedPostSummaries(mockClient as never);
    expect(capturedSelect).not.toContain('*');
    expect(capturedSelect).not.toContain('content_markdown');
    expect(capturedSelect).toContain('slug');
    expect(capturedSelect).toContain('reading_minutes');
    expect(result.isPlaceholder).toBe(false);
    expect(result.hasError).toBe(false);
    expect(result.posts).toHaveLength(1);
    expect(result.posts[0]?.slug).toBe('linux-triage');

    const errorClient = {
      from: () => ({
        select: () => ({
          eq: () => ({
            order: async () => ({ data: null, error: new Error('timeout') }),
          }),
        }),
      }),
    };
    const errorRes = await fetchPublishedPostSummaries(errorClient as never);
    expect(errorRes.hasError).toBe(true);
    expect(errorRes.isPlaceholder).toBe(false);
    expect(errorRes.posts).toEqual([]);
  });

  it('preserves empty banner_url on portfolio projects so monochrome placeholders and collapse flags work', async () => {
    const placeholderRes = await fetchPortfolioProjects(null);
    expect(placeholderRes.isPlaceholder).toBe(true);
    for (const project of placeholderRes.data) {
      expect(project.banner_url).toBe('');
    }

    const mockClient = {
      from: () => ({
        select: () => ({
          order: () => ({
            order: async () => ({
              data: [
                {
                  id: 'proj-empty',
                  title: 'Empty Banner Project',
                  tech_stack: ['ASTRO'],
                  external_url: 'https://example.com/empty',
                  banner_url: '',
                  year: '2026',
                  featured_on_home: true,
                  sort_order: 1,
                },
                {
                  id: 'proj-unsafe',
                  title: 'Unsafe Banner Project',
                  tech_stack: ['LINUX'],
                  external_url: 'https://example.com/unsafe',
                  banner_url: 'javascript:alert(1)',
                  year: '2026',
                  featured_on_home: true,
                  sort_order: 2,
                },
                {
                  id: 'proj-valid',
                  title: 'Valid Banner Project',
                  tech_stack: ['DOCKER'],
                  external_url: 'https://example.com/valid',
                  banner_url: 'https://cdn.example.com/banner.webp',
                  year: '2026',
                  featured_on_home: true,
                  sort_order: 3,
                },
              ],
              error: null,
            }),
          }),
        }),
      }),
    };

    const result = await fetchPortfolioProjects(mockClient as never);
    expect(result.isPlaceholder).toBe(false);
    expect(result.data.map((project) => project.banner_url)).toEqual([
      '',
      '',
      'https://cdn.example.com/banner.webp',
    ]);
  });

  it('normalizes live certificates URLs and falls back to 8 placeholder items on error or empty rows', async () => {
    const createAboutMock = (
      certificatesResponse: { data: unknown; error: unknown },
    ) => ({
      from: (table: string) => ({
        select: () => {
          if (table === 'about_sections') {
            return {
              eq: () => ({
                maybeSingle: async () => ({
                  data: {
                    id: 1,
                    headline_en: 'AZIS MUHAMAD FADLI\nCLOUD & DEVOPS ENGINEER',
                    headline_id: '',
                    profile_image_url: '',
                    journey_en: 'Journey.',
                    journey_id: '',
                    philosophy_en: 'Philosophy.',
                    philosophy_id: '',
                    interest_en: 'Interest.',
                    interest_id: '',
                    interest_image_url: '',
                  },
                  error: null,
                }),
              }),
            };
          }
          return {
            order: async () => {
              if (table === 'certificates') return certificatesResponse;
              return { data: [], error: null };
            },
          };
        },
      }),
    });

    const liveRes = await fetchAboutData(
      createAboutMock({
        data: [
          {
            id: 'cert-1',
            title_en: 'Valid Cert',
            title_id: 'Sertifikat Valid',
            issuer: 'Example Org',
            category: 'CLOUD',
            issued_year: '2025',
            credential_id: 'ID-1',
            credential_url: 'https://verify.example.com/1',
            image_url: 'https://cdn.example.com/cert-1.webp',
            sort_order: 1,
          },
          {
            id: 'cert-2',
            title_en: 'Unsafe URLs Cert',
            title_id: '',
            issuer: 'Example Org',
            category: '',
            issued_year: '2024',
            credential_id: '',
            credential_url: 'javascript:alert(1)',
            image_url: 'javascript:alert(2)',
            sort_order: '2',
          },
        ],
        error: null,
      }) as never,
    );

    expect(liveRes.isPlaceholder).toBe(false);
    expect(liveRes.data.certificates).toHaveLength(2);
    expect(liveRes.data.certificates[0]?.image_url).toBe('https://cdn.example.com/cert-1.webp');
    expect(liveRes.data.certificates[0]?.credential_url).toBe('https://verify.example.com/1');
    expect(liveRes.data.certificates[1]?.image_url).toBe('/placeholders/certificate-placeholder.svg');
    expect(liveRes.data.certificates[1]?.credential_url).toBe('');
    expect(liveRes.data.certificates[1]?.category).toBe('Certification');
    expect(liveRes.data.certificates[1]?.sort_order).toBe(2);

    const emptyRes = await fetchAboutData(
      createAboutMock({ data: [], error: null }) as never,
    );
    expect(emptyRes.isPlaceholder).toBe(false);
    expect(emptyRes.data.certificates).toHaveLength(8);
    expect(emptyRes.data.certificates[0]?.title_en).toContain('[PLACEHOLDER]');

    const errorRes = await fetchAboutData(
      createAboutMock({ data: null, error: new Error('relation "public.certificates" does not exist') }) as never,
    );
    expect(errorRes.isPlaceholder).toBe(false);
    expect(errorRes.data.certificates).toHaveLength(8);
    expect(errorRes.data.certificates[0]?.image_url).toBe('/placeholders/certificate-placeholder.svg');
  });
});

