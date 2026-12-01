import pandacss from '@pandacss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [pandacss()],
  server: { port: 3000 },
  preview: { port: 3000 },
});
