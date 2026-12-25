// Regenerate the public listing feed from the reviewed catalog. Run: npm run feed:build
// Reads data/reviewed-listings.json; writes public/listings.json. No network, no Instagram.
import { readFile, writeFile } from 'node:fs/promises';
import { buildFeed } from './lib/build-feed.mjs';

const source = JSON.parse(await readFile(new URL('../data/reviewed-listings.json', import.meta.url), 'utf8'));
const feed = buildFeed(source);
await writeFile(new URL('../public/listings.json', import.meta.url), JSON.stringify(feed, null, 2) + '\n');
console.log(`Published ${feed.length} reviewed listings (including historical homes) to public/listings.json`);
