// Build from the package that consumers use. Everything needed by each page,
// including Korean fonts and print artwork, travels in its own HTML file.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import solid from '@solidjs/vite-plugin';
import { exampleBuild } from '../../../scripts/example-build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const folder = resolve(root, '../../dist/review');
await mkdir(folder, { recursive: true });
const rieulLicense = await readFile(resolve(root, 'src/rieul/rieul.LICENSE.txt'), 'utf8');

for (const [input, name] of [
  ['rieul.html', 'rieul'],
  ['index.html', 'iu'],
]) {
  const bundle = await build({
    configFile: false,
    root,
    base: './',
    logLevel: 'error',
    plugins: [solid()],
    resolve: { dedupe: ['solid-js', '@solidjs/web'] },
    build: {
      ...exampleBuild,
      write: false,
      cssCodeSplit: false,
      assetsInlineLimit: () => true,
      rolldownOptions: { input: resolve(root, input), output: { codeSplitting: false } },
    },
  });
  const files = new Map(
    bundle.output.map((file) => [file.fileName, file.type === 'chunk' ? file.code : file.source]),
  );
  function get(path) {
    const file = files.get(path.replace(/^\.\//, ''));
    if (file === undefined) throw new Error('Missing asset ' + path);
    return typeof file === 'string' ? file : Buffer.from(file).toString('utf8');
  }
  let html = get(input)
    .replace(/<script type="module"[^>]+src="([^"]+)"[^>]*><\/script>/g, (_, path) => {
      const source = get(path);
      if (/<\/script\b/i.test(source)) throw new Error('Unexpected script end in ' + path);
      return '<script type="module">' + source + '</script>';
    })
    .replace(
      /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/g,
      (_, path) => '<style>' + get(path).replaceAll('</style', '<\\/style') + '</style>',
    );
  for (const [path, value] of files) {
    if (path.endsWith('.svg')) {
      const svg = 'data:image/svg+xml;base64,' + Buffer.from(value).toString('base64');
      // The favicon is relative to the page. The mask is relative to the CSS.
      html = html.replaceAll('./' + path, svg).replaceAll('./' + basename(path), svg);
    }
  }
  if (html.includes('./assets/') || !html.includes('<script type="module">') || !html.includes('<style>'))
    throw new Error('Unexpected HTML output in ' + name);
  await writeFile(resolve(folder, name + '.html'), html);
  await writeFile(
    resolve(folder, name + '-licenses.md'),
    get('licenses.md') + (name === 'rieul' ? '\n\n# Rieul mark, capability names and workbench wallpaper\n\n' + rieulLicense : ''),
  );
  console.log('dist/review/' + name + '.html', Math.round(Buffer.byteLength(html) / 1024) + ' KiB');
}
