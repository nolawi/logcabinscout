import ProjectsMenu from './ProjectsMenu';
import { INSTAGRAM_PROFILE_URL } from '../lib/instagram';

const base = import.meta.env.BASE_URL;

/** Shared header for the homepage and the generated static pages. */
export default function SiteHeader() {
  return <header className="header">
    <a className="brand" href={base} aria-label="Log Cabin Scout home"><img src={base + 'logo-mark.svg'} alt="" width="40" height="40" /><span className="brand-wordmark">LOG CABIN <strong>SCOUT</strong></span></a>
    <nav className="main-nav" aria-label="Main"><ProjectsMenu /></nav>
    <a className="instagram-link" href={INSTAGRAM_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label="Log Cabin Scout on Instagram (opens in a new tab)">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
      <span>Instagram</span>
    </a>
  </header>;
}

/** Footer links to the Instagram profile and the /instagram/ page of posted cabins. */
export function FooterInstagram() {
  return <nav aria-label="Instagram"><span>Instagram: </span><a href={INSTAGRAM_PROFILE_URL} rel="noopener noreferrer">@logcabinscout</a><span className="footer-project-note"><a href={base + 'instagram/'}>Cabins from our posts</a></span></nav>;
}
