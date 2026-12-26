import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';

test('DockLayout keeps live panels through docking, reordering, resizing and removal', async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
  let browser;
  try {
    browser = await engine.launch();
    const page = await browser.newPage({ viewport: { width: 1320, height: 850 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(5500);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(server.resolvedUrls.local[0] + '#/components/dock-layout');
    const dock = page.getByRole('group', { name: 'Prints', exact: true });
    const get = (role, name) => dock.getByRole(role, { name, exact: true });
    const tab = (name) => get('tab', name);
    const grip = (index) => get('button', 'Pane ' + index + ' actions');
    const drag = async (from, to, x, y, cancel = false) => {
      const a = await from.boundingBox(), b = await to.boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 10 });
      if (cancel) await page.keyboard.press('Escape');
      await page.mouse.up();
    };
    const order = async (...groups) => {
      await expect(dock.getByRole('tablist')).toHaveCount(groups.length);
      for (const [i, group] of groups.entries())
        await expect(dock.getByRole('tablist').nth(i).getByRole('tab')).toHaveText(group.split(' '));
      await expect(dock.getByRole('separator')).toHaveCount(groups.length - 1);
    };
    const notes = get('textbox', 'Print notes');
    await notes.fill('Keep my draft');
    await notes.evaluate((el) => { el.dataset.mounted = 'original'; });
    await drag(tab('Inside'), get('tabpanel', 'Notes'), .5, .84, true);
    await order('Cover Inside', 'Notes');
    await drag(tab('Inside'), get('tabpanel', 'Notes'), .5, .84);
    await order('Cover', 'Notes', 'Inside');
    await drag(grip(2), get('tabpanel', 'Cover'), .5, .5);
    await order('Cover Notes', 'Inside');
    await expect(notes).toHaveValue('Keep my draft');
    await expect(notes).toHaveAttribute('data-mounted', 'original');
    await tab('Notes').press('Shift+ArrowLeft');
    await order('Notes Cover', 'Inside');
    await tab('Inside').press('Delete');
    await order('Notes Cover');
    await expect(tab('Notes')).toBeFocused();
    await grip(1).click();
    await page.getByRole('menuitem', { name: 'Split right' }).click();
    await order('Cover', 'Notes');
    await expect(notes).toHaveValue('Keep my draft');
    const divider = dock.getByRole('separator');
    await divider.press('Shift+ArrowRight');
    await expect(divider).toHaveAttribute('aria-valuenow', '60');
    await divider.dblclick();
    await expect(divider).toHaveAttribute('aria-valuenow', '50');
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await drag(grip(1), get('tabpanel', 'Notes'), .5, .5);
    await order('Notes Cover Inside');
    await drag(tab('Inside'), tab('Notes'), .1, .5);
    await order('Inside Notes Cover');
    await tab('Inside').press('End');
    await expect(tab('Cover')).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('button', { name: 'RTL', exact: true }).click();
    await tab('Cover').press('ArrowRight');
    await expect(tab('Notes')).toHaveAttribute('aria-selected', 'true');
    await expect(notes).toHaveValue('Keep my draft');
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
