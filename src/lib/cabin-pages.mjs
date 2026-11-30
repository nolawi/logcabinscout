// One generated page per listing, at a readable URL such as /cabins/forsyth-ga-287-dumas-rd/.
// Built from the listing feed at release time; nothing to maintain per listing.

const STATE_CODES = {
  Alabama: 'al', Alaska: 'ak', Arizona: 'az', Arkansas: 'ar', California: 'ca', Colorado: 'co', Connecticut: 'ct', Delaware: 'de',
  Florida: 'fl', Georgia: 'ga', Hawaii: 'hi', Idaho: 'id', Illinois: 'il', Indiana: 'in', Iowa: 'ia', Kansas: 'ks', Kentucky: 'ky',
  Louisiana: 'la', Maine: 'me', Maryland: 'md', Massachusetts: 'ma', Michigan: 'mi', Minnesota: 'mn', Mississippi: 'ms', Missouri: 'mo',
  Montana: 'mt', Nebraska: 'ne', Nevada: 'nv', 'New Hampshire': 'nh', 'New Jersey': 'nj', 'New Mexico': 'nm', 'New York': 'ny',
  'North Carolina': 'nc', 'North Dakota': 'nd', Ohio: 'oh', Oklahoma: 'ok', Oregon: 'or', Pennsylvania: 'pa', 'Rhode Island': 'ri',
  'South Carolina': 'sc', 'South Dakota': 'sd', Tennessee: 'tn', Texas: 'tx', Utah: 'ut', Vermont: 'vt', Virginia: 'va',
  Washington: 'wa', 'West Virginia': 'wv', Wisconsin: 'wi', Wyoming: 'wy',
};

const slugify = value => String(value).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** "Forsyth, Georgia" -> { town: "Forsyth", state: "Georgia", code: "GA" } */
export function splitLocation(location) {
  const parts = String(location ?? '').split(',').map(part => part.trim()).filter(Boolean);
  const state = parts.length > 1 ? parts.at(-1) : '';
  const town = parts.length > 1 ? parts.slice(0, -1).join(', ') : parts[0] ?? '';
  const code = STATE_CODES[state] ? STATE_CODES[state].toUpperCase() : state;
  return { town, state, code };
}

/** Town, state code, then street address: "forsyth-ga-287-dumas-rd". */
export function cabinSlug({ title, location }) {
  const { town, code } = splitLocation(location);
  return slugify(`${town} ${code} ${title}`);
}

/** Site-relative path without a leading slash, e.g. "cabins/forsyth-ga-287-dumas-rd/". */
export const cabinPath = cabin => `cabins/${cabinSlug(cabin)}/`;

/** Throws if two listings would share a URL, so a release never silently overwrites a page. */
export function assertUniqueSlugs(listings) {
  const seen = new Map();
  for (const listing of listings) {
    const slug = cabinSlug(listing);
    if (!slug) throw new Error(`Listing ${listing.id} has no usable page URL`);
    if (seen.has(slug)) throw new Error(`Listings ${seen.get(slug)} and ${listing.id} share the page URL /cabins/${slug}/`);
    seen.set(slug, listing.id);
  }
}
