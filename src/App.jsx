import { useEffect } from 'react';
import { Routes, Route, useLocation, useParams } from 'react-router-dom';
import Nav from './components/Nav';
import NameIntro from './components/NameIntro';
import { InkDefs } from './components/Ephemera';
import Home from './pages/Home';
import CasePage from './pages/CasePage';
import { useTheme } from './lib/theme';
import { getLenis } from './lib/motion';

function ScrollToTopOnRoute() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// A fresh page for each case, so moving to the next case starts clean.
function CaseRoute() {
  const { slug } = useParams();
  return <CasePage key={slug} />;
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  return (
    <div className="page-root">
      <ScrollToTopOnRoute />
      <InkDefs />
      <Nav theme={theme} onToggleTheme={toggleTheme} />
      <NameIntro />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work/:slug" element={<CaseRoute />} />
        <Route path="*" element={<CasePage />} />
      </Routes>
    </div>
  );
}
