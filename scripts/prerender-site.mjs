// Prerender the homepage, cabin pages, /instagram/, robots.txt and sitemap.xml. Runs inside npm run build.
// Reads dist/, public/listings.json and data/; writes dist/. No network, no Instagram.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { serializeJson, structuredData, cabinMeta, cabinStructuredData, SITE_URL, SITE_TITLE } from '../src/lib/seo.mjs';
import { assertUniqueSlugs, cabinPath, splitLocation } from '../src/lib/cabin-pages.mjs';

const INSTAGRAM_PAGE_URL = SITE_URL + 'instagram/';
const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const attr = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
/** Replace the content of an existing tag in the built template; fail loudly if the template changes shape. */
function setTag(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`Template is missing ${pattern}`);
  return html.replace(pattern, (_, open, close) => `${open}${attr(value)}${close}`);
}
const meta = (key, html, value) => setTag(html, new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`), value);

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
try {
  const { default: App } = await server.ssrLoadModule('/src/App.tsx');
  const { default: CabinPage } = await server.ssrLoadModule('/src/components/CabinPage.tsx');
  const { parseListings } = await server.ssrLoadModule('/src/lib/listings.ts');
  const { default: InstagramPage } = await server.ssrLoadModule('/src/components/InstagramPage.tsx');
  const { publishedInstagramLinks, recentInstagramPosts, withInstagramLinks } = await server.ssrLoadModule('/src/lib/instagram.ts');
  const feed = await readJson('../public/listings.json');
  const renderedAt = Date.now();
  const listings = parseListings(feed, renderedAt);
  assertUniqueSlugs(listings);
  const included = new Set(listings.map(item => item.id));
  const initialFeed = { records: feed.filter(item => included.has(item.id)), renderedAt };
  const markup = renderToString(createElement(App, { initialFeed }));
  const path = new URL('../dist/index.html', import.meta.url);
  const template = await readFile(path, 'utf8');
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing prerender root');
  let html = template.replace('<div id="root"></div>', () => `<div id="root">${markup}</div><script id="listing-snapshot" type="application/json">${serializeJson(initialFeed)}</script>`);
  html = html.replace('</head>', () => `<script id="site-schema" type="application/ld+json">${serializeJson(structuredData(listings))}</script></head>`);
  await writeFile(path, html);

  // One static page per listing from a single template. No client script: the page is plain HTML and CSS.
  const postHistory = await readJson('../data/instagram-post-history.json');
  const cabins = withInstagramLinks(listings, publishedInstagramLinks(postHistory));
  const headlines = new Map((await readJson('../data/instagram-plan.json')).posts.map(post => [post.listingId, post.headline]));
  const year = new Date(renderedAt).getFullYear();
  const pageTemplate = template.replace(/<script type="module"[^>]*><\/script>\s*/g, '').replace(/<link rel="modulepreload"[^>]*>\s*/g, '');
  /** A static page (no client script) from the built template, with its own canonical URL, title and description. */
  const staticPage = (body, { url, title, description, type }) => {
    let page = pageTemplate.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
    page = setTag(page, /(<title>)[^<]*(<\/title>)/, title);
    page = setTag(page, /(<link rel="canonical" href=")[^"]*(")/, url);
    page = meta('description', page, description);
    page = meta('og:type', page, type);
    page = meta('og:url', page, url);
    for (const key of ['og:title', 'twitter:title']) page = meta(key, page, title);
    for (const key of ['og:description', 'twitter:description']) page = meta(key, page, description);
    return page;
  };
  for (const cabin of cabins) {
    const state = splitLocation(cabin.location).state;
    const nearby = cabins.filter(other => other.id !== cabin.id && splitLocation(other.location).state === state).slice(0, 8);
    const body = renderToStaticMarkup(createElement(CabinPage, { cabin, headline: headlines.get(cabin.id), nearby, year }));
    const { url, title, description } = cabinMeta(cabin);
    let page = staticPage(body, { url, title, description, type: 'article' });
    if (cabin.photo?.url.startsWith('https://')) {
      for (const key of ['og:image', 'twitter:image']) page = meta(key, page, cabin.photo.url);
      page = meta('og:image:width', page, cabin.photo.width);
      page = meta('og:image:height', page, cabin.photo.height);
      page = meta('og:image:alt', page, cabin.photo.alt);
    }
    page = page.replace('</head>', () => `<script type="application/ld+json">${serializeJson(cabinStructuredData(cabin))}</script></head>`);
    const dir = new URL(`../dist/${cabinPath(cabin)}`, import.meta.url);
    await mkdir(dir, { recursive: true });
    await writeFile(new URL('index.html', dir), page);
  }

  // /instagram/: every retained cabin that has a confirmed Instagram post, newest post first. Link-in-bio landing page.
  const byId = new Map(cabins.map(cabin => [cabin.id, cabin]));
  const posts = recentInstagramPosts(postHistory).filter(post => byId.has(post.listingId)).map(post => ({ ...post, cabin: byId.get(post.listingId) }));
  const instagramBody = renderToStaticMarkup(createElement(InstagramPage, { posts, year }));
  const instagramDir = new URL('../dist/instagram/', import.meta.url);
  await mkdir(instagramDir, { recursive: true });
  await writeFile(new URL('index.html', instagramDir), staticPage(instagramBody, {
    url: INSTAGRAM_PAGE_URL, type: 'website', title: 'Log Cabins from Our Instagram | Log Cabin Scout',
    description: `The ${posts.length} log cabins posted on @logcabinscout, newest first, with photos, prices and links to each listing.`,
  }));

  const day = value => value ? `<lastmod>${value.slice(0, 10)}</lastmod>` : '';
  const newest = listings.map(item => item.lastCheckedAt).filter(Boolean).sort().at(-1);
  const urls = [`<url><loc>${SITE_URL}</loc>${day(newest)}</url>`, `<url><loc>${INSTAGRAM_PAGE_URL}</loc></url>`, ...listings.map(item => `<url><loc>${SITE_URL}${cabinPath(item)}</loc>${day(item.lastCheckedAt)}</url>`)];
  await writeFile(new URL('../dist/robots.txt', import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);
  await writeFile(new URL('../dist/sitemap.xml', import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
  console.log(`Prerendered ${listings.length} retained listings, ${cabins.length} cabin pages and an Instagram page with ${posts.length} posts: ${SITE_TITLE}`);
} finally { await server.close(); }
