import { saleStatus } from '../../src/lib/listing-lifecycle.mjs';
import { parsePhoto } from '../../src/lib/photo.mjs';

/**
 * Convert explicitly reviewed, sourced listings including historical homes into the public feed.
 * Does not call RentCast. Do not treat architectural data alone as final review.
 */
const validHttps = (value) => {
  if (typeof value !== 'string') return false;
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};

export function buildFeed(input) {
  if (!Array.isArray(input)) throw new Error('Expected an array of reviewed listings');
  const unique = new Map();
  for (const item of input) {
    if (!item || typeof item !== 'object') continue;
    if (item.verified !== true || !['active','pending','sold','off_market','unknown'].includes(item.status)) continue;
    if (typeof item.id !== 'string' || !item.id.trim()) continue;
    if (typeof item.title !== 'string' || !item.title.trim()) continue;
    if (typeof item.location !== 'string' || !item.location.trim()) continue;
    if (typeof item.price !== 'number' || !Number.isFinite(item.price) || item.price < 0) continue;
    if (!validHttps(item.listingUrl)) continue;
    // Generation is deterministic; the browser labels status freshness without discarding old homes.
    if (typeof item.lastCheckedAt !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(item.lastCheckedAt)) continue;
    const checked = new Date(item.lastCheckedAt);
    if (!Number.isFinite(checked.getTime()) ||
        checked.toISOString().replace('.000Z', 'Z') !== item.lastCheckedAt.replace('.000Z', 'Z')) continue;
    if (unique.has(item.id)) continue;
    unique.set(item.id, {
      id: item.id,
      title: item.title.trim(),
      location: item.location.trim(),
      price: item.price,
      acreage: typeof item.acreage === 'number' && Number.isFinite(item.acreage) && item.acreage >= 0 ? item.acreage : null,
      bedrooms: Number.isInteger(item.bedrooms) && item.bedrooms >= 0 ? item.bedrooms : null,
      bathrooms: typeof item.bathrooms === 'number' && Number.isFinite(item.bathrooms) && item.bathrooms >= 0 ? item.bathrooms : null,
      squareFeet: Number.isInteger(item.squareFeet) && item.squareFeet > 0 ? item.squareFeet : null,
      propertyType: 'Log cabin',
      listingUrl: item.listingUrl,
      photo: parsePhoto(item.photo),
      verified: true,
      saleStatus: saleStatus(item.saleStatus ?? item.status),
      statusCheckedAt: item.statusCheckedAt,
      statusCheckOutcome: item.statusCheckOutcome,
      statusCheckAttemptAt: item.statusCheckAttemptAt,
      statusSourceUrl: item.statusSourceUrl,
      ...(item.featured === true ? { featured: true } : {}),
      lastCheckedAt: checked.toISOString(),
    });
  }
  return [...unique.values()];
}
