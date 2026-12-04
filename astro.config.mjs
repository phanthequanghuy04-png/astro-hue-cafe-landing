// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // GitHub Pages project site. If you move to Cloudflare Pages or Vercel
  // (root domain), set `base` to undefined and update `site` in src/data/site.ts.
  site: 'https://phanthequanghuy04-png.github.io/astro-hue-cafe-landing',
  base: '/astro-hue-cafe-landing',
  output: 'static',
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
