import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { assertUniqueSlugs, cabinPath, cabinSlug, splitLocation } from './cabin-pages.mjs';

test('cabin URLs read as town, state code, then address', () => {
  assert.equal(cabinSlug({ title: '287 Dumas Rd', location: 'Forsyth, Georgia' }), 'forsyth-ga-287-dumas-rd');
  assert.equal(cabinSlug({ title: '18371 High Mountain Vw', location: 'Florence, Montana' }), 'florence-mt-18371-high-mountain-vw');
  assert.equal(cabinSlug({ title: '20420 Out Of Bounds Drive', location: 'Rock Cave, West Virginia' }), 'rock-cave-wv-20420-out-of-bounds-drive');
  assert.equal(cabinSlug({ title: 'Lot #4 & Cabin', location: 'Saint-Côme, Québec' }), 'saint-come-quebec-lot-4-and-cabin');
  assert.equal(cabinPath({ title: '287 Dumas Rd', location: 'Forsyth, Georgia' }), 'cabins/forsyth-ga-287-dumas-rd/');
  assert.deepEqual(splitLocation('New Brighton, Pennsylvania'), { town: 'New Brighton', state: 'Pennsylvania', code: 'PA' });
});

test('duplicate cabin URLs are rejected', () => {
  const a = { id: 'a', title: '1 Main St', location: 'Luray, Virginia' };
  assert.throws(() => assertUniqueSlugs([a, { ...a, id: 'b' }]), /share the page URL/);
});

test('every listing in the current feed gets a unique, clean URL', async () => {
  const feed = JSON.parse(await readFile(new URL('../../public/listings.json', import.meta.url), 'utf8'));
  assertUniqueSlugs(feed);
  for (const listing of feed) assert.match(cabinSlug(listing), /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
});
