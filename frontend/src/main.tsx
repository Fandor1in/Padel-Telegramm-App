import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Bootstrap the React application.  This file initializes the root element
// and renders the top‑level component.  It also ensures that Telegram
// WebApp can adjust the page height correctly when content changes.

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element not found');
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Adjust the viewport height for Telegram.  Without this call, the app may
// not expand properly when content size changes.
if (window.Telegram?.WebApp) {
  window.Telegram.WebApp.expand();
}