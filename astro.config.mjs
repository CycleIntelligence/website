// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { SITE, BASE } from './site.config.mjs';

// Pages link to each other from the root ("/privacy"); the layout (src/layouts/Base.astro)
// prefixes BASE to those links at build time, so pages never change with the address.
export default defineConfig({
  site: SITE,
  base: BASE,
  // /legal and /legal/ resolve to the same page on GitHub Pages.
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  vite: { plugins: [tailwindcss()] },
});
