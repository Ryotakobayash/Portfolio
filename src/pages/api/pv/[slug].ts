import type { APIRoute } from 'astro';
import { getPublishedPosts } from '../../../utils/posts';
import {
    GA4_PROPERTY_ID,
    GA4_CACHE_CONTROL,
    GA4_DEGRADED_CACHE_CONTROL,
    isGA4Configured,
    runGA4Report,
} from '../../../utils/ga4';
import { createResponseCache } from '../../../utils/responseCache';

export const prerender = false;

const getCached = createResponseCache();

const PERIOD_DAYS = 30;
const SLUG_MAX_LENGTH = 200;
const SLUG_DANGEROUS = /[\/\\<>"'`;&|]/;

function isValidSlug(value: string): boolean {
    return value.length > 0 && value.length <= SLUG_MAX_LENGTH && !SLUG_DANGEROUS.test(value);
}

function dummyCount(slug: string): number {
    let hash = 0;
    for (let index = 0; index < slug.length; index += 1) {
        hash = ((hash << 5) - hash) + slug.charCodeAt(index);
        hash &= hash;
    }
    return Math.abs(hash % 500) + 50;
}

async function createSlugResponse(slug: string): Promise<Response> {
    if (!isGA4Configured()) {
        return Response.json(
            { slug, count: dummyCount(slug), source: 'dummy', periodDays: PERIOD_DAYS },
            { headers: { 'Cache-Control': GA4_DEGRADED_CACHE_CONTROL } },
        );
    }

    try {
        const oldSlugMatch = slug.match(/^\d{8}_(.*)$/);
        const oldSlug = oldSlugMatch ? oldSlugMatch[1] : slug;

        const response = await runGA4Report('slug', {
            property: `properties/${GA4_PROPERTY_ID}`,
            dateRanges: [{ startDate: `${PERIOD_DAYS - 1}daysAgo`, endDate: 'today' }],
            dimensions: [{ name: 'pagePath' }],
            metrics: [{ name: 'screenPageViews' }],
            dimensionFilter: {
                filter: {
                    fieldName: 'pagePath',
                    inListFilter: {
                        values: [`/posts/${slug}`, `/posts/${oldSlug}`],
                    },
                },
            },
        });

        let count = 0;
        for (const row of response.rows || []) {
            count += Number.parseInt(row.metricValues?.[0]?.value || '0', 10);
        }

        return Response.json(
            { slug, count, source: 'ga4', periodDays: PERIOD_DAYS },
            { headers: { 'Cache-Control': GA4_CACHE_CONTROL } },
        );
    } catch (error) {
        console.error('GA4 slug API Error:', error instanceof Error ? error.message : 'unknown');
        throw error; // 前回のデータか、取得できなかったことを示す応答に切り替える
    }
}

function createSlugFallback(slug: string): Response {
    return Response.json(
        { slug, count: null, source: 'fallback', periodDays: PERIOD_DAYS },
        { headers: { 'Cache-Control': GA4_DEGRADED_CACHE_CONTROL } },
    );
}

export const GET: APIRoute = async ({ params }) => {
    const { slug } = params;
    if (!slug || !isValidSlug(slug)) {
        return Response.json({ error: 'Invalid slug' }, { status: 400 });
    }

    const publishedPosts = await getPublishedPosts();
    const isPublished = publishedPosts.some((post) => (post.data.slug || post.id) === slug);
    if (!isPublished) {
        return Response.json({ error: 'Post not found' }, { status: 404 });
    }

    // 公開記事だと確認した slug だけをキーにして、保持する件数を記事数までに抑える
    return getCached(
        slug,
        () => createSlugResponse(slug),
        () => createSlugFallback(slug),
    );
};
