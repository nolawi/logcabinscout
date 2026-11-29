import { useMemo, useState } from 'react';
import { useSavedCabins } from './hooks/useSavedCabins';
import CabinGrid from './components/CabinGrid';
import { useListings, type ListingSnapshot } from './hooks/useListings';

import postHistory from '../data/instagram-post-history.json';
import { publishedInstagramLinks, withInstagramLinks } from './lib/instagram';
import { MADISON_GUIDE } from './lib/local-guides.mjs';
import { PROJECTS } from './lib/projects.mjs';
import ProjectsMenu from './components/ProjectsMenu';

const instagramLinks = publishedInstagramLinks(postHistory);

type SortOrder = 'featured' | 'price-asc' | 'price-desc' | 'acreage-desc';

export default function App({ initialFeed }: { initialFeed?: ListingSnapshot } = {}) {
  const [query, setQuery] = useState('');
  const [state, setState] = useState('all');
  const [maxPrice, setMaxPrice] = useState('all');
  const [sortBy, setSortBy] = useState<SortOrder>('featured');
  const { listings, isLoading, error } = useListings(initialFeed);

  const { saved, toggle: toggleSaved, canPersist } = useSavedCabins();
  const savedIds = useMemo(() => new Set(saved), [saved]);
  const [savedOnly, setSavedOnly] = useState(false);
  const savedAvailable = listings.filter(cabin => savedIds.has(cabin.id)).length;
  const source = useMemo(() => withInstagramLinks(listings, instagramLinks), [listings]);
  const states = useMemo(() => [...new Set(source.map(cabin => cabin.location.split(',').at(-1)?.trim()).filter((value): value is string => Boolean(value)))].sort(), [source]);
  const visible = useMemo(() => {
    const search = query.trim().toLowerCase();
    const filtered = source.filter(cabin => {
      const matchesSearch = `${cabin.title} ${cabin.location}`.toLowerCase().includes(search);
      const matchesState = state === 'all' || !states.includes(state) || cabin.location.split(',').at(-1)?.trim() === state;
      const matchesPrice = maxPrice === 'all' || cabin.price <= Number(maxPrice);
      return matchesSearch && matchesState && matchesPrice && (!savedOnly || savedIds.has(cabin.id));
    });
    if (sortBy === 'price-asc') return filtered.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return filtered.sort((a, b) => b.price - a.price);
    if (sortBy === 'acreage-desc') return filtered.sort((a, b) => (b.acreage ?? -1) - (a.acreage ?? -1));
    return filtered;
  }, [source, query, state, maxPrice, sortBy, states, savedOnly, savedIds]);

  const resetFilters = () => { setQuery(''); setState('all'); setMaxPrice('all'); setSortBy('featured'); setSavedOnly(false); };
  const hasFilters = query !== '' || state !== 'all' || maxPrice !== 'all' || sortBy !== 'featured' || savedOnly;

  return <>
    <header className="header">
      <a className="brand" href={import.meta.env.BASE_URL} aria-label="Log Cabin Scout home"><img src={import.meta.env.BASE_URL + "logo-mark.svg"} alt="" width="40" height="40" /><span className="brand-wordmark">LOG CABIN <strong>SCOUT</strong></span></a>
      <nav className="main-nav" aria-label="Main"><ProjectsMenu /></nav>
      <a className="instagram-link" href="https://www.instagram.com/logcabinscout/" target="_blank" rel="noopener noreferrer" aria-label="Log Cabin Scout on Instagram (opens in a new tab)">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
        <span>Instagram</span>
      </a>
    </header>
    <main id="home">

      <section className="content" id="cabins">
        <h1 className="sr-only">Log cabins for sale and past listings</h1>
        {isLoading && <p role="status">Loading cabins…</p>}
        {error && <p className="feed-notice" role="status">We couldn’t load the listings. Please refresh the page to try again.</p>}
        {!isLoading && !error && listings.length > 0 && <><div className="listing-filters" role="search" aria-label="Filter cabin listings">
          <label className="filter-search"><span className="sr-only">Search</span>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search city, state, or address" />
          </label>
          <label><span className="sr-only">State</span>
            <select value={states.includes(state) ? state : 'all'} onChange={event => setState(event.target.value)}>
              <option value="all">All states</option>
              {states.map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <label><span className="sr-only">Max price</span>
            <select value={maxPrice} onChange={event => setMaxPrice(event.target.value)}>
              <option value="all">Any price</option>
              <option value="250000">Up to $250,000</option>
              <option value="500000">Up to $500,000</option>
              <option value="750000">Up to $750,000</option>
              <option value="1000000">Up to $1,000,000</option>
            </select>
          </label>
          <label><span className="sr-only">Sort by</span>
            <select value={sortBy} onChange={event => setSortBy(event.target.value as SortOrder)}>
              <option value="featured">Sort: featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="acreage-desc">Acreage: most first</option>
            </select>
          </label>
        </div>
        <div className="results-bar" aria-live="polite">
          <span>{visible.length} {visible.length === 1 ? 'cabin' : 'cabins'} · {visible.filter(cabin => cabin.availabilityConfirmed).length} recently confirmed for sale</span>
          <div className="result-actions">
          <button type="button" className="saved-filter" aria-pressed={savedOnly} onClick={() => setSavedOnly(value => !value)}>Saved only</button>
          {hasFilters && <button type="button" className="reset-filters" onClick={resetFilters}>Clear filters</button>}
          </div>
        </div>
        {!canPersist && saved.length > 0 && <p className="saved-notice" role="status">Saved for this visit only. Browser storage is unavailable.</p>}
        <CabinGrid cabins={visible} savedIds={savedIds} onToggleSaved={toggleSaved} emptyMessage={savedOnly && savedAvailable === 0 ? 'No saved cabins in the current collection. Use a heart to save one.' : undefined} />
        </>}
        {!isLoading && !error && listings.length === 0 && <p className="empty-state" role="status">No listings available to browse. We’re scouting more cabins; check back soon.</p>}
      </section>

    </main>
    <footer><span>© {new Date(initialFeed?.renderedAt ?? Date.now()).getFullYear()} Log Cabin Scout</span><nav aria-label="Guides"><span>Guides: </span><a href={MADISON_GUIDE.href}>Madison County, Virginia guide</a></nav><nav aria-label="Projects" className="footer-projects"><span>Projects: </span>{PROJECTS.map(project => <span key={project.href}><a href={project.href}>{project.label}</a><span className="footer-project-note">{project.description}</span></span>)}</nav></footer>
  </>;
}
