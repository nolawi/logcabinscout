import ArrowIcon from './ArrowIcon';
import SiteHeader, { FooterInstagram } from './SiteHeader';
import type { Cabin } from '../types/cabin';
import { cabinPath } from '../lib/cabin-pages.mjs';
import { INSTAGRAM_PROFILE_URL } from '../lib/instagram';

type InstagramPageProps = { posts: { cabin: Cabin; permalink: string; publishedAt?: string }[]; year: number };

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const base = import.meta.env.BASE_URL;

/** Static /instagram/ page: every cabin posted on @logcabinscout, newest post first, linked to its cabin page. Build time only. */
export default function InstagramPage({ posts, year }: InstagramPageProps) {
  return <>
    <SiteHeader />
    <main className="cabin-page instagram-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb"><a href={base}>All log cabins</a> <span aria-hidden="true">/</span> <span>From Instagram</span></nav>
      <h1>Log cabins from our Instagram</h1>
      <p className="cabin-headline">Saw a cabin on <a href={INSTAGRAM_PROFILE_URL} rel="noopener noreferrer">@logcabinscout</a>? Find it here, newest post first.</p>
      <ol className="instagram-posts">{posts.map(({ cabin, permalink, publishedAt }) => <li key={cabin.id}>
        <a className="instagram-post-title" href={base + cabinPath(cabin)}>{cabin.title}, {cabin.location}</a>
        <span className="instagram-post-meta">{cabin.priceIsHistorical ? 'Last listed ' : ''}{dollars.format(cabin.price)}{cabin.statusLabel ? ` · ${cabin.statusLabel}` : ''}{publishedAt ? ` · Posted ${day.format(new Date(publishedAt))}` : ''}</span>
        <a className="card-instagram-link" href={permalink} rel="noopener noreferrer">Instagram post <ArrowIcon /></a>
      </li>)}</ol>
    </main>
    <footer><span>© {year} Log Cabin Scout</span><FooterInstagram /><a href={base}>Browse all log cabins for sale</a></footer>
  </>;
}
