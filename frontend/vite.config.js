import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Lets you leave VITE_API_URL empty in development and call /api on the same origin.
    proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } },
  },
});
