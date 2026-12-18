import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Nav from './components/Nav';
import { InkDefs } from './components/Ephemera';
import Home from './pages/Home';
import CaseStub from './pages/CaseStub';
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

export default function App() {
  const [theme, toggleTheme] = useTheme();
  return (
    <div className="page-root">
      <ScrollToTopOnRoute />
      <InkDefs />
      <Nav theme={theme} onToggleTheme={toggleTheme} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work/:slug" element={<CaseStub />} />
        <Route path="*" element={<CaseStub />} />
      </Routes>
    </div>
  );
}
