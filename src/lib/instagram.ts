export const INSTAGRAM_PROFILE_URL = 'https://www.instagram.com/logcabinscout/';

export type InstagramPost = { listingId: string; permalink: string; publishedAt?: string };

/** Confirmed, published posts with a safe public permalink, in ledger order. */
function confirmedPosts(history: unknown): InstagramPost[] {
  if (!history || typeof history !== 'object' || !('posts' in history) || !Array.isArray(history.posts)) return [];
  const posts: InstagramPost[] = [];
  for (const value of history.posts) {
    if (!value || typeof value !== 'object') continue;
    const post = value as Record<string, unknown>;
    if (post.state !== 'published' || typeof post.listingId !== 'string' || !post.listingId.trim() ||
        typeof post.permalink !== 'string' || !/^https:\/\/(?:www\.)?instagram\.com\/(?:p|reel)\/[A-Za-z0-9_-]+\/$/.test(post.permalink)) continue;
    posts.push({ listingId: post.listingId, permalink: post.permalink, publishedAt: typeof post.publishedAt === 'string' ? post.publishedAt : undefined });
  }
  return posts;
}

/** Public permalinks only; account tokens and queue operations never reach the UI. */
export function publishedInstagramLinks(history: unknown): ReadonlyMap<string, string> {
  return new Map(confirmedPosts(history).map(post => [post.listingId, post.permalink]));
}

/** One entry per listing (its latest confirmed post), newest first. Undated posts keep ledger order at the end. */
export function recentInstagramPosts(history: unknown): InstagramPost[] {
  const latest = new Map<string, { post: InstagramPost; order: number }>();
  confirmedPosts(history).forEach((post, order) => { latest.delete(post.listingId); latest.set(post.listingId, { post, order }); });
  return [...latest.values()].sort((a, b) => {
    const at = a.post.publishedAt ?? '', bt = b.post.publishedAt ?? '';
    if (at !== bt) return at && bt ? bt.localeCompare(at) : at ? -1 : 1;
    return b.order - a.order;
  }).map(entry => entry.post);
}

export function withInstagramLinks<T extends { id: string }>(listings: readonly T[], links: ReadonlyMap<string, string>): (T & { instagramUrl?: string })[] {
  return listings.map(listing => ({ ...listing, instagramUrl: links.get(listing.id) }));
}

/** Cabins posted to Instagram first (most recent post first), then the rest, most recently added to the catalog first. */
export function newestPostedFirst<T extends { id: string }>(listings: readonly T[], history: unknown): T[] {
  const rank = new Map(recentInstagramPosts(history).map((post, index) => [post.listingId, index]));
  return listings
    .map((listing, order) => ({ listing, order, rank: rank.get(listing.id) ?? Infinity }))
    .sort((a, b) => a.rank - b.rank || b.order - a.order)
    .map(entry => entry.listing);
}
