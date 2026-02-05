
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// PWA Service Worker Registration
// Manual registration ensures the service worker is loaded from the correct origin.
// In proxied environments (like Google AI Studio preview), relative paths like 'sw.js'
// ensure the browser resolves the script against the current frame's domain.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // register using a simple relative path which resolves to the current origin
    navigator.serviceWorker.register('sw.js')
      .then(registration => {
        console.log('SW registered successfully:', registration);
      })
      .catch(error => {
        // Detailed error logging to help debug if origin issues persist
        console.error('SW registration failed:', error.message);
      });
  });
}
