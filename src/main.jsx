import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { startLenis } from './lib/motion';
import './styles/tokens.css';
import './styles/site.css';
import './styles/hero.css';
import './styles/case.css';
import './styles/intro.css';

// Smooth scrolling starts before the first render, so the intro can pause it.
startLenis();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
