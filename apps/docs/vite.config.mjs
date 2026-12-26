import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';
import { fileURLToPath } from 'node:url';
import { iuReload } from '../../scripts/iu-reload.mjs';
import { exampleBuild } from '../../scripts/example-build.mjs';

export default defineConfig(({ command }) => ({
  build: {
    ...exampleBuild,
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        rieul: fileURLToPath(new URL('./rieul.html', import.meta.url)),
      },
    },
  },
  plugins: [solid(), command === 'serve' && vanillaExtractPlugin(), iuReload()],
  resolve: {
    alias: command === 'serve' ? [
      { find: /^iu$/, replacement: fileURLToPath(new URL('../../packages/iu/src/index.ts', import.meta.url)) },
      { find: /^iu\/styles\.css$/, replacement: fileURLToPath(new URL('../../packages/iu/src/root.css.ts', import.meta.url)) },
    ] : [],
    dedupe: ['solid-js', '@solidjs/web'],
  },
  optimizeDeps: { exclude: ['iu'] },
}));
