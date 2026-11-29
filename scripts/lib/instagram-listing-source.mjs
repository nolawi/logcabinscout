import { listingGallery } from './public-listings.mjs';
import { brightListingGallery } from './bright-listings.mjs';

export function instagramListingGallery(html, url) {
  return new URL(url).hostname === 'www.zillow.com'
    ? listingGallery(html, url)
    : brightListingGallery(html, url);
}
