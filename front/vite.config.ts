import pandacss from '@pandacss/vite';
import { defineConfig, type Plugin } from 'vite';
import { decodePortfolio } from './src/data/Portfolio.ts';
import file from './src/data/portfolio.json';

/** Fails the dev server and the build early when `portfolio.json` is invalid. */
const checkPortfolio = (): Plugin => ({
  name: 'check-portfolio',
  buildStart() {
    decodePortfolio(file);
  },
});

export default defineConfig({
  plugins: [checkPortfolio(), pandacss()],
  server: { port: 3000 },
  preview: { port: 3000 },
});
