import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root')!;
const hasPrerenderMarker = rootElement.getAttribute('data-prerendered') === 'true';
const hasPrerenderContent =
  rootElement.children.length > 0 && (rootElement.textContent?.trim().length ?? 0) > 0;

const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

if (hasPrerenderMarker && hasPrerenderContent) {
  rootElement.removeAttribute('data-prerendered');
  hydrateRoot(rootElement, app);
} else {
  if (hasPrerenderMarker) {
    rootElement.removeAttribute('data-prerendered');
  }
  createRoot(rootElement).render(app);
}

