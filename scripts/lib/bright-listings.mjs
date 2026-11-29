import { cabinEvidence } from './public-listings.mjs';

export const brightField = (html, key) =>
  html.match(new RegExp(`<li class="field ${key}">\\s*<span[^>]*>[^<]*</span>\\s*<span[^>]*>([^<]*)</span>`, 'i'))?.[1].trim();

export function brightListingRecord(html, href) {
  const documents = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  return documents.map(match => {
    try { return JSON.parse(match[1]); } catch { return undefined; }
  }).find(record => record?.['@type'] === 'RealEstateListing' && record.url === href);
}

export function brightListingGallery(html, url) {
  const source = new URL(url);
  if (source.protocol !== 'https:' ||
      source.hostname !== 'www.funkhousergroup.com' ||
      source.username || source.password) throw new Error('Unsupported Bright MLS listing URL');

  const listing = brightListingRecord(html, source.href);
  const field = key => brightField(html, key);
  const summary = key => html.match(new RegExp(`<li class="${key} long">\\s*<span>([\\d,.]+)</span>`, 'i'))?.[1];
  const numeric = value => value == null ? null : Number(value.replaceAll(',', ''));
  const mls = field('bright-mls');
  const evidence = cabinEvidence(listing?.description);
  const address = listing?.address;
  const price = listing?.offers?.price;
  if (!/^[A-Z]{2,5}\d{6,}$/i.test(mls ?? '') || field('status') !== 'ACT' ||
      !address?.streetAddress || !address.addressLocality || !address.addressRegion ||
      !Number.isFinite(price) || price <= 0 || !evidence.length ||
      !/\blog\b/i.test(field('construction-materials') ?? '')) throw new Error('Bright MLS listing is not a confirmed active log home');

  const photos = [...new Set((listing.image ?? []).map(image => image?.url).filter(url =>
    typeof url === 'string' && /^https:\/\/bright-media\d+\.prd\.brightmls\.com\/bright\/images\/[\w/.-]+\.jpg$/i.test(url)
  ))];
  if (photos.length < 4) throw new Error('Bright MLS listing has fewer than four source photos');
  const fullBaths = numeric(summary('fullbath'));
  const halfBaths = numeric(summary('halfbaths'));
  return { listing: {
    id: `mls:${mls.toUpperCase()}`, source: 'Bright MLS',
    address: address.streetAddress, city: address.addressLocality, state: address.addressRegion,
    price, acreage: numeric(summary('acreage')), bedrooms: numeric(summary('bedrooms')),
    bathrooms: fullBaths == null ? null : fullBaths + (halfBaths ?? 0) / 2,
    squareFeet: listing.floorSize?.unitCode === 'FTK' ? listing.floorSize.value : null,
    listingUrl: source.href, evidence, credit: listing.offers?.seller?.name,
  }, photos };
}
