import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [solid({ ssr: true })],
  build: isSsrBuild
    ? { outDir: 'server' }
    : { rollupOptions: { input: ['index.html', 'hydration.html', 'showcase.html', 'examples.html'] } },
}));
