# Log Cabin Scout: agent guide

A hand-reviewed archive of log cabins for sale, published at https://logcabinscout.com/
and on Instagram (@logcabinscout). One JSON catalog feeds both. React 19, TypeScript,
Vite and SCSS for the site; Node 22 `.mjs` scripts for operations.

## Commands

```bash
npm ci
npm run dev      # local dev server
npm test         # unit tests
npm run build    # typecheck, build, prerender, SEO check
npm run check    # tests + build; run before pushing
```

Every operations command is listed in [README.md](README.md#commands). The comment at
the top of each file in `scripts/` gives its inputs, outputs and network use.

## Folders

- `src/`: the website. `src/lib/` holds logic shared with the scripts.
- `scripts/`: operations commands. `scripts/lib/` holds their logic and tests.
- `data/`: hand-reviewed source data ([field reference](docs/data-files.md)).
- `public/`: static files. `public/listings.json` is generated; never edit it by hand.
- `docs/`: how things work. No plans or status notes.
- `artifacts/`: local output, not committed.
- `supabase/`: unused schema.

## Owner rules

- Never delete old listings or Instagram posts. The site is an archive.
- Publishing a listing does not require a live sale-status check.
- No new external dependencies, services or paid API calls.
- Track work in [GitHub issues](https://github.com/nolawi/logcabinscout/issues), not in docs.
- Never commit secrets or put them in the public feed.

## Changing listings

1. Edit `data/reviewed-listings.json`, by hand or with `npm run review -- --help`.
2. Run `npm run feed:build` and commit `public/listings.json` with it.
3. Run `npm run check`.

Do not advance `lastCheckedAt` unless the facts were checked again at the source.

## Things that go live

- **Website:** merging to `main` does not deploy. `npm run deploy` publishes the current
  remote `main` ([deployment](docs/deployment.md)).
- **Instagram:** `npm run instagram:post -- ID` publishes immediately. Add `--check` to
  validate only. Never retry an ambiguous publish; reconcile the history first
  ([Instagram](docs/instagram.md)).
