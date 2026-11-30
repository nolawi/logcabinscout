import ArrowIcon from './ArrowIcon';
import ProjectsMenu from './ProjectsMenu';
import type { Cabin } from '../types/cabin';
import { cabinPath, splitLocation } from '../lib/cabin-pages.mjs';
import { localGuideFor } from '../lib/local-guides.mjs';

type CabinPageProps = { cabin: Cabin; headline?: string; nearby: Cabin[]; year: number };

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const base = import.meta.env.BASE_URL;
const assetUrl = (url: string) => url.startsWith('/') ? `${base}${url.slice(1)}` : url;

/** Static, generated detail page for one listing. Rendered at build time only; no client script. */
export default function CabinPage({ cabin, headline, nearby, year }: CabinPageProps) {
  const { town, state, code } = splitLocation(cabin.location);
  const facts = [
    cabin.bedrooms == null ? null : cabin.bedrooms === 0 ? 'Studio' : `${cabin.bedrooms} ${cabin.bedrooms === 1 ? 'bed' : 'beds'}`,
    cabin.bathrooms == null ? null : `${cabin.bathrooms} ${cabin.bathrooms === 1 ? 'bath' : 'baths'}`,
    cabin.squareFeet == null ? null : `${cabin.squareFeet.toLocaleString('en-US')} sq ft`,
    cabin.acreage == null ? null : `${cabin.acreage.toLocaleString('en-US')} acres`,
  ].filter(Boolean);
  const guide = localGuideFor(cabin.location);
  const photo = cabin.photo;
  return <>
    <header className="header">
      <a className="brand" href={base} aria-label="Log Cabin Scout home"><img src={base + 'logo-mark.svg'} alt="" width="40" height="40" /><span className="brand-wordmark">LOG CABIN <strong>SCOUT</strong></span></a>
      <nav className="main-nav" aria-label="Main"><ProjectsMenu /></nav>
      <a className="instagram-link" href="https://www.instagram.com/logcabinscout/" target="_blank" rel="noopener noreferrer" aria-label="Log Cabin Scout on Instagram (opens in a new tab)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg><span>Instagram</span></a>
    </header>
    <main className="cabin-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href={base}>All log cabins</a> <span aria-hidden="true">/</span> <span>{state || cabin.location}</span></nav>
      <article>
        <p className="cabin-kicker">{cabin.propertyType} in {town}{code ? `, ${code}` : ''}</p>
        <h1>{cabin.title}, {cabin.location}</h1>
        {headline && <p className="cabin-headline">{headline}</p>}
        {photo && <figure className="cabin-hero">
          <img src={assetUrl(photo.url)} width={photo.width} height={photo.height} alt={photo.alt} fetchPriority="high" />
          <figcaption className="photo-credit">Photo: <a href={photo.sourceUrl} rel="noopener noreferrer">{photo.credit}</a></figcaption>
        </figure>}
        <div className="cabin-summary">
          <p className="cabin-price">{cabin.priceIsHistorical && <span className="price-note">Last listed price</span>}<strong>{dollars.format(cabin.price)}</strong></p>
          {cabin.statusLabel && <p className="listing-status">{cabin.statusLabel}</p>}
          {facts.length > 0 && <p className="home-details">{facts.join(' · ')}</p>}
          <div className="cabin-actions">
            {cabin.listingUrl && <a className="cabin-source" href={cabin.listingUrl} rel="noopener noreferrer">View the original listing <ArrowIcon /></a>}
            {cabin.instagramUrl && <a className="card-instagram-link" href={cabin.instagramUrl} rel="noopener noreferrer">See all photos on Instagram <ArrowIcon /></a>}
            {guide && <a className="card-guide-link" href={guide.href}>{guide.label}</a>}
          </div>
        </div>
      </article>
      {nearby.length > 0 && <section className="cabin-nearby" aria-labelledby="nearby-heading">
        <h2 id="nearby-heading">More log cabins in {state}</h2>
        <ul>{nearby.map(other => <li key={other.id}><a href={base + cabinPath(other)}>{other.title}, {other.location}</a> <span>{dollars.format(other.price)}</span></li>)}</ul>
      </section>}
    </main>
    <footer><span>© {year} Log Cabin Scout</span><a href={base}>Browse all log cabins for sale</a></footer>
  </>;
}
