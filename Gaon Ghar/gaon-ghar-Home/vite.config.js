import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// In dev, Vite serves the React app on :5173 and proxies /api to the Node server on :3000.
// HTML entry points: the main app (/), Tiffin (/tiffin/), Home Services (/home-services/), Laundry (/laundry/).
// Each service page loads only its own CSS, so its styles can't clash with the main app's.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // changeOrigin: false keeps the browser's Host header (localhost:5173), which the server
    // compares with the Origin header to block cross-site requests.
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: false } },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        tiffin: resolve(root, 'tiffin/index.html'),
        laundry: resolve(root, 'laundry/index.html'),
        homeServices: resolve(root, 'home-services/index.html'),
      },
    },
  },
});
