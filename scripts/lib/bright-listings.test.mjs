import assert from 'node:assert/strict';
import test from 'node:test';
import { brightListingGallery, brokerListingGallery } from './bright-listings.mjs';

const url = 'https://www.funkhousergroup.com/property/example/123/';
const photos = [1, 2, 3, 4].map(id => `https://bright-media01.prd.brightmls.com/bright/images/${id}.jpg`);
const listing = {
  '@type': 'RealEstateListing',
  url,
  description: 'A log cabin on five acres.',
  address: { streetAddress: '123 Example Road', addressLocality: 'Mathias', addressRegion: 'WV' },
  offers: { price: 437000 },
  image: photos.map(url => ({ url })),
};
const field = (key, value) => `<li class="field ${key}"><span>Label:</span><span>${value}</span></li>`;
const page = (record = listing, status = 'ACT') =>
  `<Script type="application/ld+json">${JSON.stringify(record)}</Script>` +
  field('bright-mls', 'WVHD2003884') + field('status', status) +
  field('construction-materials', 'Log');

test('the broker gallery returns a stable MLS ID and distinct source photos', () => {
  const gallery = brightListingGallery(page(), url);
  assert.equal(gallery.listing.id, 'mls:WVHD2003884');
  assert.deepEqual(gallery.photos, photos);
});

test('the broker gallery rejects contracted listings, mismatched identities, and reused photos', () => {
  assert.throws(() => brightListingGallery(page(listing, 'ACT UNDER CONTRACT'), url), /active log home/);
  assert.throws(() => brightListingGallery(page({ ...listing, url: url.replace('/123/', '/456/') }), url), /active log home/);
  assert.throws(() => brightListingGallery(page({ ...listing, image: Array(4).fill({ url: photos[0] }) }), url), /fewer than four/);
});

test('the regional broker gallery preserves MLS identity and distinct WebP source images', () => {
  const regionalPhotos = [1, 2, 3, 4].map(id =>
    `https://d1u39ah4l74ffy.cloudfront.net/img/gallery/1024/${id}/example.webp?t=1796089233`);
  const regionalPage = images => page({ ...listing, image: images.map(url => ({ url })) })
    .replace(field('bright-mls', 'WVHD2003884'), field('caar---gaar---hrar', '684739'));
  const gallery = brokerListingGallery(regionalPage(regionalPhotos), url);
  assert.equal(gallery.listing.id, 'mls:684739');
  assert.deepEqual(gallery.photos, regionalPhotos);
  assert.throws(() => brokerListingGallery(regionalPage([
    ...regionalPhotos.slice(0, 3), regionalPhotos[0].replace('1796089233', '1796089234'),
    'https://example.com/gallery/5.webp',
  ]), url), /fewer than four/);
});
