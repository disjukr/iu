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

    await t.test('a single lens follows a range while independent marks persist', async () => {
      await open('segmented-control');
      const buttons = sample.getByRole('radio');
      const y = (btn) => btn.evaluate(el => el.offsetTop);
      assert.equal(await y(buttons.first()), await y(buttons.last()));
      await buttons.first().press('ArrowRight');
      await expect(buttons.nth(1)).toBeChecked();
      await expect(sample.locator('output')).toContainText('21h 05m');

      await open('toggle-group');
      const marks = sample.getByRole('group', { name: 'Formatting' }).getByRole('button');
      await marks.first().press('ArrowRight');
      await expect(marks.last()).toBeFocused();
      await marks.last().press('Space');
      await expect(marks.first()).toHaveAttribute('aria-pressed', 'true');
      await expect(marks.last()).toHaveAttribute('aria-pressed', 'true');
      await expect(sample.locator('p')).toHaveCSS('font-style', 'italic');
      await expect(sample.locator('p')).toHaveCSS('font-weight', '700');
    });

    await t.test('stars preview without committing, and tag removal hands focus back', async () => {
      await open('rating');
      const stars = sample.getByRole('radio');
      await stars.last().hover();
      await expect(sample.locator('[data-filled=true]')).toHaveCount(5);
      await expect(stars.nth(2)).toBeChecked();
      await page.mouse.move(0, 0);
      await expect(sample.locator('[data-filled=true]')).toHaveCount(3);
      await stars.nth(2).press('ArrowRight');
      await expect(sample.locator('output')).toHaveText('Very good');

      await open('tags-input');
      const entry = sample.getByRole('textbox', { name: 'Topics' });
      await entry.fill('News, Design, 협업, 협업');
      await entry.press('Enter');
      await expect(sample.getByRole('button')).toHaveCount(3);
      const tag = sample.getByRole('button', { name: 'Remove 협업' });
      await entry.press('ArrowLeft');
      await expect(tag).toBeFocused();
      await tag.press('Enter');
      await expect(entry).toBeFocused();
      await entry.press('Backspace');
      await expect(sample.getByRole('button')).toHaveCount(1);
    });

    await t.test('range handles meet and separate on one track in both directions', async () => {
      await open('slider');
      const low = sample.getByRole('slider', { name: 'Nightly rate minimum' });
      const high = sample.getByRole('slider', { name: 'Nightly rate maximum' });
      const total = sample.locator('output').first();
      await low.press('End');
      await expect(total).toHaveText('$265 – $265');
      await high.press('Home');
      await expect(high).toHaveValue('265');
      await low.press('ArrowLeft');
      await expect(low).toHaveValue('260');
      for (const rtl of [false, true]) {
        if (rtl) {
          await page.reload();
          await page.getByRole('button', { name: 'RTL', exact: true }).click();
        }
        await low.press('End');
        const rect = await low.boundingBox();
        assert.deepEqual(await high.boundingBox(), rect);
        const x = (n) => rect.x + 11 + (rect.width - 22) * (rtl ? 1 - n / 400 : n / 400);
        const y = rect.y + rect.height / 2;
        await page.mouse.move(x(265) + (rtl ? 5 : -5), y);
        await page.mouse.down();
        await page.mouse.move(x(90), y, { steps: 6 });
        await page.mouse.up();
        await expect.poll(async () => Number(await low.inputValue())).toBeLessThan(110);
        await expect(high).toHaveValue('265');
        await page.mouse.click(x(320), y);
        await expect.poll(async () => Number(await high.inputValue())).toBeGreaterThan(300);
        await high.press('Home');
        await expect(high).toHaveValue(await low.inputValue());
        await high.press('End');
        await expect(high).toHaveValue('400');
      }
    });

    await t.test('toolbar commands share history and skip unavailable actions', async () => {
      await open('toolbar');
      const command = (name) => sample.getByRole('button', { name });
      await command('Undo').press('ArrowRight');
      await expect(command('Bold')).toBeFocused();
      await command('Italic').press('Space');
      await expect(sample.locator('p')).toHaveCSS('font-style', 'italic');
      await command('Undo').click();
      await expect(command('Italic')).toHaveAttribute('aria-pressed', 'false');
      await command('Redo').click();
      await expect(command('Italic')).toHaveAttribute('aria-pressed', 'true');
      await expect(command('Redo')).toBeDisabled();
    });

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise(resolve => server.httpServer.close(resolve));
  }
});
