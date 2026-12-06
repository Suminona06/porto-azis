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
});

