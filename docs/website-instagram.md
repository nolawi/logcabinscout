# Website and Instagram listing links

The website joins `data/instagram-post-history.json` to the existing listing feed
by exact `listingId` / `id`. Only `published` records with an HTTPS Instagram
`/p/` or `/reel/` permalink are included. Pending, failed, malformed, and old
media-ID-only records remain unlinked; no permalink is guessed. If there are
multiple confirmed entries, the last valid ledger entry wins.

`src/lib/instagram.ts` validates the public links and joins them to the current
listings without mutating the feed or introducing history-only properties.
The source-validation rules still apply; older homes stay visible with status labels. Instagram records
never renew a property's review date or override its price or sale source.

Cards keep the original source links and add a secondary “View on Instagram”
link. There is no Instagram-only filter or promotional badge. Existing search,
state, price, sort and saved controls continue to operate on the whole collection.

Every page header and footer links to the @logcabinscout profile. The footer also
links to `/instagram/`, a static page generated at build time
(`src/components/InstagramPage.tsx`, `recentInstagramPosts` in `src/lib/instagram.ts`).
It lists each retained cabin with a confirmed post once, newest post first, with a
link to its cabin page and to the post. It is plain links: no embedded feed, images,
badges or filter. It suits the Instagram profile link
(`https://logcabinscout.com/instagram/`) and is in the sitemap.

The history is read at build time, shared by prerendering and client rendering.
New post links appear on the website after the next manual website build/deploy;
posting to Instagram alone does not redeploy the website. No Meta requests,
tokens, database connection, or account management are needed in the browser.
