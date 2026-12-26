// After building apps/docs, run this file with Node to recheck the live examples.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

const require = createRequire(new URL('../../../apps/docs/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const { preview } = await import(require.resolve('vite'));
const server = await preview({
  root: fileURLToPath(new URL('../../../apps/docs/', import.meta.url)),
  configFile: false,
  preview: { host: '127.0.0.1', port: 0 },
});
let browser;
try {
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 860, height: 1080 }, reducedMotion: 'reduce' });
  const base = server.resolvedUrls.local[0];
  await page.goto(base + '#/components');
  await page.locator('.component-card').first().waitFor();
  const pages = await page.locator('.component-card').evaluateAll(cards =>
    cards.map(card => [card.querySelector('h2').textContent, card.hash])
  );
  const selectors = {
    stack: 'primitives_stack',
    row: 'primitives_row',
    panel: 'primitives_panel',
    surfacePanel: 'primitives_surfacePanel',
    item: 'primitives_item',
    input: 'input_input',
    button: 'button_button',
    secondary: 'button_variants_secondary',
  };
  const columns = Object.values(selectors);
  const rows = [['component', ...Object.keys(selectors), 'panelVisible', 'itemVisible', 'buttonVisible']];
  for (const [name, hash] of pages) {
    await page.goto(base + hash);
    const title = page.getByRole('heading', { level: 1, name, exact: true });
    await title.waitFor();
    const example = title.locator('..').locator('.example').first();
    if (!(await example.count())) continue;
    const flags = await example.evaluate((root, names) => {
      const descendants = [...root.querySelectorAll('[class]')];
      const uses = (name, visible = false) => Number(descendants.some(el =>
        [...el.classList].some(cls => cls.split('__')[0] === name) &&
        (!visible || (el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible'))
      ));
      return [...names.map(name => uses(name)), ...[2, 4, 6].map(index => uses(names[index], true))];
    }, columns);
    rows.push([name, ...flags]);
  }
  if (rows.length < 2 || rows.slice(1).every(row => row[1] === 0)) {
    throw new Error('Check the catalog markup and CSS class names before interpreting the counts');
  }
  writeFileSync(new URL('iu.tsv', import.meta.url), rows.map(row => row.join('\t')).join('\n') + '\n');
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
