import ArrowIcon from './ArrowIcon';
import CabinPhoto, { type CabinPhotoPriority } from './CabinPhoto';
import type { Cabin } from '../types/cabin';
import { localGuideFor } from '../lib/local-guides.mjs';
import { cabinPath } from '../lib/cabin-pages.mjs';

type CabinCardProps = { cabin: Cabin; variant?: number; photoPriority?: CabinPhotoPriority; isSaved: boolean; onToggleSaved: (id: string) => void };

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default function CabinCard({ cabin, variant = 1, photoPriority, isSaved, onToggleSaved }: CabinCardProps) {
  const homeDetails = [
    cabin.bedrooms == null ? null : cabin.bedrooms === 0 ? 'Studio' : `${cabin.bedrooms} ${cabin.bedrooms === 1 ? 'bed' : 'beds'}`,
    cabin.bathrooms == null ? null : `${cabin.bathrooms} ${cabin.bathrooms === 1 ? 'bath' : 'baths'}`,
    cabin.squareFeet == null ? null : `${cabin.squareFeet.toLocaleString('en-US')} sq ft`,
  ].filter(Boolean).join(' · ');
  const guide = localGuideFor(cabin.location);
  const pageUrl = cabin.isSample ? undefined : import.meta.env.BASE_URL + cabinPath(cabin);
  return (
    <article className={cabin.featured ? 'card card-featured' : 'card'}>
      <div className="card-media">
      <CabinPhoto key={cabin.photo?.url ?? 'no-photo'} photo={cabin.photo} title={cabin.title} pageUrl={pageUrl} variant={variant} isSample={cabin.isSample} priority={photoPriority} />
      {cabin.featured && <span className="featured-badge">★ Featured</span>}
      <button type="button" className="save-button" aria-label={`Save ${cabin.title}`} aria-pressed={isSaved} title={isSaved ? 'Remove from saved cabins' : 'Save cabin'} onClick={() => onToggleSaved(cabin.id)}>
        <svg viewBox="0 0 24 24" width="21" height="21" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
      </button>
      </div>
      <div className="details">
        <small>{cabin.location}</small>
        {cabin.statusLabel && <span className={`listing-status status-${cabin.saleStatus}`} title={cabin.statusCheckedAt ? `Last confirmed ${cabin.statusCheckedAt.slice(0, 10)}` : undefined}>{cabin.statusLabel}</span>}
        <h2>{pageUrl
          ? <a className="card-title-link" href={pageUrl}>{cabin.title}<ArrowIcon /></a>
          : cabin.title}</h2>
        {homeDetails && <p className="home-details">{homeDetails}</p>}
        <div className="card-facts">
          <div>{cabin.priceIsHistorical && <span className="price-note">Last listed price</span>}<strong>{dollars.format(cabin.price)}</strong></div>
          {cabin.acreage !== null && <span className="acreage">{cabin.acreage.toLocaleString()} acres</span>}
        </div>
        {cabin.instagramUrl && <a className="card-instagram-link" href={cabin.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${cabin.title} on Instagram (opens in a new tab)`}>View on Instagram <ArrowIcon /></a>}
        {guide && <a className="card-guide-link" href={guide.href}>{guide.label}</a>}
      </div>
    </article>
  );
}
