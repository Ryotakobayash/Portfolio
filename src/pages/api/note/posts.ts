import type { APIRoute } from 'astro';
import { getAllExternalPosts } from '../../../utils/externalPosts';
import { createResponseCache } from '../../../utils/responseCache';

export const prerender = false;

const getCached = createResponseCache();

async function createPostsResponse(): Promise<Response> {
    try {
        const posts = await getAllExternalPosts();
        return new Response(JSON.stringify({ posts, source: 'note-rss' }), {
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
            },
        });
    } catch {
        return new Response(JSON.stringify({ posts: [], source: 'static-fallback' }), {
            headers: {
                'Content-Type': 'application/json',
                'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
            },
        });
    }
}

export const GET: APIRoute = () => getCached('posts', createPostsResponse);
