import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from the root of manasvikale.com (GitHub Pages custom domain), so base stays '/'.
export default defineConfig({
  plugins: [react()],
  base: '/',
});
