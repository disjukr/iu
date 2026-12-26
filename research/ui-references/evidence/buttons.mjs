// Recheck the first visible text button in the same documentation examples.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import {filmstrip, saveFrames} from './frames.mjs';

const require = createRequire(new URL('../../../apps/docs/package.json', import.meta.url));
const { chromium } = require('@playwright/test');
const { preview } = await import(require.resolve('vite'));
const server = await preview({
  root: fileURLToPath(new URL('../../../apps/docs/', import.meta.url)),
  configFile: false,
  preview: { host: '127.0.0.1', port: 0 },
});
const urls = [
  ['iu', '#/components/button', '.demo .demo-actions button'],
  ['GitHub Primer', 'https://primer.style/product/components/button/', 'main [class*=ComponentExample__preview] button'],
  ['Radix Themes', 'https://www.radix-ui.com/themes/docs/components/button', 'button.rt-Button'],
  ['shadcn/ui', 'https://ui.shadcn.com/docs/components/base/button', '[data-slot=component-preview] [data-slot=preview] button'],
  ['Mantine', 'https://mantine.dev/core/button/', 'main .mantine-Button-root'],
  ['HeroUI', 'https://heroui.com/en/docs/react/components/button', '.docs-demo-stage__demo button'],
  ['Material UI', 'https://mui.com/material-ui/react-button/', 'main button.MuiButton-root'],
  ['Chakra UI', 'https://chakra-ui.com/docs/components/button', '.example-tabs [data-part=content]:not([hidden]) button'],
  ['daisyUI', 'https://daisyui.com/components/button/', 'main .component-preview .preview button'],
  ['Kobalte · Solid', 'https://kobalte.dev/docs/core/components/button', '[class*=_preview-stage-inner_] button'],
  ['SEED React', 'https://seed-design.io/react/components/action-button', 'main .seed-chip-tabs__content:not([hidden]) button'],
  ['Toss TDS Mobile', 'https://tossmini-docs.toss.im/tds-mobile/components/button/', 'main .preview button'],
];

const headers = ['system', 'height', 'font', 'weight', 'inlinePadding', 'radius', 'shadow', 'gradient', 'transitionMs', 'reducedMs', 'hoverChanges', 'pressChanges', 'url'];
const rows = [headers];
const read = button => button.evaluate(el => {
  const s = getComputedStyle(el);
  const properties = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'boxShadow', 'transform', 'translate', 'scale', 'opacity', 'filter', 'outlineColor', 'outlineWidth'];
  const durations = s.transitionDuration.split(',').map(t => parseFloat(t) * (t.endsWith('ms') ? 1 : 1000));
  return {
    metrics: [el.offsetHeight, parseFloat(s.fontSize), s.fontWeight, parseFloat(s.paddingInlineStart),
      parseFloat(s.borderTopLeftRadius), Number(s.boxShadow !== 'none'), Number(s.backgroundImage.includes('gradient(')), Math.round(Math.max(...durations))],
    style: Object.fromEntries(properties.map(p => [p, s[p]])),
    label: el.innerText.trim().slice(0, 24),
  };
});
function changes(before, after) {
  return Object.keys(before.style).filter(key => before.style[key] !== after.style[key]).join(',') || '—';
}

let browser;
try {
  browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1360, height: 980 }, colorScheme: 'light', locale: 'en-US',
    reducedMotion: 'no-preference', serviceWorkers: 'block',
  });
  await context.route('**/*', route => {
    const request = route.request();
    const host = new URL(request.url()).hostname;
    if (!['GET', 'HEAD'].includes(request.method()) || ['media', 'image'].includes(request.resourceType()) ||
        /analytics|doubleclick|sentry|tagmanager|hotjar|googlesyndication|adservice/.test(host)) return route.abort();
    return route.continue();
  });
  async function measure([system, url, selector]) {
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    try {
      const response = await page.goto(new URL(url, server.resolvedUrls.local[0]).href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      if (!response.ok()) throw new Error(system + ' HTTP ' + response.status());
      const button = page.locator(selector).filter({ visible: true, hasText: /\S/ }).first();
      await button.waitFor();
      await button.evaluate(el => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(850);
      const rest = await read(button);
      const snapshot=await filmstrip(page,button,{component:'Button',system,url},5);
      await snapshot?.('rest');
      await button.hover();
      await page.waitForTimeout(560);
      const hover = await read(button);
      await snapshot?.('hover');
      await page.mouse.down();
      await page.waitForTimeout(560);
      const press = await read(button);
      await snapshot?.('press');
      // Release off the button so the example's action is never invoked.
      await page.mouse.move(0, 0);
      await page.mouse.up();
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForTimeout(560);
      const reduced = await read(button);
      console.log(system, rest.label.replace(/\s+/g, ' '), rest.metrics[0]);
      return [system, ...rest.metrics, reduced.metrics.at(-1), changes(rest, hover), changes(hover, press), url];
    } finally {
      await page.close();
    }
  }
  for (let i = 0; i < urls.length; i += 3) {
    rows.push(...await Promise.all(urls.slice(i, i + 3).map(measure)));
  }
  writeFileSync(new URL('buttons.tsv', import.meta.url), rows.map(row => row.join('\t')).join('\n') + '\n');
  saveFrames('buttons');
} finally {
  await browser?.close();
  await new Promise(resolve => server.httpServer.close(resolve));
}
