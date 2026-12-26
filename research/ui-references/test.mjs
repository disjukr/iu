// Test the local artifacts without loading any external reference.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../apps/docs/package.json', import.meta.url));
const playwright = require('@playwright/test');
const { expect } = playwright;
const engine = process.argv[2] || 'chromium';
const full = process.argv.includes('--full');
assert(['chromium', 'firefox', 'webkit'].includes(engine));
const browser = await playwright[engine].launch();
try {
  for (const file of ['references', 'iu-atlas']) {
    const url = new URL('dist/' + file + '.html', import.meta.url);
    if (file === 'iu-atlas' && !full && !existsSync(url)) continue;
    const page = await browser.newPage({
      offline: true,
      viewport: { width: 1380, height: 900 },
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const el = (selector) => page.locator(selector);
    await page.goto(url.href);
    await expect(el('h1')).toHaveText('Button');
    const totals = await page.evaluate(async () => {
      const { index, pairs } = JSON.parse(document.getElementById('data').textContent);
      const get = (selector) => document.querySelector(selector);
      const all = (selector) => Array.from(document.querySelectorAll(selector));
      const totals = {
        components: index.length,
        links: 0,
        picks: 0,
        code: 0,
        measures: 0,
        images: 0,
        states: 0,
        pairedSources: 0,
        pairedImages: 0,
      };
      const check = (ok, key) => {
        if (!ok) throw Error(key);
      };
      const picture = async (img, spec) => {
        if (!img.complete)
          await new Promise((resolve, reject) => {
            img.addEventListener('load', resolve, { once: true });
            img.addEventListener('error', () => reject(new Error(img.alt)), { once: true });
          });
        await img.decode();
        check(
          img.naturalWidth === spec.width && img.naturalHeight === spec.height && img.currentSrc === spec.src,
          img.alt,
        );
      };
      for (const item of index) {
        const name = item.name;
        window.render('#' + name);
        check(get('h1').textContent === name && get('#names [aria-current]').hash === '#' + name, name);
        const refs = all('#refs a').map((a) => a.getAttribute('href'));
        check(
          refs.length === item.references.length && item.references.every((r) => refs.includes(r.url)),
          name + ' references',
        );
        totals.links += refs.length;
        const picks = all('.recommend a');
        check(
          picks.length === 3 &&
            picks.every((a, j) =>
              item.references.some((r) => r.url === a.getAttribute('href') && r.pick === j + 1),
            ),
          name + ' picks',
        );
        totals.picks += picks.length;
        const seen = new Set();
        for (let n = 0; n < item.images.length; n++) {
          if (n > 0 && get('#source')) {
            const select = get('#source');
            select.value = String(n);
            select.dispatchEvent(new Event('change'));
          }
          const link = n ? get('#peer a').getAttribute('href') : '';
          const img = item.images.find((x) => x.url === link);
          check(img && !seen.has(img.source), name + ' sources');
          seen.add(img.source);
          await picture(get(n ? '#peer img' : '.current img'), img);
          totals.images++;
        }
        window.render('#' + name + '/code');
        const code = all('.exampleLinks a').map((a) => a.getAttribute('href'));
        check(
          code.length === item.projects && item.appLinks.every((e) => code.includes(e.example)),
          name + ' code',
        );
        totals.code += code.length;
        if (!item.measured.length) continue;
        window.render('#' + name + '/measure');
        const measured = all('.metrics tbody tr');
        check(
          measured.length === item.measured.length &&
            !get('.observations').textContent.match(/undefined|NaN|Infinity/),
          name + ' metrics',
        );
        totals.measures += measured.length;
        for (const radio of all('.states input')) {
          radio.click();
          const images = all('.sample img');
          check(images.length === measured.length, name + ' samples');
          for (const [j, img] of images.entries()) {
            const spec = item.measured[j].frames[radio.value];
            await picture(img, spec);
            check(img.clientWidth === img.naturalWidth, name + ' sample scale');
            totals.states++;
          }
        }
      }
      check(pairs.length === 13, 'role comparisons');
      for (const pair of pairs) {
        window.render('#pairs/' + pair.key);
        const rows = all('.pairRow');
        check(rows.length === pair.rows.length && get('h1').textContent === pair.title, pair.key);
        check(get('#pairChoice').value === pair.key, pair.key + ' dropdown');
        for (const [j, row] of rows.entries()) {
          const { source, urls } = pair.rows[j];
          check(row.querySelector('h2').textContent === source, pair.key + ' source');
          if (source !== 'iu') totals.pairedSources++;
          const cells = [...row.querySelectorAll('figure')];
          check(cells.length === 2, pair.key + ' cells');
          for (const [k, cell] of cells.entries()) {
            const name = pair.names[k];
            check(
              cell.querySelector('a').getAttribute('href') === (urls[k] || '#' + name),
              pair.key + ' link',
            );
            const img = cell.querySelector('img');
            if (!img) continue;
            const spec = index
              .find((i) => i.name === name)
              .images.find((i) => i.source === source && i.url === urls[k]);
            check(spec && img.alt.includes(name), name + ' image');
            await picture(img, spec);
            totals.pairedImages++;
          }
        }
      }
      window.render();
      return totals;
    });
    assert.deepEqual(
      [totals.components, totals.links, totals.picks, totals.code, totals.measures],
      [137, 3849, 411, 485, 74],
    );
    assert.equal(totals.pairedSources, 44);
    if (file === 'references') assert.equal(totals.images + totals.states + totals.pairedImages, 0);
    if (file === 'iu-atlas' && full) {
      assert.deepEqual([totals.images, totals.states], [454, 76]);
      assert.equal(totals.pairedImages, 114);
      const recorded = readFileSync(new URL('evidence/previews.tsv', import.meta.url), 'utf8')
        .trim()
        .split('\n')
        .slice(1)
        .map((line) => {
          const [name, system, sample, width, height, href] = line.split('\t');
          return [name, system, sample, +width, +height, system === 'iu' ? '' : href].join('\t');
        })
        .sort();
      const actual = await page.evaluate(() => {
        const { index } = JSON.parse(document.getElementById('data').textContent);
        const result = [];
        for (const item of index) {
          for (const img of item.images) {
            const type = img.fixture
              ? 'fixture'
              : item.name === 'Image' && img.source === 'SEED React'
                ? 'fallback'
                : 'example';
            result.push([item.name, img.source, type, img.width, img.height, img.url].join('\t'));
          }
          for (const m of item.measured) {
            for (const [state, img] of Object.entries(m.frames)) {
              result.push(
                [item.name, m.system, state, img.width, img.height, m.system === 'iu' ? '' : m.url].join(
                  '\t',
                ),
              );
            }
          }
        }
        return result.sort();
      });
      assert.deepEqual(actual, recorded);
    }
    await page.keyboard.press('/');
    await expect(el('#query')).toBeFocused();
    await el('#query').fill('클립보드');
    await expect(el('#names a')).toHaveCount(1);
    await page.keyboard.press('ArrowDown');
    await expect(el('#names a')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(el('h1')).toHaveText('CopyButton');
    await el('#query').fill('');
    await el('#order').selectOption('group');
    await expect(el('#names h3')).toHaveCount(13);
    await el('#order').selectOption('projects');
    await el('#compare').click();
    await el('#names a[href="#Button"]').click();
    await expect(el('h1')).toHaveText('Button');
    await el('#direct').check();
    await expect(el('#refs a')).toHaveCount(70);
    await el('#kind').selectOption('design');
    await el('#needle').fill('GitHub Primer');
    await expect(el('#refs a')).toHaveCount(1);
    await el('#needle').fill('this-source-does-not-exist');
    await el('#clear').click();
    await expect(el('#refs a')).toHaveCount(79);
    if (totals.images) {
      const count = await el('#source option').count();
      if (count) {
        await el('#source').selectOption('1');
        await el('#peerTools [data-step="-1"]').click();
        await expect(el('#source')).toHaveValue(String(count));
        await el('#peer .frame').focus();
        await page.keyboard.press('Enter');
        await expect(el('#viewer')).toBeVisible();
        await page.keyboard.press('ArrowRight');
        await expect(el('#viewTitle')).toContainText('· iu');
        await el('#navigate [data-step="1"]').click();
        await expect(el('#source')).toHaveValue('1');
        await el('#magnify').selectOption('2');
        assert(await el('#large img').evaluate((img) => img.clientWidth === 2 * img.naturalWidth));
        await page.keyboard.press('Escape');
        await expect(el('#viewer')).not.toBeVisible();
        await expect(el('#peer .frame')).toBeFocused();
        if (totals.images === 454) {
          await el('#source').selectOption({ label: 'Mantine' });
          await el('#names a[href="#Checkbox"]').click();
          await expect(el('#source option:checked')).toHaveText('Mantine');
        }
      }
    }
    await el('#pairs').click();
    await expect(el('#pairs')).toHaveAttribute('aria-current', 'page');
    await expect(el('#pairChoice option')).toHaveCount(13);
    await el('#pairChoice').selectOption('Tabs-SegmentedControl');
    await expect(el('h1')).toHaveText('탭과 보기 전환');
    await expect(el('.pairRow')).toHaveCount(5);
    await el('#pairNext').focus();
    await page.keyboard.press('Enter');
    await expect(el('#pairChoice')).toHaveValue('Button-Input');
    await expect(el('#pairNext')).toBeFocused();
    await el('#pairPrev').click();
    await expect(el('#pairChoice')).toHaveValue('Tabs-SegmentedControl');
    if (totals.pairedImages === 114) {
      await el('.pairRow .frame').first().click();
      await expect(el('#viewTitle')).toHaveText('Tabs · iu');
      await page.keyboard.press('ArrowRight');
      await expect(el('#viewTitle')).toHaveText('SegmentedControl · iu');
      await page.keyboard.press('ArrowRight');
      await expect(el('#viewTitle')).toHaveText('Tabs · Chakra UI');
      await expect(el('#original')).toHaveAttribute('href', 'https://chakra-ui.com/docs/components/tabs');
      await page.keyboard.press('Escape');
      await expect(el('#viewer')).not.toBeVisible();
    }
    await el('#overview').click();
    await expect(el('#ranks a')).toHaveCount(137);
    await el('#sort').selectOption('uses');
    await expect(el('#ranks a b').nth(1)).toHaveText('Text');
    await el('#sort').selectOption('systems');
    await expect(el('#ranks a b').first()).toHaveText('Button');
    await el('#ranks a').first().click();
    await expect(el('.exampleLinks a')).toHaveCount(16);
    await el('.sectionTabs [href="#Button/measure"]').click();
    await expect(el('.metrics tbody tr')).toHaveCount(12);
    if (totals.states) {
      await el('.states input[value=press]').check();
      await expect(el('.sample img').first()).toHaveAttribute('alt', /누름/);
    }
    for (const width of [320, 375, 600, 761, 1024, 1440]) {
      await page.setViewportSize({ width, height: 740 });
      await page.emulateMedia({ colorScheme: width % 2 ? 'dark' : 'light' });
      const overflow = await page.evaluate(
        (full) => {
          const { index: entries, pairs } = JSON.parse(document.getElementById('data').textContent);
          const routes = ['usage', ...pairs.map((pair) => 'pairs/' + pair.key)];
          for (const e of entries) {
            if (
              full ||
              [
                'Button',
                'ChatMessageMetadata',
                'PowerSearch',
                'Tooltip',
                'Tabs',
                'Dialog',
                'Checkbox',
                'ImageViewer',
              ].includes(e.name)
            )
              routes.push(e.name, e.name + '/code');
            if (e.measured.length) routes.push(e.name + '/measure');
          }
          const bad = [];
          for (const route of routes) {
            window.render('#' + route);
            for (const row of document.querySelectorAll('.pairRow')) {
              const frames = [...row.querySelectorAll('.window img')];
              if (!frames.length) continue;
              const scales = frames.map(
                (img) => img.getBoundingClientRect().width / +img.getAttribute('width'),
              );
              if (
                scales.length !== 2 ||
                !scales.every((n) => n > 0 && n < 1.001) ||
                Math.abs(scales[0] - scales[1]) > 0.001
              )
                bad.push([route, row.querySelector('h2').textContent, 'scale', scales]);
            }
            for (const box of document.querySelectorAll(
              'html,header,#names,#main,.metrics,.sample,.sectionTabs,.pairRow',
            )) {
              if (box.scrollWidth > box.clientWidth + 1)
                bad.push([route, box.id || box.className || box.tagName, box.scrollWidth - box.clientWidth]);
            }
          }
          window.render();
          return bad.slice(0, 8);
        },
        width === 320 || width === 761,
      );
      assert.deepEqual(overflow, [], engine + ' overflow at ' + width + 'px · ' + JSON.stringify(overflow));
    }
    await page.setViewportSize({ width: 375, height: 740 });
    await el('#browse').click();
    await expect(el('#library')).toHaveAttribute('role', 'main');
    await expect(el('#libraryTitle')).toBeVisible();
    await el('#query').fill('Typography');
    await expect(el('#names a')).toHaveCount(6);
    await page.keyboard.press('Escape');
    await expect(el('#browse')).toHaveAttribute('aria-expanded', 'false');
    await el('#browse').click();
    await el('#query').fill('Text');
    await page.keyboard.press('Enter');
    await expect(el('h1')).toHaveText('Text');
    await expect(el('#main')).toBeVisible();
    await expect(el('#names')).not.toBeVisible();
    await el('#skip').focus();
    await page.keyboard.press('Enter');
    await expect(el('#main')).toBeFocused();
    assert.deepEqual(errors, []);
    console.log(engine, file, totals);
    await page.close();
  }
} finally {
  await browser.close();
}
