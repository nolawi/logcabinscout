import { cabinPath, splitLocation } from './cabin-pages.mjs';

export const SITE_URL = 'https://logcabinscout.com/';
export const SITE_TITLE = 'Log Cabins for Sale & Past Listings | Log Cabin Scout';
export const SITE_DESCRIPTION = 'Browse log cabins for sale and past listings. Compare property photos, last-listed prices, acreage, and status labels, with links to the original sources.';

/** Safe for inline application/json and JSON-LD script elements. */
export const serializeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const ORGANIZATION = {
  '@type': 'Organization', '@id': SITE_URL + '#organization', name: 'Log Cabin Scout', url: SITE_URL,
  logo: SITE_URL + 'logo-mark.svg', sameAs: ['https://www.instagram.com/logcabinscout/', 'https://madisoncova.logcabinscout.com/'],
};

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

/** Title, description and canonical URL for a generated cabin page. */
export function cabinMeta(listing) {
  const { town, code } = splitLocation(listing.location);
  const sold = listing.saleStatus === 'sold';
  const facts = [
    usd.format(listing.price),
    listing.acreage == null ? null : `${listing.acreage.toLocaleString('en-US')} acres`,
    listing.bedrooms == null ? null : `${listing.bedrooms} beds`,
    listing.bathrooms == null ? null : `${listing.bathrooms} baths`,
    listing.squareFeet == null ? null : `${listing.squareFeet.toLocaleString('en-US')} sq ft`,
  ].filter(Boolean).join(', ');
  return {
    url: SITE_URL + cabinPath(listing),
    title: `${listing.title}, ${town}, ${code}: Log Cabin${sold ? '' : ' for Sale'} | Log Cabin Scout`,
    description: `Log cabin${sold ? '' : ' for sale'} at ${listing.title}, ${listing.location}: ${facts}. Photos, details and a link to the original listing.`,
  };
}

/** RealEstateListing JSON-LD for one generated cabin page. */
export function cabinStructuredData(listing) {
  const { url, title, description } = cabinMeta(listing);
  const { town, state } = splitLocation(listing.location);
  const image = listing.photo?.url?.startsWith('https://') ? listing.photo.url : listing.photo ? SITE_URL + listing.photo.url.replace(/^\//, '') : undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION,
      {
        '@type': 'RealEstateListing', '@id': url + '#listing', url, name: title.replace(' | Log Cabin Scout', ''), description,
        ...(listing.lastCheckedAt ? { dateModified: listing.lastCheckedAt } : {}),
        ...(image ? { image: { '@type': 'ImageObject', contentUrl: image, caption: listing.photo.alt, creditText: listing.photo.credit } } : {}),
        ...(listing.saleStatus === 'sold' ? {} : { offers: { '@type': 'Offer', price: listing.price, priceCurrency: 'USD', ...(listing.listingUrl ? { url: listing.listingUrl } : {}) } }),
        contentLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', streetAddress: listing.title, addressLocality: town, addressRegion: state, addressCountry: 'US' } },
        isPartOf: { '@id': SITE_URL + '#website' },
        provider: { '@id': SITE_URL + '#organization' },
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Log cabins for sale', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: `${listing.title}, ${listing.location}`, item: url },
        ],
      },
    ],
  };
}

export function structuredData(listings) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION,
      { '@type': 'WebSite', '@id': SITE_URL + '#website', url: SITE_URL, name: 'Log Cabin Scout', description: SITE_DESCRIPTION, inLanguage: 'en-US', publisher: { '@id': SITE_URL + '#organization' } },
      {
        '@type': 'CollectionPage', '@id': SITE_URL + '#collection', url: SITE_URL,
        name: SITE_TITLE, description: SITE_DESCRIPTION, isPartOf: { '@id': SITE_URL + '#website' },
        relatedLink: ['https://madisoncova.logcabinscout.com/'],
        mainEntity: {
          '@type': 'ItemList', numberOfItems: listings.length,
          itemListElement: listings.map((listing, index) => ({
            '@type': 'ListItem', position: index + 1, name: `${listing.title}, ${listing.location}${listing.statusLabel ? ` — ${listing.statusLabel}` : ''}`, url: SITE_URL + cabinPath(listing),
          })),
        },
      },
    ],
  };
}
