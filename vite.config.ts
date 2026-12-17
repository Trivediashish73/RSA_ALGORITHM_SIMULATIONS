import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so the bundle works at any GitHub Pages repository path
// (e.g. https://<username>.github.io/<repo-name>/) as well as local preview.
export default defineConfig({
  base: './',
  plugins: [react()],
});
