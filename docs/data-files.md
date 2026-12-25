# Data files

Everything in `data/` is committed JSON. Timestamps are UTC ISO 8601. Listing IDs look
like `zillow:76520841` or `mls:VALA2010884`; they are permanent and link these files together.

| File | Edited by | Purpose |
| --- | --- | --- |
| `reviewed-listings.json` | Hand, `npm run review`, `listings:status --apply` | Source of truth for every cabin |
| `instagram-plan.json` | Hand | Which cabins to post, with headline and photo choices |
| `instagram-queue.json` | `instagram:prepare`, `instagram:featured` | Generated post packages |
| `instagram-post-history.json` | The publish workflow | What was posted; prevents duplicates |
| `listing-status-history.json` | `listings:status --apply` | Log of sale-status checks |

## reviewed-listings.json

An array of listings. `npm run feed:build` copies the public fields to
`public/listings.json` and **silently skips** rows that break a required rule.

| Field | Required | Rule |
| --- | --- | --- |
| `id` | yes | Unique string; never change it |
| `title` | yes | Street address |
| `location` | yes | `City, State` with the full state name |
| `price` | yes | Number, USD, no formatting |
| `listingUrl` | yes | HTTPS link to the original listing |
| `status` | yes | `active`, `pending`, `sold`, `off_market` or `unknown` |
| `verified` | yes | Must be `true` |
| `lastCheckedAt` | yes | When the facts were last checked at the source |
| `acreage`, `bedrooms`, `bathrooms`, `squareFeet` | no | Number, or `null` when unknown; never guess. Beds and square feet are integers |
| `photo` | no | `url`, `alt`, `credit`, `sourceUrl`, `width`, `height`; optional `allowCropping`, `variants` ([photos](property-photos.md)) |
| `logConstructionEvidence` | no | Listing text showing it is a log home; not published |
| `featured` | no | `true` shows the Featured badge and puts the cabin first |
| `discoveryId` | no | Candidate ID, when it differs from `id` |
| `saleStatus`, `statusCheckedAt`, `statusCheckAttemptAt`, `statusCheckOutcome`, `statusSourceUrl`, `statusEvidence` | no | Written by the status and review commands; don't edit by hand ([status](listing-status.md)) |

## instagram-plan.json

`{ "version": 1, "posts": [...] }`. A standard four-slide entry has:

- `id`: lowercase slug such as `forsyth-ga`
- `listingId`: the listing's `id`
- `coverLocation`: text on the cover, such as `Forsyth, GA`
- `headline`: one short line, at most 100 characters
- `photoIndexes`: gallery positions for `cover`, `exterior`, `land` and `interior`; four different photos
- `notes` (optional): a material fact to show in the caption
- `extraTag` (optional): one hashtag the listing supports, such as `#BlueRidgeMountains`

An entry with `"format": "featured"` has `where`, `story`, `credit`, a `listing` object
and 5–10 `slides` (`role`, `sourceUrl`, and a `label` on every slide but the first)
instead of `coverLocation` and `photoIndexes`.

## Generated files

Don't edit `instagram-queue.json` by hand; change the plan and prepare it again.

In `instagram-post-history.json`, `posts` holds one entry per posted cabin (`listingId`,
`state`, `mediaId`, `permalink`, times) and `failedAttempts` holds confirmed failures. Edit
it only to reconcile a publish, as described in [Instagram](instagram.md).

`listing-status-history.json` has `attempts` (every check) and `changes` (status changes).
