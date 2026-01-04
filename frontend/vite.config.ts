import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the padel league mini‑app.  It enables React and
// TypeScript support and reads environment variables prefixed with VITE_.

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});