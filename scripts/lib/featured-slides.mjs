// Featured carousel: a framed, editorial 4:5 format for cabins we want to spotlight.
// Every slide is 1080x1350. Photos are shown whole (never cropped) inside a dark frame.
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const dollars = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
const photoPattern = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const FEATURED_SIZE = { width: 1080, height: 1350 };

export function featuredFacts(listing) {
  return [
    listing.bedrooms == null ? null : `${listing.bedrooms} ${listing.bedrooms === 1 ? 'bed' : 'beds'}`,
    listing.bathrooms == null ? null : `${listing.bathrooms} ${listing.bathrooms === 1 ? 'bath' : 'baths'}`,
    listing.squareFeet == null ? null : `${listing.squareFeet.toLocaleString('en-US')} sq ft`,
    listing.acreage == null ? null : `${listing.acreage.toLocaleString('en-US')} acres`,
  ].filter(Boolean).join(' · ');
}

const style = `*{box-sizing:border-box}html,body{margin:0;padding:0}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;background:#1d2620;color:#f2eadb;font-family:Georgia,'Liberation Serif','DejaVu Serif',serif}
.top{position:absolute;left:60px;right:60px;top:52px;display:flex;justify-content:space-between;align-items:center;font-family:Arial,'Liberation Sans',sans-serif;font-size:22px;letter-spacing:5px;text-transform:uppercase}
.badge{color:#d4ad62;font-weight:700}.brand{color:#a9b3a6}
.rule{position:absolute;left:60px;right:60px;top:100px;height:2px;background:#d4ad62;opacity:.55}
.photo{position:absolute;left:60px;right:60px;display:flex;align-items:center;justify-content:center}
.photo img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;box-shadow:0 10px 40px rgba(0,0,0,.45)}
.cover .photo{top:130px;height:660px}.cover .photo img{width:100%;height:100%;object-fit:cover}
.info{position:absolute;left:60px;right:60px;top:830px;text-align:center}
.headline{font-size:62px;line-height:1.1;margin:0 0 22px}
.where{font-family:Arial,'Liberation Sans',sans-serif;font-size:26px;letter-spacing:6px;text-transform:uppercase;color:#d4ad62;margin-bottom:26px}
.price{font-size:84px;line-height:1;margin-bottom:22px}
.facts{font-family:Arial,'Liberation Sans',sans-serif;font-size:28px;color:#cfd6cc}
.swipe{position:absolute;bottom:48px;left:0;right:0;text-align:center;font-family:Arial,'Liberation Sans',sans-serif;font-size:20px;letter-spacing:5px;text-transform:uppercase;color:#a9b3a6}
.inner .photo{top:140px;height:1010px}
.label{position:absolute;left:60px;right:60px;top:1180px;text-align:center;font-size:46px;font-style:italic;line-height:1.15}
.count{position:absolute;left:0;right:0;bottom:48px;text-align:center;font-family:Arial,'Liberation Sans',sans-serif;font-size:20px;letter-spacing:5px;color:#a9b3a6}`;

const page = body => `<!doctype html><html><head><meta charset="utf-8"><style>${style}</style></head><body>${body}</body></html>`;

/** Returns one HTML document per slide, cover first. */
export function renderFeaturedSlides({ listing, headline, where, slides, kicker = '★ Featured cabin' }) {
  if (typeof headline !== 'string' || !headline.trim() || headline.length > 60) throw new Error('Featured headline must be 1–60 characters.');
  if (typeof where !== 'string' || !where.trim()) throw new Error('Featured location line is required.');
  if (!Number.isFinite(listing?.price) || listing.price <= 0) throw new Error('Featured price must be positive.');
  if (!Array.isArray(slides) || slides.length < 5 || slides.length > 10) throw new Error('A featured carousel needs 5–10 slides.');
  for (const [index, slide] of slides.entries()) {
    if (!photoPattern.test(slide.photoData ?? '')) throw new Error(`Slide ${index + 1} needs an embedded photograph.`);
    if (index > 0 && (typeof slide.label !== 'string' || !slide.label.trim() || slide.label.length > 48)) throw new Error(`Slide ${index + 1} needs a short label.`);
  }
  const total = slides.length;
  const top = `<div class="top"><span class="badge">${escape(kicker)}</span><span class="brand">Log Cabin Scout</span></div><div class="rule"></div>`;
  return slides.map((slide, index) => index === 0
    ? page(`<section class="slide cover">${top}<div class="photo"><img src="${slide.photoData}" alt=""></div><div class="info"><h1 class="headline">${escape(headline.trim())}</h1><div class="where">${escape(where.trim())}</div><div class="price">${escape(dollars(listing.price))}</div><div class="facts">${escape(featuredFacts(listing))}</div></div><div class="swipe">Swipe for the tour →</div></section>`)
    : page(`<section class="slide inner">${top}<div class="photo"><img src="${slide.photoData}" alt=""></div><div class="label">${escape(slide.label.trim())}</div><div class="count">${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</div></section>`));
}

export function buildFeaturedCaption({ listing, headline, story, credit }) {
  if (typeof story !== 'string' || !story.trim()) throw new Error('A featured caption needs a short story.');
  const state = listing.location.split(',').at(-1).trim().replace(/[^A-Za-z]/g, '');
  const facts = [dollars(listing.price), featuredFacts(listing)].filter(Boolean).join(' · ');
  const tags = ['#LogCabinScout', '#FeaturedCabin', '#LogCabinsForSale', '#LogCabin', state ? `#${state}RealEstate` : null].filter(Boolean).join(' ');
  return [`★ FEATURED CABIN\n${headline.trim()}`, `${listing.title} · ${listing.location}\n${facts}`, story.trim(), 'Swipe for the full tour →', listing.listingUrl, tags, `Photos: ${String(credit).replace(/[.\s]+$/, '')}.`].join('\n\n');
}
