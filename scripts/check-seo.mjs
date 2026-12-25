// Assert SEO output of a finished build: metadata, schema, sitemap, cabin pages. Runs inside npm run build.
// Reads dist/; writes nothing. No network, no Instagram.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SITE_URL, SITE_TITLE, SITE_DESCRIPTION} from '../src/lib/seo.mjs';
const dist=new URL('../dist/',import.meta.url);
const html=await readFile(new URL('index.html',dist),'utf8');
assert.ok(html.includes(`<title>${SITE_TITLE.replaceAll('&','&amp;')}</title>`));
assert.ok(html.includes(`name="description" content="${SITE_DESCRIPTION}"`));
assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
assert.ok(html.includes(`rel="canonical" href="${SITE_URL}"`));
const snapshot=JSON.parse(html.match(/<script id="listing-snapshot" type="application\/json">(.*?)<\/script>/s)[1]);
const schema=JSON.parse(html.match(/<script id="site-schema" type="application\/ld\+json">(.*?)<\/script>/s)[1]);
assert.equal((html.match(/<article class="card( card-featured)?">/g)||[]).length,snapshot.records.length);
assert.equal(schema['@graph'].find(node=>node['@type']==='CollectionPage').mainEntity.numberOfItems,snapshot.records.length);
assert.ok(html.includes('<h1 class="sr-only">Log cabins for sale and past listings</h1>'));
assert.ok(!/noindex/i.test(html));
const robots=await readFile(new URL('robots.txt',dist),'utf8');
assert.ok(robots.includes(`Sitemap: ${SITE_URL}sitemap.xml`));
assert.ok(!robots.includes('Disallow: /'));
const sitemap=await readFile(new URL('sitemap.xml',dist),'utf8');
assert.ok(sitemap.includes(`<loc>${SITE_URL}</loc>`));
assert.equal((sitemap.match(/<loc>/g)||[]).length,snapshot.records.length+2);
assert.ok(sitemap.includes(`<loc>${SITE_URL}instagram/</loc>`));
// Generated cabin pages: one per listing, each with its own canonical URL, title, H1 and listing schema.
const cabinUrls=[...sitemap.matchAll(/<loc>(https:\/\/logcabinscout\.com\/cabins\/([a-z0-9-]+)\/)<\/loc>/g)];
assert.equal(cabinUrls.length,snapshot.records.length);
for(const [,url,slug] of cabinUrls){
  const page=await readFile(new URL(`cabins/${slug}/index.html`,dist),'utf8');
  assert.equal((page.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(page.includes(`rel="canonical" href="${url}"`),slug);
  assert.ok(page.includes(`property="og:url" content="${url}"`),slug);
  assert.equal((page.match(/<h1>/g)||[]).length,1,slug);
  assert.ok(page.includes('"@type":"RealEstateListing"'),slug);
  assert.ok(!page.includes('<script type="module"'),slug);
  assert.ok(html.includes(`href="/cabins/${slug}/"`),`homepage links to ${slug}`);
}
// /instagram/ landing page: static, canonical, linked from the homepage footer, every post linked to its cabin page.
const instagram=await readFile(new URL('instagram/index.html',dist),'utf8');
assert.ok(instagram.includes(`rel="canonical" href="${SITE_URL}instagram/"`));
assert.ok(!instagram.includes('<script type="module"'));
assert.equal((instagram.match(/<h1>/g)||[]).length,1);
const instagramPosts=(instagram.match(/<li><a class="instagram-post-title" href="\/cabins\/[a-z0-9-]+\/">/g)||[]).length;
assert.ok(instagramPosts>0,'Instagram page lists posted cabins');
assert.equal(instagramPosts,(instagram.match(/href="https:\/\/www\.instagram\.com\/(?:p|reel)\//g)||[]).length);
assert.ok(html.includes('href="/instagram/"'),'homepage footer links to /instagram/');
const image=await readFile(new URL('social-card.png',dist));
assert.equal(image.subarray(1,4).toString(),'PNG');
assert.equal(image.readUInt32BE(16),1200);assert.equal(image.readUInt32BE(20),630);
for(const field of ['og:title','og:description','og:url','og:image','twitter:card','twitter:image']) assert.ok(html.includes(`="${field}"`));
console.log(`SEO build checks passed: metadata, ${snapshot.records.length} static listings, schema, sitemap, robots, social preview, ${cabinUrls.length} cabin pages, and an Instagram page with ${instagramPosts} posts.`);
