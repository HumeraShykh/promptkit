import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://promptkit-humeras-projects.vercel.app',
  output: 'static',
  trailingSlash: 'never',
  compressHTML: true,
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
