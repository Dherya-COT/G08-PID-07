import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import prefixer from 'postcss-prefix-selector';

// The landing page ships its own global stylesheet (header, footer, body, :root ...).
// Scope it under .cc-landing so it cannot leak into the portal screens.
const landingScope = prefixer({
  prefix: '.cc-landing',
  includeFiles: [/landing\.css$/],
  transform(prefix, selector, prefixed) {
    if (selector === 'html' || selector === 'body') return prefix;
    if (selector.startsWith(':root')) return prefix + selector.slice(':root'.length);
    return prefixed;
  },
});

export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [landingScope] } },
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: false } },
  },
});
