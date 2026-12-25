import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { buildFeed } from './build-feed.mjs';
const good = {
  id: 'source:123', title: 'Verified log home', location: 'Example, VA',
  price: 200000, acreage: 2, listingUrl: 'https://example.org/listing/123',
  status: 'active', verified: true, lastCheckedAt: '2026-11-06T12:00:00Z',
};
test('publishes reviewed listings including retained historical homes', () => {
  assert.equal(buildFeed([good]).length, 1);
  assert.equal(buildFeed([{...good, verified: false}]).length, 0);
  assert.equal(buildFeed([{...good, status: 'sold'}])[0].saleStatus, 'sold');
  assert.equal(buildFeed([{...good, status: 'needs-review'}]).length, 0);
});
test('retains old review dates without inventing fresh checks and rejects unsourced records', () => {
  assert.equal(buildFeed([{...good, lastCheckedAt: '2026-09-01T12:00:00Z'}])[0].lastCheckedAt, '2026-09-01T12:00:00.000Z');
  assert.equal(buildFeed([{...good, listingUrl: 'javascript:alert(1)'}]).length, 0);
});
test('deduplicates by listing id', () => {
  assert.equal(buildFeed([good, good]).length, 1);
});
test('rejects malformed records', () => {
  assert.equal(buildFeed([null, {}, {...good, price: -1}]).length, 0);
});

test('rejects invalid review dates without manufacturing verification dates', () => {
  for (const lastCheckedAt of [undefined, null, '', 'bad', '2026-02-30T12:00:00Z', '2026-11-07']) {
    assert.deepEqual(buildFeed([{ ...good, lastCheckedAt }]), []);
  }
});

test('optional home facts retain sourced numbers while invalid or unknown values stay null',()=>{
 const [known]=buildFeed([{...good,bedrooms:3,bathrooms:2.5,squareFeet:1250}]);
 assert.equal(known.bedrooms,3);assert.equal(known.bathrooms,2.5);assert.equal(known.squareFeet,1250);
 const [unknown]=buildFeed([{...good,bedrooms:-1,bathrooms:Infinity,squareFeet:0}]);
 assert.equal(unknown.bedrooms,null);assert.equal(unknown.bathrooms,null);assert.equal(unknown.squareFeet,null);
});

test('the committed feed matches the reviewed catalog and drops no listing', async () => {
  const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
  const reviewed = await read('../../data/reviewed-listings.json');
  const feed = buildFeed(reviewed);
  assert.equal(feed.length, reviewed.length, 'A reviewed listing breaks a required rule; see docs/data-files.md');
  assert.deepEqual(await read('../../public/listings.json'), JSON.parse(JSON.stringify(feed)), 'Run npm run feed:build');
});
