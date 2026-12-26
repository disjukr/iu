import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';

test('component design in real layouts', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
  let browser;
  try {
    browser = await engine.launch();
    const page = await browser.newPage({ viewport: { width: 390, height: 840 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(4000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const sample = page.locator('.example');
    const open = async (name) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + name);
      await page.locator('main #' + name + ' .example').waitFor();
      await page.evaluate(() => document.fonts.ready);
    };

    await t.test('a wrapped label and its mark form one target aligned to the first line', async () => {
      await open('checkbox');
      const box = page.locator('[lang=ko] input');
      const label = box.locator('..');
      const bounds = await label.evaluate((el) => {
        const input = el.querySelector('input').getBoundingClientRect();
        const text = el.querySelector('span').getBoundingClientRect();
        return [input.width, input.height, text.left - input.right, input.top - text.top, text.height];
      });
      assert.deepEqual(bounds.slice(0, 4), [20, 20, 8, 2]);
      assert.ok(bounds[4] >= 48);
      await label.click({ position: { x: 48, y: 42 } });
      await expect(box).toBeChecked();
      const all = sample.getByRole('checkbox', { name: 'All available channels' });
      await expect(all).toHaveJSProperty('indeterminate', true);
      await all.press('Space');
      await expect(sample.getByRole('checkbox', { name: 'SMS' })).toBeChecked();
      await expect(all).toHaveJSProperty('indeterminate', false);

      await open('radio');
      await sample.getByText('Next business day', { exact: false }).click();
      const radio = sample.getByRole('radio').last();
      await expect(radio).toBeChecked();
      await expect(radio).toHaveCSS('width', '20px');
      await radio.press('ArrowUp');
      await expect(sample.getByRole('radio').first()).toBeChecked();

      await open('switch');
      const toggle = sample.getByRole('switch', { name: 'Live updates' });
      await sample.getByText('Live updates', { exact: true }).click();
      await expect(toggle).toBeChecked();
      await page.getByRole('button', { name: 'RTL', exact: true }).click();
      await expect(toggle).toHaveCSS('direction', 'rtl');
      await toggle.press('Space');
      await expect(toggle).not.toBeChecked();
    });

    await t.test('email and action keep the same baseline through focus and validation', async () => {
      await open('input');
      const field = sample.getByRole('textbox', { name: 'Email' });
      const action = sample.getByRole('button', { name: 'Continue' });
      const original = await field.boundingBox();
      const button = await action.boundingBox();
      assert.equal(original.height, 40);
      assert.equal(button.height, original.height);
      assert.ok(Math.abs(original.y - button.y) < 1);
      await field.fill('incorrect');
      await action.click();
      assert.deepEqual(await field.boundingBox(), original);
      await expect(field).toBeFocused();
    });

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise(resolve => server.httpServer.close(resolve));
  }
});
