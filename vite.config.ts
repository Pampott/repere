import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Bibliothèque : un module ES et une feuille de style, React et Lucide restent externes.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist/lib',
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'repere.js', cssFileName: 'repere' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react'] },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/**/*.test.tsx', 'src/vite-env.d.ts', 'src/index.ts'],
      reporter: ['text-summary', 'html'],
      // Seuils juste sous le niveau actuel : une baisse de couverture fait échouer la CI.
      thresholds: { statements: 90, branches: 80, functions: 85, lines: 92 },
    },
  },
});
