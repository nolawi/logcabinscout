# Search and sharing

The canonical homepage is `https://logcabinscout.com/`. The title and description
identify the site as a curated log-cabin-for-sale collection without claiming
complete nationwide coverage. Open Graph and Twitter metadata reference the
1200×630 branded `public/social-card.png` preview. No analytics or paid SEO service
is required.

## Static HTML and client behavior

`npm run build` runs Vite, then `scripts/prerender-site.mjs`. Prerendering uses
the existing React app and validated current feed to put the actual collection
into `dist/index.html`. Crawlers and JavaScript-disabled browsers receive real
property titles, prices, locations, photos, and source links rather than an empty
root. The visible minimal design is unchanged; its accessible page heading remains.

A safely escaped JSON snapshot lets React hydrate that same markup. On mounting,
the client rechecks freshness using the visitor's clock, fetches the current feed,
and retains the usual search/filter/sort behavior. Schema updates when listing
status labels change or the feed fails. Snapshot JSON and JSON-LD escape HTML-sensitive text.

Static HTML is a release-time snapshot: it does not update by itself. Regenerate
and redeploy when the collection changes. A crawler that never runs JavaScript
sees the last deployed snapshot until a new release.

## Crawl files and structured data

The build emits:

- `robots.txt`, allowing public pages and pointing to the sitemap.
- One generated page per listing at `/cabins/<town>-<state>-<address>/`
  (for example `/cabins/forsyth-ga-287-dumas-rd/`), built from a single
  template (`src/components/CabinPage.tsx`) by `scripts/prerender-site.mjs`.
  Nothing is maintained per listing: pages appear on the next build. Each has
  its own title, description, canonical, Open Graph image, `RealEstateListing`
  JSON-LD, the original-listing link, the Instagram post link when one exists,
  and links to other cabins in the same state. These pages ship no client script.
  The build fails if two listings would share a URL. Homepage cards link to them.
- `sitemap.xml`, listing the homepage and every cabin page with `lastmod`.
- `WebSite` and `CollectionPage`/`ItemList` JSON-LD describing the source-linked
  collection. This does not claim Google rich-result eligibility or create
  unsupported product offers or ratings.

`scripts/check-seo.mjs` runs as part of every production build and checks metadata,
static card/snapshot/schema counts, crawl files, and social preview dimensions.
Unit tests cover safe JSON embedding and accurate structured-data output.

## After deploying

Check `/robots.txt`, `/sitemap.xml`, and page source on the live domain. Use Google
Search Console to verify a domain or URL-prefix property and submit
`https://logcabinscout.com/sitemap.xml`. Inspect the homepage URL and request indexing.
Domain verification requires access to the domain's DNS settings; a URL-prefix
property can instead use a supplied verification HTML file or meta tag. Do not
invent a verification token or add one until Google supplies it.

The domain property is verified in Google Search Console through a DNS TXT
record, and the sitemap is submitted there. Sitemap acceptance does not
establish indexing; indexing and rankings are controlled by search engines.
