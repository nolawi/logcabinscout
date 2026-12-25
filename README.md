# Log Cabin Scout

A hand-reviewed archive of log cabins and log homes for sale across the United
States, published at **https://logcabinscout.com/** and on Instagram as
[@logcabinscout](https://www.instagram.com/logcabinscout/). The website and the
Instagram account share one reviewed listing catalog.

Stack: React, TypeScript, Vite and SCSS for the site; Node `.mjs` scripts for
operations; GitHub Actions for builds, deploys and Instagram publishing. Data is
file-backed JSON in `data/`. A Supabase schema exists in `supabase/` but is not
connected.

Open work is tracked in [GitHub issues](https://github.com/nolawi/logcabinscout/issues).

## Run locally

Use Node 22.6 or newer (CI uses Node 22).

```bash
npm ci
npm run dev      # local dev server
npm test         # unit tests
npm run build    # production build, prerender and SEO check
npm run check    # all of the above checks; run before pushing
```

## Deploy

Deployment is manual. Pushes to `main` only run build checks.
`npm run deploy` dispatches the deploy workflow for the current remote `main`.
See [deployment](docs/deployment.md).

## Listing data

`data/reviewed-listings.json` is the source of truth. Edit it only after checking
the original sale source, then regenerate and commit `public/listings.json`:

```bash
npm run feed:build
```

Never advance `lastCheckedAt` just to keep a listing visible. Older listings stay
on the site with status labels.

## Commands

| Command | What it does |
| --- | --- |
| `npm run review -- --help` | Add candidates, photos and status changes ([review workflow](docs/review-workflow.md)) |
| `npm run discover:public -- NC 6` | Free keyword discovery on public listing pages ([public discovery](docs/public-discovery.md)) |
| `npm run listings:status` | On-demand sale-status check, preview by default ([listing status](docs/listing-status.md)) |
| `npm run discover:broker -- 8` | Free discovery on the Funkhouser broker site ([broker sources](docs/instagram.md#broker-gallery-sources)) |
| `npm run feed:build` | Regenerate `public/listings.json` from the catalog |
| `npm run instagram:drafts` | Prepare two draft posts for preview |
| `npm run instagram:cover -- PHOTO LOCATION PRICE OUTPUT_HTML` | Render one cover from a local photo |
| `npm run instagram:featured -- ID` | Build a featured carousel package |
| `npm run instagram:prepare -- ID` | Refresh a prepared Instagram package ([Instagram](docs/instagram.md)) |
| `npm run instagram:post -- --list` | List or publish prepared Instagram posts ([queue](docs/instagram.md#ready-to-post-queue-fast-path)) |
| `npm run ops:report` | Read-only report comparing `main` with the live site ([deployment](docs/deployment.md#operations-report)) |
| `npm run deploy` | Manual website deploy |

The remaining scripts run only in GitHub Actions or inside `npm run build`; the
comment at the top of each file in `scripts/` says which.

## Ground rules

- Never delete old listings or Instagram posts. The site is an archive.
- No new external dependencies or paid services (including paid RentCast calls).
- Never retry an ambiguous Instagram `media_publish`; reconcile the history first.
- No secrets in the repo, the public feed or the client bundle.

## Reference docs

- Data: [data files](docs/data-files.md), [listings feed](docs/listings-feed.md), [listing status](docs/listing-status.md),
  [property photos](docs/property-photos.md), [saved cabins](docs/saved-cabins.md)
- Discovery: [public discovery](docs/public-discovery.md),
  [discovery pipeline](docs/discovery-pipeline.md),
  [scheduled discovery](docs/scheduled-discovery.md),
  [RentCast](docs/rentcast-integration.md),
  listing sources ([initial](docs/initial-listing-sources.md), [expanded](docs/expanded-listing-sources.md))
- Instagram: [publishing workflow](docs/instagram.md),
  [website links](docs/website-instagram.md)
- Site: [deployment](docs/deployment.md), [SEO and sharing](docs/seo.md),
  [brand guide](docs/brand-guide.md)

Related: the [Madison County, VA guide](https://madisoncova.logcabinscout.com/)
([repo](https://github.com/nolawi/madisoncova)) is a side project linked from the
site footer.
