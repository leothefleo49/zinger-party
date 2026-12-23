import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { BUILTIN_PACKS, TOTAL_BUILTIN_WORDS } from '../data/packs';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <Logo size={36} />
          <p>
            The fast-talk party game for one phone, a living room, or a group chat across three time zones. Built to
            be installed, played offline, and passed around.
          </p>
        </div>
        <div className="footer-col">
          <h3>Play</h3>
          <Link to="/play/sprint">Sprint</Link>
          <Link to="/play/classic">Classic Hot Potato</Link>
          <Link to="/play/marathon">3-Round Marathon</Link>
          <Link to="/play/referee">Referee mode</Link>
          <Link to="/online">Online rooms</Link>
        </div>
        <div className="footer-col">
          <h3>Explore</h3>
          <Link to="/categories">{BUILTIN_PACKS.length} word packs</Link>
          <Link to="/categories?custom=1">Custom deck builder</Link>
          <Link to="/how-to-play">How to play &amp; tips</Link>
          <Link to="/stats">Stats &amp; history</Link>
          <Link to="/daily">Daily Zinger</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Zinger · {BUILTIN_PACKS.length} packs · {TOTAL_BUILTIN_WORDS.toLocaleString()} built-in words
        </span>
        <span>Not affiliated with Hasbro’s Catch Phrase. Just a love letter to word games.</span>
      </div>
    </footer>
  );
}
