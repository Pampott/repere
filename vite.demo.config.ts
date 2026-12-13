import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Page de démonstration : tous les composants, thème clair ou sombre.
export default defineConfig({ root: 'demo', plugins: [react()], server: { port: 5186, strictPort: true } });
