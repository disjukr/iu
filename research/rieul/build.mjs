// Run after pnpm review. Exercise the actual offline entry and capture each
// starting state with the same typography and touch targets as the live app.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { screens } from '../../apps/docs/src/rieul/screens.ts';

const require = createRequire(new URL('../../apps/docs/package.json', import.meta.url));
const { chromium, expect } = require('@playwright/test');
const dist = new URL('../../dist/review/', import.meta.url);
const example = new URL('rieul.html', dist);
const output = new URL('rieul-screens.html', dist);
const images = Object.fromEntries(screens.map(([id]) => [id, {}]));
const errors = [];

const browser = await chromium.launch();
try {
  for (const [mode, width, height] of [['desktop', 1280, 820], ['mobile', 390, 844]]) {
    for (const colorScheme of ['light', 'dark']) {
      const page = await browser.newPage({
        offline: true,
        colorScheme,
        reducedMotion: 'reduce',
        viewport: { width, height },
        hasTouch: mode === 'mobile',
      });
      page.on('pageerror', (error) => errors.push([page.url(), error.message]));
      page.on('request', (req) => {
        if (/^https?:/.test(req.url())) errors.push([page.url(), req.url()]);
      });
      await page.goto(example.href);
      for (const [id, title] of screens) {
        await page.evaluate((id) => { location.hash = '#/' + id; }, id);
        await expect(page).toHaveTitle(title + ' · Rieul · iu');
        await expect(page.locator('.r-dock')).toBeAttached();
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all([...document.images].map((img) => img.decode()));
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, id);
        const jpg = await page.screenshot({ type: 'jpeg', quality: 87, animations: 'disabled', caret: 'hide' });
        images[id][mode + '-' + colorScheme] = jpg.toString('base64');
      }
      await page.close();
      console.log(mode, colorScheme, screens.length);
    }
  }
} finally {
  await browser.close();
}

assert.deepEqual(errors, []);
const template = await readFile(new URL('screens.html', import.meta.url), 'utf8');
const notice = await readFile(new URL('../../apps/docs/src/rieul/rieul.LICENSE.txt', import.meta.url), 'utf8');
const data = JSON.stringify({ screens, images, notice }).replaceAll('<', '\\u003c');
await writeFile(output, template.replace('/* SAMPLE_DATA */', () => data));
console.log(output.href);
