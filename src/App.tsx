import { lazy, Suspense, useEffect } from 'react';
import { Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';

const SetupSprint = lazy(() => import('./pages/SetupSprint').then((m) => ({ default: m.SetupSprint })));
const SetupClassic = lazy(() => import('./pages/SetupClassic').then((m) => ({ default: m.SetupClassic })));
const SetupMarathon = lazy(() => import('./pages/SetupMarathon').then((m) => ({ default: m.SetupMarathon })));
const SetupReferee = lazy(() => import('./pages/SetupReferee').then((m) => ({ default: m.SetupReferee })));
const SprintGame = lazy(() => import('./pages/game/SprintGame').then((m) => ({ default: m.SprintGame })));
const ClassicGame = lazy(() => import('./pages/game/ClassicGame').then((m) => ({ default: m.ClassicGame })));
const MarathonGame = lazy(() => import('./pages/game/MarathonGame').then((m) => ({ default: m.MarathonGame })));
const RefereeGame = lazy(() => import('./pages/game/RefereeGame').then((m) => ({ default: m.RefereeGame })));
const OnlinePage = lazy(() => import('./pages/OnlinePage').then((m) => ({ default: m.OnlinePage })));
const DailyPage = lazy(() => import('./pages/DailyPage').then((m) => ({ default: m.DailyPage })));
const CategoriesPage = lazy(() => import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })));
const HowToPlay = lazy(() => import('./pages/HowToPlay').then((m) => ({ default: m.HowToPlay })));
const StatsPage = lazy(() => import('./pages/StatsPage').then((m) => ({ default: m.StatsPage })));

function ScrollManager() {
  const { pathname, hash, search } = useLocation();
  useEffect(() => {
    if (hash) {
      const id = decodeURIComponent(hash.slice(1));
      const t = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return undefined;
  }, [pathname, hash, search]);
  return null;
}

function RouteLoader() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <Loader2 size={28} className="spin" />
      <span>Shuffling the deck…</span>
    </div>
  );
}

function SiteLayout() {
  return (
    <div className="site">
      <Header />
      <Suspense fallback={<RouteLoader />}>
        <Outlet />
      </Suspense>
      <Footer />
    </div>
  );
}

function NotFound() {
  return (
    <main className="not-found">
      <span className="not-found-code">404</span>
      <h1>
        Looks like that page got <span className="marker marker-coral">skipped.</span>
      </h1>
      <p>No points for that one. Let’s get you back to the words.</p>
      <div className="not-found-actions">
        <Link to="/" className="btn btn-ink btn-lg">
          Back to home
        </Link>
        <Link to="/play/sprint" className="btn btn-outline btn-lg">
          Start a Sprint
        </Link>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/play" element={<Home />} />
            <Route path="/play/sprint" element={<SetupSprint />} />
            <Route path="/play/classic" element={<SetupClassic />} />
            <Route path="/play/marathon" element={<SetupMarathon />} />
            <Route path="/play/referee" element={<SetupReferee />} />
            <Route path="/daily" element={<DailyPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/how-to-play" element={<HowToPlay />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/game/sprint" element={<SprintGame />} />
          <Route path="/game/classic" element={<ClassicGame />} />
          <Route path="/game/marathon" element={<MarathonGame />} />
          <Route path="/game/referee" element={<RefereeGame />} />
          <Route path="/online" element={<OnlinePage />} />
        </Routes>
      </Suspense>
    </>
  );
}
