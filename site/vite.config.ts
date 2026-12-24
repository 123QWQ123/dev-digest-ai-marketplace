import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base: the site works under https://<owner>.github.io/<repository>/ and on a local server.
export default defineConfig({ base: './', plugins: [react()] });
