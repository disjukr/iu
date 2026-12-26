import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';

test('compact spacing across component boundaries', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
  let browser;
  try {
    browser = await engine.launch();
    const page = await browser.newPage({ viewport: { width: 900, height: 780 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const sample = page.locator('.example');
    const toggle = page.getByRole('button', { name: 'Compact spacing' });
    const open = async (slug) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
      await page.locator('main #' + slug + ' .example').waitFor();
      await page.evaluate(() => document.fonts.ready);
    };
    const height = async (element) => Math.round((await element.boundingBox()).height);

    await t.test('menus, popup actions and toolbars inherit the chosen spacing', async () => {
      await open('menubar');
      const bar = sample.getByRole('menubar');
      const file = bar.getByRole('menuitem', { name: 'File' });
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      assert.equal(await height(bar), 46);
      await toggle.click();
      assert.equal(await height(bar), 32);
      await file.press('ArrowDown');
      const create = sample.getByRole('menuitem', { name: 'New' });
      await expect(create).toBeFocused();
      assert.equal(await height(create), 28);
      await create.press('Escape');
      await expect(file).toBeFocused();
      await open('toolbar');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      const toolbar = sample.getByRole('toolbar');
      assert.equal(await height(toolbar), 34);
      await toolbar.evaluate((el) => el.setAttribute('data-density', 'normal'));
      assert.equal(await height(toolbar), 50);
      await toolbar.evaluate((el) => el.removeAttribute('data-density'));
      assert.equal(await height(toolbar), 34);
    });

    await t.test('changing density preserves expanded branches and keyboard selection', async () => {
      await open('tree-view');
      const report = sample.getByRole('treeitem', { name: 'Reports' });
      await report.press('ArrowRight');
      await report.press('Enter');
      await expect(report).toHaveAttribute('aria-expanded', 'true');
      await expect(report).toHaveAttribute('aria-selected', 'true');
      assert.equal(await height(report), 24);
      assert.equal(await height(report.locator('[data-expand]')), 24);
      await toggle.click();
      assert.equal(await height(report), 38);
      await expect(report).toHaveAttribute('aria-expanded', 'true');
      await expect(report).toHaveAttribute('aria-selected', 'true');
      await expect(sample.getByRole('treeitem', { name: '2026' })).toBeVisible();
    });

    await t.test('a compact form preserves the typed value and keeps joined actions within the field', async () => {
      await open('button');
      const name = sample.getByRole('textbox');
      const save = sample.getByRole('button', { name: 'Save changes' });
      await name.fill('최종찬 · 편집자');
      assert.equal(await height(name), 40);
      await toggle.click();
      assert.equal(await height(name), 32);
      assert.equal(await height(save), 32);
      await expect(name).toHaveValue('최종찬 · 편집자');
      await open('number-field');
      const count = sample.getByRole('spinbutton');
      assert.equal(await height(count), 32);
      const plus = sample.getByRole('button').last();
      const box = await count.boundingBox();
      const hit = await plus.boundingBox();
      assert.ok(hit.width >= 24 && hit.height >= 24);
      assert.equal(hit.y + hit.height / 2, box.y + box.height / 2);
      const before = Number(await count.inputValue());
      await plus.click();
      await expect(count).toHaveValue(String(before + 1));
      await toggle.click();
    });

    await t.test('grid density keeps the visible record and the bottom edge in place', async () => {
      await open('data-grid');
      const grid = sample.getByRole('grid');
      const header = grid.getByRole('row').first();
      const position = () => grid.evaluate((el) => [
        el.scrollTop,
        el.scrollHeight - el.clientHeight - el.scrollTop,
      ]);
      await grid.evaluate((el) => (el.scrollTop = 350 * 44 + 11));
      await expect(grid.locator('[data-cell="350-0"]')).toBeInViewport();
      await toggle.click();
      await expect.poll(() => height(header)).toBe(32);
      await expect.poll(async () => (await position())[0]).toBe(350 * 32 + 8);
      await grid.evaluate((el) => (el.scrollTop = el.scrollHeight));
      const last = grid.locator('[data-cell="999-0"]');
      await expect(last).toBeInViewport();
      await toggle.click();
      await expect.poll(() => height(header)).toBe(44);
      await expect.poll(async () => (await position())[1]).toBe(0);
      await expect(last).toBeInViewport();
    });

    await t.test('a mounted portal follows its source without changing the surrounding page', async () => {
      await open('portal');
      await sample.getByRole('button', { name: 'Toggle portal' }).click();
      const dismiss = page.getByRole('button', { name: 'Dismiss', exact: true });
      const original = await height(toggle);
      assert.equal(await height(dismiss), 40);
      await toggle.click();
      await expect.poll(() => height(dismiss)).toBe(32);
      assert.equal(await height(toggle), original);
      await toggle.click();
      await expect.poll(() => height(dismiss)).toBe(40);
      await dismiss.click();
    });

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
