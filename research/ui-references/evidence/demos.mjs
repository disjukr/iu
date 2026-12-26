// Run only the designated public documentation examples, never product flows.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const require = createRequire(new URL('../../../apps/docs/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const { preview } = await import(require.resolve('vite'));
const links = readFileSync(new URL('../links.tsv', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => line.split('\t'));

// These locate the example itself, excluding documentation navigation and code.
const systems = {
  iu: ['iu', '.demo-actions, .example'],
  primer: ['GitHub Primer', 'main [class*=ComponentExample__preview]'],
  shadcn: ['shadcn/ui', '[data-slot=component-preview] [data-slot=preview]'],
  chakra: ['Chakra UI', '.example-tabs [data-part=content]:not([hidden])'],
  mantine: ['Mantine', 'main .m_ad8eb9d6'],
  hero: ['HeroUI', '.docs-demo-stage__demo'],
  seed: ['SEED React', 'main .seed-chip-tabs__content:not([hidden])'],
  toss: ['Toss TDS Mobile', 'main .preview'],
  daisy: ['daisyUI', 'main .component-preview .preview'],
  kobalte: ['Kobalte · Solid', '[class*=_preview-stage-inner_]'],
};

export function demo(component, key, slug = '') {
  const [system, region] = systems[key];
  if (key === 'iu') return { component, system, key, region, url: '#/components/' + component.toLowerCase() };
  const matches = links.filter(
    ([name, match, , source, , url]) =>
      name === component && match === 'direct' && system === source && (!slug || url.includes(slug)),
  );
  assert.equal(matches.length, 1, component + ' / ' + system + ' needs a unique URL');
  return { component, key, system, region, url: matches[0][5] };
}

export async function collect(filename, headers, cases, measure) {
  const server = await preview({
    root: fileURLToPath(new URL('../../../apps/docs/', import.meta.url)),
    configFile: false,
    preview: { host: '127.0.0.1', port: 0 },
  });
  let browser;
  const rows = [];
  async function run(spec) {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 980 },
      colorScheme: 'light',
      locale: 'en-US',
      reducedMotion: 'no-preference',
      serviceWorkers: 'block',
    });
    page.setDefaultTimeout(9500);
    await page.route('**/*', (route) => {
      const request = route.request();
      const host = new URL(request.url()).hostname;
      if (
        !['GET', 'HEAD'].includes(request.method()) ||
        ['image', 'media'].includes(request.resourceType()) ||
        /analytics|doubleclick|sentry|segment\.com|adsystem|tagmanager|clarity\.ms|gtag|googlesyndication|adservice|optimizely|hotjar/i.test(
          host,
        )
      )
        return route.abort();
      return route.continue();
    });
    try {
      const url = new URL(spec.url, server.resolvedUrls.local[0]);
      const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      assert(response?.ok(), spec.system + ' HTTP ' + response?.status());
      const root = page.locator(spec.region).filter({ visible: true }).first();
      await root.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(1800);
      const values = await measure(page, root, spec);
      const row = [spec.component, spec.system, ...values, spec.url];
      assert.equal(row.length, headers.length + 3);
      assert(row.every((v) => v != null && !/[\t\n]/.test(String(v))));
      console.log(row.slice(0, -1).join(' '));
      return row;
    } catch (e) {
      throw new Error(spec.component + ' / ' + spec.system + ' · ' + e.message, { cause: e });
    } finally {
      await page.close();
    }
  }
  const failures = [];
  async function sample(spec) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await run(spec);
      } catch (error) {
        console.warn(error.message.split('\n')[0]);
        if (attempt === 1) failures.push(error);
      }
    }
  }
  try {
    browser = await chromium.launch();
    // Keep the request rate low. Do not visit multiple demos from a single site concurrently.
    for (let i = 0; i < cases.length; i += 3) {
      const batch = cases.slice(i, i + 3);
      if (new Set(batch.map((c) => c.system)).size === batch.length) {
        rows.push(...(await Promise.all(batch.map(sample))));
      } else {
        for (const item of batch) rows.push(await sample(item));
      }
    }
    if (failures.length) throw new AggregateError(failures, 'No results saved. Check the affected demos.');
    const columns = ['component', 'system', ...headers, 'url'];
    writeFileSync(
      new URL(filename, import.meta.url),
      [columns, ...rows].map((row) => row.join('\t')).join('\n') + '\n',
    );
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
}
