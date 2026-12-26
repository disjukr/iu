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

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
