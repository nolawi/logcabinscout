import { listingGallery } from './public-listings.mjs';
import { brokerListingGallery } from './bright-listings.mjs';

export function instagramListingGallery(html, url) {
  return new URL(url).hostname === 'www.zillow.com'
    ? listingGallery(html, url)
    : brokerListingGallery(html, url);
}
