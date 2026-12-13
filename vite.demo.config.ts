import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Page de démonstration : tous les composants, thème clair ou sombre.
// BASE vaut /repere/ pour GitHub Pages (pampott.github.io/repere), / en local.
export default defineConfig({
  root: 'demo',
  base: process.env.BASE ?? '/',
  plugins: [react()],
  server: { port: 5186, strictPort: true },
  build: { outDir: '../dist/demo', emptyOutDir: true },
});
