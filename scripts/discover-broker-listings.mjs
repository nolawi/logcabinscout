// Scan the public Funkhouser collection and save review candidates without changing the catalog.
// Run: npm run discover:broker -- [1-12 detail pages]
// Reads the catalog and queue data; writes review candidates to artifacts/. Network: broker pages. No Instagram.
import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { brokerListingGallery } from './lib/bright-listings.mjs';

const run = promisify(execFile);
const limit = Number(process.argv[2] ?? 8);
if (!Number.isInteger(limit) || limit < 1 || limit > 12) throw new Error('Usage: npm run discover:broker -- [1–12 detail pages]');
const broker = 'https://www.funkhousergroup.com';
const fetchPage = async url => (await run('curl', [
  '--fail', '--silent', '--show-error', '--proto', '=https', '--max-time', '15', url,
], { maxBuffer: 4 * 1024 * 1024 })).stdout;
const data = async file => JSON.parse(await readFile(new URL('../data/' + file, import.meta.url), 'utf8'));
const [reviewed, history, queue, collection] = await Promise.all([
  data('reviewed-listings.json'), data('instagram-post-history.json'), data('instagram-queue.json'),
  fetchPage(broker + '/by-lifestyle/cabins-log-homes/'),
]);
const knownIds = new Set([...reviewed.map(row => row.id), ...history.posts.map(row => row.listingId), ...queue.posts.map(row => row.listing.id)]);
const addressKey = (address, city) => (address + ' ' + city).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const knownAddresses = new Set(reviewed.map(row => addressKey(row.title, row.location.split(',')[0])));
const links = [...new Set([...collection.matchAll(/href="(\/property\/[a-z0-9-]+\/\d+\/)"/gi)].map(match => match[1]))].slice(0, limit);
if (!links.length) throw new Error('Broker collection did not return any identifiable listing links');
const candidates = [];
const skipped = [];
for (const path of links) {
  const url = broker + path;
  try {
    const { listing, photos } = brokerListingGallery(await fetchPage(url), url);
    const address = addressKey(listing.address, listing.city);
    if (knownIds.has(listing.id) || knownAddresses.has(address)) continue;
    knownIds.add(listing.id);
    knownAddresses.add(address);
    candidates.push({ ...listing, classification: 'possible-cabin', status: 'needs-review', verified: false, photoCount: photos.length });
  } catch (error) {
    skipped.push({ url, reason: error.message.trimEnd().split('\n').at(-1) });
  }
}
const output = new URL('../artifacts/broker-candidates.json', import.meta.url);
await mkdir(new URL('../artifacts/', import.meta.url), { recursive: true });
await writeFile(output, JSON.stringify({ retrievedAt: new Date().toISOString(), inspected: links.length, candidates, skipped }, null, 2) + '\n');
console.log(`${candidates.length} candidates for review from ${links.length} broker detail pages. No paid requests, catalog changes, or posts.`);
