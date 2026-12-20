import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

function cacheLoadedBuildAssets(worker: ServiceWorker | null) {
  if (!worker || typeof performance === 'undefined') return;
  const assetUrls = performance
    .getEntriesByType('resource')
    .map((entry) => entry.name)
    .filter((name) => name.startsWith(`${window.location.origin}/assets/`));

  if (assetUrls.length > 0) {
    worker.postMessage({ type: 'CACHE_ASSETS', urls: assetUrls });
  }
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(() => navigator.serviceWorker.ready)
      .then((readyReg) => {
        // Ensure hashed JS/CSS from the initial visit are cached for immediate offline use.
        cacheLoadedBuildAssets(readyReg.active);
      })
      .catch((error) => {
        console.error('Service worker registration failed:', error);
      });
  });
}
