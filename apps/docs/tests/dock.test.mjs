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
      const a = await from.boundingBox(),
        b = await to.boundingBox();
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
      const windows = await dock.locator('[data-pane][data-floating]').count();
      await expect(dock.getByRole('separator')).toHaveCount(Math.max(0, groups.length - windows - 1));
    };
    const spacing = page.getByRole('button', { name: 'Compact spacing' });
    await expect(tab('Cover')).toBeVisible();
    for (const height of [28, 40]) {
      await tab('Inside').hover();
      const tabs = await dock.getByRole('tab').evaluateAll((nodes) =>
        nodes.map((tab) => {
          const item = tab.parentElement;
          const surface = getComputedStyle(item, '::after');
          return {
            height: tab.getBoundingClientRect().height,
            rounded: [getComputedStyle(tab), getComputedStyle(item), surface].every(
              (style) =>
                parseFloat(style.borderTopLeftRadius) >= tab.getBoundingClientRect().height / 2 &&
                style.borderRadius === style.borderTopLeftRadius,
            ),
            visible: surface.backgroundColor !== 'rgba(0, 0, 0, 0)',
          };
        }),
      );
      assert.equal(tabs.length, 3);
      for (const tab of tabs) assert.deepEqual(tab, { height, rounded: true, visible: true });
      await spacing.click();
    }
    const notes = get('textbox', 'Print notes');
    await notes.fill('Keep my draft');
    await notes.evaluate((el) => {
      el.dataset.mounted = 'original';
    });
    await drag(tab('Inside'), tab('Inside'), 0.2, 0.5, true);
    await expect(tab('Cover')).toHaveAttribute('aria-selected', 'true');
    await drag(grip(1), grip(1), 0.15, 0.5, true);
    await expect(page.getByRole('menu')).toHaveCount(0);
    await drag(tab('Inside'), get('tabpanel', 'Notes'), 0.5, 0.84, true);
    await order('Cover Inside', 'Notes');
    await tab('Inside').click({ button: 'right' });
    await expect(tab('Inside')).toHaveAttribute('aria-selected', 'true');
    const splitDown = page.getByRole('menuitem', { name: 'Split down', exact: true });
    await expect(splitDown).toBeVisible();
    await expect(page.getByRole('menu').getByRole('separator')).toHaveCount(3);
    await page.keyboard.press('Escape');
    await expect(tab('Inside')).toBeFocused();
    await tab('Inside').press('Shift+F10');
    await splitDown.click();
    await order('Cover', 'Inside', 'Notes');
    await expect(tab('Inside')).toBeFocused();
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await drag(tab('Inside'), get('tabpanel', 'Notes'), 0.5, 0.84);
    await order('Cover', 'Notes', 'Inside');
    await drag(grip(2), get('tabpanel', 'Cover'), 0.5, 0.5);
    await order('Cover Notes', 'Inside');
    await expect(notes).toHaveValue('Keep my draft');
    await expect(notes).toHaveAttribute('data-mounted', 'original');
    await drag(tab('Notes'), get('tabpanel', 'Notes'), 0.45, 0.46);
    await order('Cover', 'Inside', 'Notes');
    const floating = get('group', 'Move floating pane 3');
    await expect(floating).toBeVisible();
    await expect(dock.getByRole('button', { name: /Move floating pane/ })).toHaveCount(0);
    const frame = dock.locator('[data-pane][data-floating]');
    await expect(frame).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(frame).toHaveCSS('backdrop-filter', 'none');
    await expect(floating).toHaveCSS('backdrop-filter', /blur/);
    const before = await floating.boundingBox();
    await floating.press('ArrowRight');
    await expect.poll(async () => (await floating.boundingBox()).x).toBeGreaterThan(before.x + 5);
    const panel = get('tabpanel', 'Notes');
    const width = (await panel.boundingBox()).width;
    await get('button', 'Resize floating pane 3').press('Shift+ArrowLeft');
    await expect.poll(async () => (await panel.boundingBox()).width).toBeLessThan(width - 20);
    // Even at the limit, the entire resize target stays outside the frame.
    const canvas = await frame.evaluate((el) => el.parentElement.getBoundingClientRect().toJSON());
    const bottomGap = async () => {
      const box = await frame.boundingBox();
      return canvas.bottom - box.y - box.height;
    };
    await floating.press('Shift+ArrowDown');
    await expect.poll(bottomGap).toBeCloseTo(6, 0);
    await get('button', 'Resize floating pane 3').press('Shift+ArrowDown');
    await expect.poll(bottomGap).toBeCloseTo(6, 0);
    for (const [dir, cursor] of Object.entries({
      n: 'ns', s: 'ns', w: 'ew', e: 'ew', nw: 'nwse', ne: 'nesw', sw: 'nesw', se: 'nwse',
    })) {
      const box = await frame.boundingBox();
      const dx = dir.includes('w') ? 1 : dir.includes('e') ? -1 : 0;
      const dy = dir.includes('n') ? 1 : dir.includes('s') ? -1 : 0;
      const offset = dx && dy ? 1 : -2;
      const x = box.x + (dx === 1 ? offset : dx === -1 ? box.width - offset : box.width / 2);
      const y = box.y + (dy === 1 ? offset : dy === -1 ? box.height - offset : box.height / 2);
      const hit = (point) => getComputedStyle(document.elementFromPoint(...point)).cursor;
      assert.equal(await page.evaluate(hit, [x, y]), cursor + '-resize', dir);
      const inside = dx && dy ? 5 : 2;
      const inner = [x + dx * (inside - offset), y + dy * (inside - offset)];
      assert.equal(await page.evaluate((pt) => document.elementFromPoint(...pt).hasAttribute('data-resize'), inner), false, dir);
      if (dx && dy) {
        const target = await dock.locator(`[data-resize="${dir}"]`).boundingBox();
        const outsideX = dx === 1 ? box.x - target.x : target.x + target.width - box.x - box.width;
        const outsideY = dy === 1 ? box.y - target.y : target.y + target.height - box.y - box.height;
        assert.ok(outsideX <= 6.1 && outsideY <= 6.1, dir);
      }
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx * 4, y + dy * 4, { steps: 3 });
      await page.mouse.up();
      const after = await frame.boundingBox();
      assert.ok(Math.abs(after.x - box.x - Math.max(dx, 0) * 4) < 1, dir);
      assert.ok(Math.abs(after.y - box.y - Math.max(dy, 0) * 4) < 1, dir);
      assert.ok(Math.abs(after.width - box.width + Math.abs(dx) * 4) < 1, dir);
      assert.ok(Math.abs(after.height - box.height + Math.abs(dy) * 4) < 1, dir);
    }
    await drag(grip(3), tab('Cover'), 0.9, 0.5);
    await order('Cover Notes', 'Inside');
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
    await expect(divider).toHaveCSS('position', 'absolute');
    await drag(divider, dock, 0.39, 0.5);
    await expect.poll(async () => Math.round(Number(await divider.getAttribute('aria-valuenow')))).toBe(39);
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await drag(grip(1), get('tabpanel', 'Notes'), 0.5, 0.85);
    await order('Notes', 'Cover Inside');
    await expect(divider).toHaveAttribute('aria-orientation', 'horizontal');
    await grip(2).click();
    await page.getByRole('menuitem', { name: 'Float pane', exact: true }).click();
    await order('Notes', 'Cover Inside');
    await expect(get('group', 'Move floating pane 2')).toBeVisible();
    await grip(2).click();
    await page.getByRole('menuitem', { name: 'Dock pane', exact: true }).click();
    await order('Notes Cover Inside');
    await tab('Notes').click();
    await expect(notes).toHaveAttribute('data-mounted', 'original');
    await page.getByRole('button', { name: 'Reset layout' }).click();
    await drag(grip(1), get('tabpanel', 'Notes'), 0.5, 0.5);
    await order('Notes Cover Inside');
    await drag(tab('Inside'), tab('Notes'), 0.1, 0.5);
    await order('Inside Notes Cover');
    await tab('Inside').press('End');
    await expect(tab('Cover')).toHaveAttribute('aria-selected', 'true');
    await page.getByRole('button', { name: 'RTL', exact: true }).click();
    await tab('Cover').press('ArrowRight');
    await expect(tab('Notes')).toHaveAttribute('aria-selected', 'true');
    await expect(notes).toHaveValue('Keep my draft');
    const choose = async (index, name) => {
      await grip(index).click();
      await page.getByRole('menuitem', { name, exact: true }).click();
    };
    const tiled = dock.locator('[data-pane]:not([data-floating])');
    const reopen = get('button', 'Reopen prints');
    await choose(1, 'Float pane');
    await order('Inside Notes Cover');
    await expect(tiled).toHaveCount(0);
    await expect(get('group', 'Move floating pane 1')).toBeVisible();
    await expect(reopen).toHaveCount(0);
    await drag(grip(1), dock, 0.96, 0.88);
    await order('Inside Notes Cover');
    await expect(tiled).toHaveCount(1);
    await expect(tab('Notes')).toBeFocused();
    await choose(1, 'Float pane');
    await choose(1, 'Dock tab');
    await order('Notes', 'Inside Cover');
    await expect(notes).toHaveValue('Keep my draft');
    await expect(notes).toHaveAttribute('data-mounted', 'original');
    await tab('Notes').press('Delete');
    await order('Inside Cover');
    await expect(dock.getByRole('tab', { selected: true })).toBeFocused();
    await tab('Inside').press('Delete');
    await tab('Cover').press('Delete');
    await order();
    await expect(dock.locator('[data-pane]')).toHaveCount(0);
    await reopen.click();
    await order('Cover Inside', 'Notes');
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
