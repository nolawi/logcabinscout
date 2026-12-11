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
  return brokerListingGallery(html, url, false);
}

export function brokerListingGallery(html, url, allowRegional = true) {
  const source = new URL(url);
  if (source.protocol !== 'https:' ||
      source.hostname !== 'www.funkhousergroup.com' ||
      source.username || source.password) throw new Error('Unsupported broker listing URL');

  const listing = brightListingRecord(html, source.href);
  const field = key => brightField(html, key);
  const summary = key => html.match(new RegExp(`<li class="${key} long">\\s*<span>([\\d,.]+)</span>`, 'i'))?.[1];
  const numeric = value => value == null ? null : Number(value.replaceAll(',', ''));
  const bright = field('bright-mls');
  const regional = allowRegional && !bright;
  const mls = regional ? field('caar---gaar---hrar') : bright;
  const mlsPattern = regional ? /^\d{6,}$/ : /^[A-Z]{2,5}\d{6,}$/i;
  const evidence = cabinEvidence(listing?.description);
  const address = listing?.address;
  const price = listing?.offers?.price;
  if (!mlsPattern.test(mls ?? '') || field('status') !== 'ACT' ||
      !address?.streetAddress || !address.addressLocality || !address.addressRegion ||
      !Number.isFinite(price) || price <= 0 || !evidence.length ||
      !/\blog\b/i.test(field('construction-materials') ?? '')) throw new Error('Broker listing is not a confirmed active log home');

  const photoPattern = regional
    ? /^https:\/\/d1u39ah4l74ffy\.cloudfront\.net\/img\/[\w/-]+\.webp(?:\?t=\d+)?$/i
    : /^https:\/\/bright-media\d+\.prd\.brightmls\.com\/bright\/images\/[\w/.-]+\.jpg$/i;
  const images = Array.isArray(listing.image) ? listing.image : [];
  const photos = [...new Map(images.map(image => image?.url)
    .filter(url => typeof url === 'string' && photoPattern.test(url))
    .map(url => [new URL(url).pathname, url])).values()];
  if (photos.length < 4) throw new Error('Broker listing has fewer than four source photos');
  const fullBaths = numeric(summary('fullbath'));
  const halfBaths = numeric(summary('halfbaths'));
  return { listing: {
    id: `mls:${mls.toUpperCase()}`, source: regional ? 'CAAR–GAAR–HRAR MLS' : 'Bright MLS',
    address: address.streetAddress, city: address.addressLocality, state: address.addressRegion,
    price, acreage: numeric(summary('acreage')), bedrooms: numeric(summary('bedrooms')),
    bathrooms: fullBaths == null ? null : fullBaths + (halfBaths ?? 0) / 2,
    squareFeet: listing.floorSize?.unitCode === 'FTK' ? listing.floorSize.value : null,
    listingUrl: source.href, evidence, credit: listing.offers?.seller?.name,
  }, photos };
}
