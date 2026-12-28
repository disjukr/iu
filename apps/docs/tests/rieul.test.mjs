import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';
import { screens } from '../src/rieul/screens.ts';
import { assertExampleFonts } from '../../../scripts/assert-example-fonts.mjs';

test('Rieul examples use only the local workspace', { timeout: 120000 }, async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
  let browser;
  try {
    browser = await engine.launch();
    const url = server.resolvedUrls.local[0];
    const page = await browser.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
    const errors = [];
    page.setDefaultTimeout(4500);
    page.on('pageerror', (e) => errors.push([page.url(), e.message]));
    page.on('request', (request) => {
      if (/^https?:/.test(request.url()) && !request.url().startsWith(url))
        errors.push(['remote request', request.url()]);
    });
    const role = (role, name) => page.getByRole(role, { name, exact: true });
    const button = (name) => role('button', name);
    const tab = (name) => role('tab', name);
    const menu = (name) => role('menuitem', name);
    const field = (name) => role('textbox', name);
    const status = (text) => page.getByText(text, { exact: true });
    const dock = page.getByRole('group', { name: 'Workspace', exact: true });
    const screen = async (id) => {
      const path = url + 'rieul.html#/' + id;
      // A repeated hash does not reset the workspace after navigating folders or changing tabs.
      if (page.url() === path) await page.reload();
      else await page.goto(path);
      await expect(page).toHaveTitle(screens.find(([key]) => key === id)[1] + ' · Rieul · iu');
      await expect(page.locator('.r-shell')).toBeVisible();
    };
    const sameHeight = async (root, selector, height) => {
      const sizes = () =>
        root
          .locator(selector)
          .evaluateAll((elements) => [
            ...new Set(elements.map((el) => el.getBoundingClientRect().height).filter(Boolean)),
          ]);
      await expect.poll(sizes, { message: selector }).toEqual([height]);
    };
    // Native touch input exercises pointer capture, long presses and browser panning.
    const touchInput = async (page) => {
      const session = await page.context().newCDPSession(page);
      return (type, x, y, timestamp) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          timestamp,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
        });
    };
    const fileRows = [
      '.r-file-nav',
      '.r-file-path',
      '.r-crumbs > button',
      '.r-edit-path',
      '.r-file-path > input',
      '.r-table tr',
      '.r-table th',
      '.r-table th button',
      '.r-table td',
      '.r-filename',
      '.r-status',
    ].join(', ');
    const clickRow = (title) => page.locator('.r-row').filter({ hasText: title }).first().click();
    await t.test('the guide links every screen and the workspace has no example picker', async () => {
      await page.goto(url + '#/rieul');
      await expect(page.locator('#rieul-example .component-card')).toHaveCount(screens.length);
      const hrefs = await page
        .locator('#rieul-example .component-card')
        .evaluateAll((links) => links.map((a) => a.hash));
      assert.deepEqual(hrefs.sort(), screens.map(([id]) => '#/' + id).sort());
      await page.locator('#screen-search').fill('Print workspace');
      await expect(page.locator('#rieul-example .component-card')).toHaveCount(1);
      await page.locator('#rieul-example .component-card').click();
      await expect(dock.getByRole('tablist')).toHaveCount(3);
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    await t.test('the sidebar ends at the machine list and follows the system theme', async () => {
      await screen('workbench');
      const rail = page.locator('.r-rail');
      const checkRail = async () => {
        await expect(rail.locator('.r-machines:last-child')).toBeVisible();
        await expect(rail.getByRole('button', { name: /examples|theme/i })).toHaveCount(0);
      };
      await checkRail();
      await button('Collapse sidebar').click();
      await expect(button('Expand sidebar')).toBeVisible();
      await checkRail();
      for (const colorScheme of ['dark', 'light']) {
        await page.emulateMedia({ colorScheme });
        await expect(rail).toHaveCSS('color-scheme', colorScheme);
      }
      await page.setViewportSize({ width: 390, height: 844 });
      await button('Machines').click();
      await checkRail();
      await button('Back to workspace').click();
      await expect(button('Browse examples')).toHaveCount(0);
      await page.setViewportSize({ width: 1280, height: 820 });
      await expect(button('Expand sidebar')).toBeVisible();
    });

    await t.test('the desktop rail resizes and keeps the mark centered when collapsed', async () => {
      await screen('workbench');
      const handle = role('separator', 'Resize app rail');
      const stage = page.locator('.r-stage');
      const width = async (value) => {
        await expect(handle).toHaveAttribute('aria-valuenow', String(value));
        await expect.poll(async () => (await stage.boundingBox()).x).toBe(value + 12);
      };
      await width(204);
      const box = await handle.boundingBox();
      await page.mouse.move(box.x + 6, 160);
      await page.mouse.down();
      await page.mouse.move(box.x + 56, 160);
      await page.mouse.up();
      await width(254);
      await handle.press('ArrowLeft');
      await width(238);
      await handle.press('Shift+ArrowRight');
      await width(278);
      await handle.press('Home');
      await width(176);
      await handle.press('End');
      await width(320);
      await button('Collapse sidebar').click();
      await expect(handle).toHaveCount(0);
      const logo = page.locator('.r-rail .r-logo');
      await expect(logo).toBeInViewport();
      await expect(logo).not.toHaveCSS('mask-image', 'none');
      const mark = await logo.boundingBox();
      assert.equal(mark.x + mark.width / 2, (await stage.boundingBox()).x / 2);
      await button('Expand sidebar').click();
      await width(320);
      await screen('files');
      await width(320);
      await page.evaluate(() => localStorage.removeItem('iu.rieul.rail-width'));
    });

    await t.test('swiping between machines and the workspace preserves the file pane', async () => {
      const phone = await browser.newPage({
        viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce',
      });
      try {
        await phone.goto(url + 'rieul.html#/workbench');
        const rail = phone.locator('.r-rail');
        const stage = phone.locator('.r-stage');
        await expect(rail).toBeInViewport({ ratio: 1 });
        await expect(phone.getByRole('separator')).toHaveCount(0);
        await rail.getByRole('button', { name: 'Files', exact: true }).tap();
        await expect(stage).toBeInViewport({ ratio: 1 });
        const tabs = phone.getByRole('tablist');
        await expect(stage.locator('.r-mobile-top')).toHaveCount(0);
        await expect.poll(async () => (await tabs.boundingBox()).y).toBe(0);
        await expect(stage.getByRole('button', { name: 'Machines', exact: true })).toBeInViewport();
        const panel = await phone.getByRole('tabpanel').elementHandle();
        const send = engine === chromium && await touchInput(phone);
        const swipe = async (from, to) => {
          if (send) {
            await send('touchStart', from, 460);
            for (let i = 1; i <= 8; i++) await send('touchMove', from + (to - from) * i / 8, 460);
            await send('touchEnd');
          } else {
            await phone.locator('.r-shell').evaluate((el, delta) => el.scrollBy(delta, 0), from - to);
          }
        };
        await swipe(50, 340);
        await expect(rail).toBeInViewport({ ratio: 1 });
        await swipe(340, 50);
        await expect(stage).toBeInViewport({ ratio: 1 });
        assert.ok(await panel.evaluate((el) => el.isConnected));
      } finally {
        await phone.close();
      }
    });

    await t.test('narrow strips offer all open tabs and follow the selected pane', async () => {
      const touch = await browser.newPage({
        viewport: { width: 320, height: 620 },
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      touch.setDefaultTimeout(4500);
      touch.on('pageerror', (e) => errors.push([touch.url(), e.message]));
      try {
        await touch.goto(url + 'rieul.html#/files');
        const edit = touch.getByRole('button', { name: 'Edit path' });
        await expect(edit).toBeVisible();
        await sameHeight(touch, fileRows, 40);
        await edit.tap();
        const path = touch.getByRole('textbox', { name: 'Path', exact: true });
        await expect(path).toBeFocused();
        await expect(path).toHaveValue('/Users/jongchan/Projects/Field notes');
        await expect(path).toBeInViewport({ ratio: 1 });
        await sameHeight(touch, fileRows, 40);
        await path.press('Escape');
        const pick = touch.getByRole('button', { name: 'Tabs in pane 1' });
        await pick.tap();
        await touch.getByRole('menuitem', { name: 'Studio Mac · zsh', exact: true }).tap();
        const active = touch.getByRole('tab', { name: 'zsh', exact: true });
        await expect(active).toHaveAttribute('aria-selected', 'true');
        await expect(active).toBeInViewport({ ratio: 0.95 });
        await touch.setViewportSize({ width: 1280, height: 820 });
        await expect(pick).toHaveCount(0);
        await touch.setViewportSize({ width: 320, height: 620 });
        await expect(pick).toBeVisible();
        await touch.goto(url + 'rieul.html#/detached');
        const folder = touch.locator('[data-floating] .r-file-path [aria-current=page]');
        await expect(folder).toHaveText('Field notes');
        await expect.poll(() => folder.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
        assert.ok((await edit.boundingBox()).width >= 40);
        await edit.tap();
        await expect(path).toBeFocused();
        await expect(path).toHaveValue('/Users/jongchan/Projects/Field notes');
        await path.press('Escape');
        await touch.goto(url + 'rieul.html#/studio');
        await touch.getByRole('button', { name: 'Split below' }).first().tap();
        await expect(touch.getByRole('tablist')).toHaveCount(4);
        await expect(touch.locator('[data-pane][data-focused]')).toBeInViewport({ ratio: 0.98 });
        if (engine === chromium) {
          await touch.goto(url + 'rieul.html#/files');
          const strip = touch.getByRole('tablist');
          const item = touch.getByRole('tab', { name: 'Field notes' });
          await expect(item).toBeInViewport({ ratio: 0.95 });
          const a = await item.boundingBox(),
            b = await touch.getByRole('tabpanel').boundingBox();
          const send = await touchInput(touch);
          const x = a.x + a.width / 2,
            y = a.y + a.height / 2;
          await send('touchStart', x, y);
          await send('touchMove', x, y + 35);
          await send('touchMove', x, b.y + b.height * 0.91);
          await send('touchEnd');
          await expect(strip).toHaveCount(2);
          await expect(touch.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
        }
      } finally {
        await touch.close();
      }
    });

    await t.test(
      'the address, headers, entries and footer match a compact button in every file view',
      async () => {
        await screen('files');
        const compact = (await button('Find files').boundingBox()).height;
        assert.equal(compact, 28);
        await expect(role('toolbar', 'File navigation')).toBeVisible();
        await expect(page.locator('.r-dir-table table')).toHaveCSS('table-layout', 'fixed');
        await sameHeight(page, fileRows, compact);
        await sameHeight(page, '[data-sidebar-top], [data-sidebar-heading], [data-sidebar-item], .r-toggle', compact);
        await sameHeight(page, '[role=tablist], [role=tab]', compact);
        const first = page.locator('.r-dir-table tbody tr').first();
        const y = (await first.boundingBox()).y;
        await button('Edit path').click();
        await expect(field('Path')).toBeFocused();
        await field('Path').press('ArrowLeft');
        await expect(field('Path')).toBeFocused();
        await sameHeight(page, fileRows, compact);
        assert.equal((await first.boundingBox()).y, y);
        await field('Path').press('Escape');
        await button('Find files').click();
        await sameHeight(page, '.r-find, .r-find input', compact);
        await button('Courtyard.svg').hover();
        const rows = page.locator('.r-dir-table tbody');
        await expect(rows.locator('tr[data-selected]')).toHaveCount(1);
        const decorated = await rows.locator('tr, td, .r-filename').evaluateAll((els) =>
          els
            .filter((el) => {
              const css = getComputedStyle(el);
              return (
                el.getBoundingClientRect().height &&
                (css.boxShadow !== 'none' ||
                  [
                    'borderTopWidth',
                    'borderBottomWidth',
                    'borderLeftWidth',
                    'borderRightWidth',
                    'borderTopLeftRadius',
                    'borderTopRightRadius',
                    'borderBottomLeftRadius',
                    'borderBottomRightRadius',
                  ].some((key) => parseFloat(css[key]) !== 0))
              );
            })
            .map((el) => el.innerText),
        );
        assert.deepEqual(decorated, []);
        await screen('trash');
        await sameHeight(page, fileRows, compact);
        for (const id of ['processes', 'windows']) {
          await screen(id);
          await sameHeight(page, '.r-table tr, .r-bar, .r-status', compact);
          if (id === 'processes') {
            await button('Show tree').click();
            await sameHeight(page, '[role=treeitem]', compact);
          }
        }
        for (const id of ['image', 'pdf', 'hex', 'markdown']) {
          await screen(id);
          await sameHeight(page, '.r-bar, .r-view-status, .r-zoom, .r-hex-line', compact);
        }
        await screen('daemon');
        await sameHeight(
          page,
          '.r-overview .r-section > .r-line, .r-overview .r-row, .r-overview .r-facts > div, .r-version, .r-coverage',
          40,
        );
        await screen('apps');
        await sameHeight(page, '.r-app', 40);
      },
    );

    if (engine === chromium) {
      await t.test('touch distinguishes holding a file from tapping it or scrolling the list', async () => {
        const touch = await browser.newPage({
          viewport: { width: 390, height: 520 },
          hasTouch: true,
          reducedMotion: 'reduce',
        });
        touch.on('pageerror', (e) => errors.push([touch.url(), e.message]));
        try {
          await touch.goto(url + 'rieul.html#/files');
          const send = await touchInput(touch);
          const file = touch.getByRole('button', { name: 'Courtyard.svg', exact: true });
          const popup = touch.getByRole('menu', { name: 'Courtyard.svg', exact: true });
          const bounds = await file.boundingBox();
          const x = bounds.x + bounds.width / 2,
            y = bounds.y + bounds.height / 2;
          await send('touchStart', x, y);
          await expect(popup).toBeVisible();
          await send('touchEnd');
          await sameHeight(popup, '[role=menuitem]', 40);
          await expect(touch.getByRole('dialog')).toHaveCount(0);
          await popup.getByRole('menuitem', { name: 'Rename' }).tap();
          await expect(touch.getByRole('textbox', { name: 'File name' })).toHaveValue('Courtyard.svg');
          await touch.touchscreen.tap(5, 5);
          await expect(file).toBeFocused();
          await file.tap();
          await expect(file).toHaveAttribute('aria-pressed', 'true');
          await expect(touch.getByRole('dialog')).toHaveCount(0);
          await send('touchStart', x, y);
          await send('touchMove', x, y - 40);
          await send('touchMove', x, y - 80);
          await expect
            .poll(() => touch.locator('.r-dir-table').evaluate((el) => el.scrollTop))
            .toBeGreaterThan(0);
          await send('touchEnd');
          await expect(touch.getByRole('menu')).toHaveCount(0);
          await expect(touch.getByRole('dialog')).toHaveCount(0);
          // Reset scroll inertia and timestamp both taps independently of test runner load.
          await touch.reload();
          const row = await file.boundingBox();
          const start = Date.now() / 1000;
          for (const time of [start, start + 0.18]) {
            await send('touchStart', row.x + 20, row.y + row.height / 2, time);
            await send('touchEnd', 0, 0, time + 0.06);
          }
          const opened = touch.getByRole('tab', { name: 'Courtyard.svg' });
          await expect(opened).toHaveAttribute('aria-selected', 'true');
        } finally {
          await touch.close();
        }
      });
    }

    await t.test(
      'file context actions follow the pointer and the keyboard target without a modal',
      async () => {
        await screen('files');
        const file = button('Courtyard.svg');
        const popup = role('menu', 'Courtyard.svg');
        const cells = page.locator('tr').filter({ has: file });
        // Leave room to the right of the pointer to measure the unclamped menu position.
        const cell = await cells.locator('td[data-column=kind]').boundingBox();
        const x = Math.round(cell.x + cell.width / 2);
        const y = Math.round(cell.y + cell.height / 2);
        await page.mouse.click(x, y, { button: 'right' });
        await expect(file).toHaveAttribute('aria-pressed', 'true');
        await expect(menu('Open')).toBeFocused();
        await expect(page.locator('dialog[open]')).toHaveCount(0);
        await sameHeight(popup, '[role=menuitem]', 28);
        const near = async (left, top) => {
          await expect
            .poll(async () => {
              const rect = await popup.boundingBox();
              return Math.abs(rect.x - left) < 2 && rect.y >= top && rect.y - top < 10;
            })
            .toBe(true);
        };
        await near(x, y);
        await page.keyboard.press('Escape');
        await cells.locator('td[data-column=modified]').click({ button: 'right' });
        await expect(popup).toBeInViewport({ ratio: 1 });
        await page.keyboard.press('Escape');
        await expect(file).toBeFocused();

        await file.press('Shift+F10');
        await expect(menu('Open')).toBeFocused();
        const row = await file.boundingBox();
        await near(row.x, row.y + row.height);
        await page.keyboard.press('r');
        await expect(menu('Rename')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(popup).toBeHidden();
        await expect(field('File name')).toHaveValue('Courtyard.svg');
        await field('File name').fill('Not saved.svg');
        await page.mouse.click(5, 5);
        await expect(file).toBeFocused();
        await expect(button('Not saved.svg')).toHaveCount(0);

        await file.click({ button: 'right' });
        await expect(popup).toBeVisible();
        await button('Crossing.svg').click({ button: 'right' });
        await expect(role('menu', 'Crossing.svg')).toBeVisible();
        await expect(page.getByRole('menu')).toHaveCount(1);
        await button('Crossing.svg').click();
        await expect(page.getByRole('menu')).toHaveCount(0);
        await file.press('ContextMenu');
        await menu('Open in new tab').click();
        await expect(tab('Courtyard.svg')).toHaveAttribute('aria-selected', 'true');
        await tab('Field notes').click();
        await expect(file).toHaveAttribute('aria-pressed', 'true');
      },
    );

    await t.test('a click selects, a double click opens and only Properties shows file details', async () => {
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 820 });
        await screen('files');
        const file = button('Courtyard.svg');
        await file.click();
        await expect(file).toHaveAttribute('aria-pressed', 'true');
        await expect(tab('Field notes')).toHaveAttribute('aria-selected', 'true');
        await expect(page.locator('.r-inspector')).toHaveCount(0);
        await expect(button('Selection details')).toHaveCount(0);
        await button('File actions').click();
        await expect(menu('Properties')).toHaveCount(0);
        await page.keyboard.press('Escape');
        await file.click({ button: 'right' });
        await menu('Properties').click();
        const drawer = role('dialog', 'Properties');
        await expect(drawer).toContainText('Courtyard.svg');
        await sameHeight(drawer, '.r-facts > div', 28);
        await page.keyboard.press('Escape');
        await expect(drawer).toBeHidden();
        await file.dblclick();
        await expect(tab('Courtyard.svg')).toHaveAttribute('aria-selected', 'true');
        await button('Go back').click();
        await button('Exports').dblclick();
        await expect(tab('Exports')).toHaveAttribute('aria-selected', 'true');
      }
      await page.setViewportSize({ width: 1280, height: 820 });
    });

    await t.test('a wheel over file cells scrolls the list and dismisses the context menu', async () => {
      await page.setViewportSize({ width: 550, height: 345 });
      try {
        await screen('files');
        const list = page.locator('.r-dir-table');
        await button('Print proofs').click({ button: 'right' });
        await expect(role('menu', 'Print proofs')).toBeVisible();
        await button('Exports').hover();
        await page.mouse.wheel(0, 90);
        await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
        await expect(page.getByRole('menu')).toHaveCount(0);
        await expect(page.getByRole('dialog')).toHaveCount(0);
      } finally {
        await page.setViewportSize({ width: 1280, height: 820 });
      }
    });

    await t.test(
      'folder context actions keep their place near the viewport edge and respect Trash',
      async () => {
        await page.setViewportSize({ width: 390, height: 844 });
        try {
          await screen('files');
          const list = await page.locator('.r-dir-table').boundingBox();
          await page.mouse.click(list.x + list.width - 8, list.y + list.height - 8, { button: 'right' });
          const popup = role('menu', 'Folder actions');
          await expect(popup).toBeInViewport({ ratio: 1 });
          await expect(menu('Rename')).toHaveCount(0);
          await menu('Trash').click();
          const file = button('Prices.txt');
          await file.click({ button: 'right' });
          await expect(role('menu', 'Prices.txt')).toBeVisible();
          await expect(page.locator('dialog[open]')).toHaveCount(0);
          await expect(menu('Rename')).toHaveCount(0);
          await menu('Properties').click();
          const drawer = role('dialog', 'Properties');
          await expect(drawer).toContainText('Prices.txt');
          await expect(page.getByRole('menu')).toHaveCount(0);
          await page.mouse.click(5, 5);
          await expect(drawer).toBeHidden();
          await expect(file).toBeFocused();
        } finally {
          await page.setViewportSize({ width: 1280, height: 820 });
        }
      },
    );

    await t.test('the glass has a rounded opening over one fixed wallpaper', async () => {
      await screen('workbench');
      const glass = page.locator('.r-glass');
      const scene = page.locator('.r-wallpaper');
      const canvas = scene.locator('canvas');
      // A WebGL-disabled browser uses the CSS wallpaper under the same glass.
      if (await canvas.evaluate((node) => !!node.getContext('webgl'))) {
        await expect(canvas).toHaveAttribute('data-rendered', 'true');
      }
      await expect(scene).toHaveCSS('pointer-events', 'none');
      await expect(glass).toHaveCSS('pointer-events', 'none');
      await expect(glass).toHaveCSS('backdrop-filter', /blur\(8px\)/);
      await expect(glass).toHaveCSS('clip-path', /shape\(evenodd/);
      await expect(dock.locator('[data-pane]')).toHaveCount(0);
      const viewport = await scene.boundingBox();
      const stage = page.locator('.r-stage');
      await expect(stage).toHaveCSS('border-radius', '14px');
      const frame = await stage.boundingBox();
      assert.equal(frame.y, 6);
      assert.equal(Math.round(viewport.width - frame.x - frame.width), 6);
      assert.equal(viewport.height - frame.y - frame.height, 6);
      // A transparent stage alone still exposes the sidebar material. Compare
      // composited pixels with the same scene rendered without the glass.
      const bare = async (dx, dy) => {
        const bounds = await stage.boundingBox();
        const clip = { x: Math.floor(bounds.x) + dx, y: bounds.y + dy, width: 2, height: 2 };
        const normal = await page.screenshot({ clip });
        const wallpaper = await page.screenshot({ clip, style: '.r-glass { visibility: hidden }' });
        return normal.equals(wallpaper);
      };
      assert.equal(await bare(-5, 16), false, 'sidebar');
      assert.equal(await bare(2, 2), false, 'rounded corner');
      assert.equal(await bare(25, -4), false, 'frame');
      assert.equal(await bare(25, 25), true, 'inside the opening');
      await button('Collapse sidebar').click();
      assert.equal(await bare(-5, 16), false, 'collapsed sidebar');
      assert.equal(await bare(25, 25), true, 'expanded opening');
      assert.deepEqual(await scene.boundingBox(), viewport);
      await screen('detached');
      await expect(role('group', 'Move floating pane 1')).toBeVisible();
      assert.equal(await bare(25, 25), true, 'behind the floating group');
      await button('Pane 1 actions').click();
      await menu('Dock pane').click();
      await expect(glass).toHaveCSS('clip-path', 'none');
      await expect(tab('Field notes')).toBeFocused();
    });

    await t.test('the wallpaper shows through empty and floating-only workspaces', async () => {
      const stage = page.locator('.r-stage');
      const windows = dock.locator('[data-pane][data-floating]');
      const wallpaper = async () => {
        await expect(dock.locator('[data-pane]:not([data-floating])')).toHaveCount(0);
        await expect(page.locator('.r-glass')).toHaveCSS('clip-path', /shape\(evenodd/);
        await expect(stage).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(stage).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
        await expect(stage).toHaveCSS('box-shadow', 'none');
        await expect(stage).toHaveCSS('backdrop-filter', 'none');
      };
      await screen('files');
      await expect(stage).toHaveCSS('backdrop-filter', /blur/);
      const bounds = await dock.boundingBox();
      await button('Pane 1 actions').click();
      await menu('Float pane').click();
      await wallpaper();
      await expect(dock.getByRole('tablist')).toHaveCount(1);
      await expect(windows).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(windows).toHaveCSS('backdrop-filter', 'none');
      await expect(role('group', 'Move floating pane 1')).toHaveCSS('backdrop-filter', /blur/);
      assert.deepEqual(await dock.boundingBox(), bounds);
      await button('Pane 1 actions').click();
      await menu('Dock tab').click();
      await expect(stage).toHaveCSS('backdrop-filter', /blur/);
      const position = await windows.boundingBox();
      await tab('Field notes').press('Delete');
      await wallpaper();
      assert.deepEqual(await windows.boundingBox(), position);
      await expect(windows.getByRole('tab', { selected: true })).toBeFocused();
      await button('Pane 1 actions').click();
      await menu('Close pane').click();
      await button('Detach').click();
      await wallpaper();
      await expect(dock.getByRole('tablist')).toHaveCount(0);
      await expect(dock.getByRole('button')).toHaveCount(0);
      await expect(button('Studio Mac')).toBeFocused();
      await button('Files').click();
      await expect(stage).toHaveCSS('backdrop-filter', /blur/);
      await expect(tab('Field notes')).toBeVisible();
      assert.deepEqual(await dock.boundingBox(), bounds);
    });

    await t.test('register, pair, rename and remove a machine', async () => {
      await screen('empty');
      await expect(dock.locator('[data-pane]')).toHaveCount(0);
      await button('Add machine').click();
      await field('Name').fill('Workshop');
      await field('URL').fill('https://workshop.example.invalid:9012');
      await button('Continue').click();
      await button('View daemon').click();
      await button('74').click();
      await expect(page.getByRole('alert')).toHaveText(/do not match/);
      await button('52').click();
      await field('Digit 1 of 6').fill('406219');
      await role('dialog', 'Pair machine').getByRole('button', { name: 'Pair', exact: true }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await button('Workshop actions').click();
      await menu('Machine settings').click();
      await field('Name').fill('Workstation');
      await button('Save').click();
      await expect(button('Workstation')).toBeVisible();
      await button('Workstation actions').click();
      await menu('Remove machine').click();
      await button('Remove machine').click();
      await expect(status('No machines')).toBeVisible();
      await expect(button('Add machine')).toBeFocused();
      await screen('expired');
      await button('Restart pairing').click();
      await expect(status('83')).toBeVisible();
      await button('Skip').click();
      await button('Pair').click();
      await expect(role('dialog', 'Pair machine')).toBeVisible();
      await expect(status('52')).toBeVisible();
      await screen('offline');
      await button('Reconnect').click();
      await expect(status('Daemon information')).toBeVisible();
    });

    await t.test('filter, rename, inspect and edit files without losing drafts on tab changes', async () => {
      await screen('files');
      await expect(button('Crossing.svg')).toHaveAttribute('aria-pressed', 'true');
      const firstFile = page.locator('.r-filename').first();
      await button('Modified').click();
      await expect(firstFile).toHaveText('Swatches.bin');
      await button('Modified').click();
      await expect(firstFile).toHaveText('Crossing.svg');
      await button('Name').click();
      await expect(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
        'aria-sort',
        'ascending',
      );
      await button('Find files').click();
      await page.getByRole('searchbox').fill('not-a-file');
      await expect(status('No matching files')).toBeVisible();
      await expect(button('Rename')).toHaveCount(0);
      await page.getByRole('searchbox').fill('Courtyard');
      await expect(page.locator('.r-dir-table tbody tr')).toHaveCount(1);
      await button('Courtyard.svg').click({ button: 'right' });
      await menu('Rename').click();
      await field('File name').fill('Crossing.svg');
      await expect(page.locator('dialog[open] button').filter({ hasText: 'Rename' })).toBeDisabled();
      await field('File name').fill('Square.svg');
      await field('File name').press('Enter');
      await button('Find files').click();
      await button('Studio Mac shells').click();
      await menu('New bash').click();
      const transcript = role('log', 'Terminal output');
      await expect(transcript).toContainText('Square.svg');
      await expect(transcript).not.toContainText('Courtyard.svg');
      await tab('Field notes').click();
      await button('Edit path').click();
      await field('Path').fill('Square.svg');
      await field('Path').press('Enter');
      await button('Zoom in').click();
      await expect(status('125%')).toBeVisible();
      await button('Go back').click();
      await button('Exhibition.md').press('Enter');
      await expect(status('Coast to coast')).toBeVisible();
      await expect(page.getByText('Prepared by 최종찬')).toBeVisible();
      await assertExampleFonts(page);
      await button('Edit').click();
      await field('File contents').fill('# Updated print list');
      await expect(tab('Exhibition.md · Unsaved')).toBeVisible();
      await tab('Daemon').click();
      await tab('Exhibition.md · Unsaved').click();
      await expect(field('File contents')).toHaveValue('# Updated print list');
      await button('Edit path').click();
      await field('Path').fill('/Users');
      await field('Path').press('Enter');
      await expect(role('alertdialog', 'Discard changes?')).toBeVisible();
      await page.mouse.click(5, 5);
      await expect(role('alertdialog', 'Discard changes?')).toBeHidden();
      await expect(field('File contents')).toHaveValue('# Updated print list');
      await button('Parent folder').click();
      await expect(role('alertdialog', 'Discard changes?')).toBeVisible();
      await button('Cancel').click();
      await button('Save').click();
      await button('Go back').click();
      await button('Exhibition.md').press('Enter');
      await expect(status('Updated print list')).toBeVisible();
      await screen('pdf');
      await button('Next page').click();
      await expect(status('Paper & ink')).toBeVisible();
      await screen('large');
      await button('Open sample').click();
      await expect(role('region', 'Hexadecimal data')).toBeVisible();
    });

    await t.test(
      'blank address bar space edits the current path without replacing folder buttons',
      async () => {
        await screen('files');
        const trail = role('navigation', 'File path');
        const input = field('Path');
        const folder = '/Users/jongchan/Projects/Field notes';
        const current = trail.locator('[aria-current="page"]');
        const end = await current.boundingBox();
        const find = await button('Find files').boundingBox();
        assert.ok(end.x + end.width < find.x);
        await page.mouse.click((end.x + end.width + find.x) / 2, end.y + end.height / 2);
        await expect(input).toBeFocused();
        await expect(input).toHaveValue(folder);
        assert.deepEqual(await input.evaluate((el) => [el.selectionStart, el.selectionEnd]), [
          0,
          folder.length,
        ]);
        await input.fill('/Applications');
        await input.press('Escape');
        await expect(current).toHaveText('Field notes');
        await expect(button('Edit path')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(input).toHaveValue(folder);
        await input.fill('/Users');
        await button('Find files').click();
        await expect(input).toHaveCount(0);
        await expect(current).toHaveText('Field notes');
        await expect(page.getByRole('searchbox')).toBeFocused();
        await button('Find files').click();

        await trail.getByRole('button', { name: 'Projects' }).click();
        await expect(current).toHaveText('Projects');
        await button('Edit path').click();
        await expect(input).toHaveValue('/Users/jongchan/Projects');
        await input.fill('/No such folder');
        await input.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
        await expect(input).not.toHaveAttribute('aria-invalid', 'true');
        await input.press('Enter');
        await expect(input).toBeFocused();
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toHaveValue('/No such folder');
        await input.fill(folder + '/Print proofs/');
        await expect(input).not.toHaveAttribute('aria-invalid', 'true');
        await input.press('Enter');
        await expect(current).toHaveText('Print proofs');
        await button('Go back').click();
        await expect(current).toHaveText('Projects');
        await button('Edit path').click();
        await input.fill('Field notes/Production.txt');
        await input.press('Enter');
        await expect(field('File contents')).toBeVisible();
        await button('Edit path').click();
        await expect(input).toHaveValue(folder + '/Production.txt');
        await input.fill('/');
        await input.press('Enter');
        await expect(current).toHaveText('Root');
        await button('Edit path').click();
        await expect(input).toHaveValue('/');
        await input.fill('~/Projects/Field notes/../Contact sheets');
        await input.press('Enter');
        await expect(current).toHaveText('Contact sheets');
      },
    );

    await t.test('split editors share a document and only its last view can discard the draft', async () => {
      await screen('editor');
      const contents = field('File contents');
      await contents.fill('Proof 01');
      await button('Split right').click();
      await expect(contents).toHaveCount(2);
      await expect(contents.last()).toHaveValue('Proof 01');
      await contents.last().fill('Proof 02');
      await expect(contents.first()).toHaveValue('Proof 02');
      await button('Save').last().click();
      await expect(tab('Production.txt')).toHaveCount(2);
      await contents.first().fill('Proof 03');
      const dirty = tab('Production.txt · Unsaved');
      await expect(dirty).toHaveCount(2);
      await dirty.first().press('Delete');
      await expect(dirty).toHaveCount(1);
      await expect(contents).toHaveValue('Proof 03');
      await dirty.press('Delete');
      await expect(role('dialog', 'Discard changes?')).toBeVisible();
      await button('Discard changes').click();
      await expect(dirty).toHaveCount(0);
      await button('Files').click();
      await button('Production.txt').press('Enter');
      await expect(contents).toHaveValue('Proof 02');
    });

    await t.test('session history, detach and end use different transitions', async () => {
      await screen('terminal');
      const input = field('Terminal input');
      await input.fill('whoami');
      await input.press('Enter');
      await expect(role('log', 'Terminal output')).toContainText('jongchan');
      await input.press('ArrowUp');
      await expect(input).toHaveValue('whoami');
      await tab('zsh').press('Delete');
      await button('Detach').click();
      await expect(tab('zsh')).toHaveCount(0);
      await button('Studio Mac shells').click();
      await menu('Resume zsh · s1').click();
      await expect(role('log', 'Terminal output')).toContainText('❯ whoami');
      await tab('zsh').press('Delete');
      await button('End session').click();
      await button('Studio Mac shells').click();
      await expect(menu('Resume zsh · s1')).toHaveCount(0);
      await expect(menu('Resume zsh · s2')).toBeVisible();
    });

    await t.test('edits and live sessions stay mounted when panes merge', async () => {
      await screen('studio');
      const area = field('File contents');
      await area.fill('Revised proofs');
      await button('Pane 2 actions').click();
      await menu('Move tab to pane 1 · Crossing.svg').click();
      await expect(dock.getByRole('tablist')).toHaveCount(2);
      await expect(area).toHaveValue('Revised proofs');
      await tab('Production.txt · Unsaved').press('Delete');
      await button('Discard changes').click();
      await expect(tab('Crossing.svg')).toHaveAttribute('aria-selected', 'true');
      await expect(field('Terminal input')).toBeVisible();
      await button('Split right').first().click();
      await expect(dock.getByRole('tablist')).toHaveCount(3);
    });

    await t.test('daemon breadcrumbs follow pane width and preserve the back action', async () => {
      await screen('updates');
      const panel = page.locator('.r-panel:visible').first();
      const bar = panel.getByRole('toolbar', { name: 'Software update' });
      const path = bar.getByRole('navigation', { name: 'Software update location' });
      const parent = path.getByText('Daemon', { exact: true });
      const current = path.getByRole('heading', { name: 'Software update' });
      const back = path.getByRole('button', { name: 'Back to Daemon' });
      for (const width of [421, 420, 220, 650]) {
        await panel.evaluate((el, px) => { el.style.width = px + 'px'; }, width);
        await expect(parent).toBeVisible({ visible: width > 420 });
        await expect(current).toHaveAttribute('aria-current', 'page');
        await expect(current).toHaveAttribute('title', 'Software update');
        await expect(current).toHaveCSS('text-overflow', 'ellipsis');
        await expect(back).toBeVisible();
        await expect(bar.getByText('Connected')).toBeVisible();
        await expect.poll(() => bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
      }
      await panel.evaluate((el) => { el.style.removeProperty('width'); });
      await back.press('Enter');
      await expect(role('toolbar', 'Overview').getByRole('heading')).toHaveText('Overview');
      await screen('client');
      await button('Back to Clients').click();
      await expect(role('toolbar', 'Clients')).toBeVisible();
    });

    await t.test('daemon identity, versions, capabilities and cluster members', async () => {
      await screen('daemon');
      await button('Edit').click();
      await field('Daemon name').fill('Design Studio');
      await button('mini').click();
      await button('Save').click();
      await expect(role('heading', 'Design Studio')).toBeVisible();
      await expect(button('Studio Mac')).toBeVisible();
      await button('Update').click();
      await button('Install update').click();
      await expect(page.getByRole('progressbar', { name: 'Installing' })).toBeVisible();
      await expect(status('Up to date')).toBeVisible();
      await screen('old-version');
      await expect(status('Support unknown')).toBeVisible();
      await button('Details').click();
      await expect(status('Update management unavailable')).toBeVisible();
      await screen('rpc');
      await page.getByRole('searchbox').fill('ListApps');
      await page.locator('[data-accordion]').first().click();
      await expect(status('ListApps')).toBeVisible();
      await screen('join');
      await button('Join cluster').click();
      await expect(role('tree', 'Cluster topology')).toBeVisible();
      await button('Leave cluster').click();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Leave cluster' }).click();
      await expect(status('Set up a cluster')).toBeVisible();
      await role('radio', 'Create').click();
      await field('Cluster name').fill('Print room');
      await button('Create cluster').click();
      await expect(role('heading', 'Print room')).toBeVisible();
      await button('Add replica').click();
      await button('Transfer primary').click();
      await button('Transfer').click();
      await expect(page.getByRole('tree')).toContainText('Build PC · Primary');
      await screen('clients');
      await clickRow('Workshop PC');
      await button('Revoke access').click();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Revoke access' }).click();
      await expect(status('Paired clients')).toBeVisible();
      await expect(status('Workshop PC')).toHaveCount(0);
    });

    await t.test('custom app settings and preview complete without launching a program', async () => {
      await screen('add-app');
      await field('Name').fill('Proof reader');
      await field('App path').fill('/Applications/Proof reader');
      await field('File extensions').fill('.pdf');
      await button('Add app').click();
      await page.getByRole('searchbox').fill('reader');
      await page.getByRole('button', { name: /^Proof reader \/Applications/ }).click();
      await button('Run preview').click();
      await expect(page.getByRole('alert')).toContainText('Choose a file');
      await field('Arguments').fill('proof');
      await button('Run preview').click();
      await expect(status('Preview complete')).toBeVisible();
      await tab('Apps').click();
      await button('Proof reader actions').click();
      await menu('Remove app').click();
      await button('Remove app').click();
      await expect(status('No matching apps')).toBeVisible();
    });

    await t.test('monitor choice, release, input source and quality settings', async () => {
      await screen('displays');
      await page.getByRole('button', { name: /Portrait/ }).click();
      await button('Control screen').click();
      await expect(button('Release control')).toBeVisible();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Escape');
      await expect(button('Control screen')).toBeVisible();
      await button('Input source').click();
      await menu('두벌식').click();
      await expect(page.locator('.r-screen-top')).toContainText('두벌식');
      await button('Stream settings').click();
      const fps = role('spinbutton', 'Frames per second');
      await fps.fill('180');
      await expect(button('Apply')).toBeDisabled();
      await fps.fill('45');
      await button('Apply').click();
      await expect(page.locator('.r-quality-label')).toContainText('45 fps');
      await button('All displays').click();
      await expect(status('Choose a display')).toBeVisible();
    });

    await t.test('window links lead to a process, child tree, files and local confirmation', async () => {
      await screen('windows');
      await button('Crossing.svg').click();
      await clickRow('Print studio');
      await expect(role('tree', 'Child processes')).toBeVisible();
      await tab('Resources').click();
      await clickRow('Production.txt');
      await expect(field('File contents')).toBeVisible();
      await tab('Processes').click();
      await tab('Sockets').click();
      await expect(status('Print queue')).toBeVisible();
      await button('Stop process').click();
      await page.getByRole('alertdialog').getByRole('button', { name: 'Stop process' }).click();
      await expect(role('table', 'Processes')).toBeVisible();
      await expect(button('Print studio')).toHaveCount(0);
      await button('Show tree').click();
      await expect(role('tree', 'Process tree')).toBeVisible();
      await tab('Windows').click();
      await expect(button('Crossing.svg')).toHaveCount(0);
    });

    await t.test(
      'floating panes dock as a group and mobile inspection uses a dismissible drawer',
      async () => {
        await screen('floating');
        const adjust = async (handle, dx, dy) => {
          await expect(handle).toBeVisible();
          const initial = await handle.boundingBox();
          const x = initial.x + initial.width / 2,
            y = initial.y + initial.height / 2;
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(x + dx, y + dy, { steps: 8 });
          await page.mouse.up();
          await expect
            .poll(async () => {
              const next = await handle.boundingBox();
              return Math.max(Math.abs(next.x - initial.x - dx), Math.abs(next.y - initial.y - dy));
            })
            .toBeLessThan(2);
        };
        const titleBar = role('group', 'Move floating pane 2');
        await adjust(titleBar, -115, -30);
        if (engine === chromium) {
          const send = await touchInput(page);
          const bar = await titleBar.boundingBox();
          const x = bar.x + bar.width / 2, y = bar.y + bar.height / 2;
          await send('touchStart', x, y);
          await send('touchMove', x - 25, y + 10);
          await send('touchMove', x - 50, y + 20);
          await send('touchEnd');
          await expect.poll(async () => Math.abs((await titleBar.boundingBox()).x - bar.x + 50)).toBeLessThan(2);
        }
        const resize = button('Resize floating pane 2');
        const pane = dock.locator('[data-pane][data-floating]');
        const frame = await pane.boundingBox();
        const corner = await resize.boundingBox();
        assert.ok(corner.x < frame.x + frame.width && corner.x + corner.width > frame.x + frame.width);
        assert.ok(corner.y < frame.y + frame.height && corner.y + corner.height > frame.y + frame.height);
        await resize.hover();
        await expect(resize).toHaveCSS('cursor', 'nwse-resize');
        await expect(resize).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
        await expect(resize.locator('svg')).toHaveCount(0);
        await adjust(resize, -110, 54);
        await button('Pane 2 actions').click();
        await menu('Dock pane').click();
        await expect(tab('Last train.svg')).toHaveAttribute('aria-selected', 'true');
        await expect(role('group', 'Move floating pane 2')).toHaveCount(0);
        await page.setViewportSize({ width: 390, height: 844 });
        await screen('files');
        await button('Production.txt').click();
        await expect(button('Production.txt')).toHaveAttribute('aria-pressed', 'true');
        await expect(page.getByRole('dialog')).toHaveCount(0);
        await button('Production.txt').click({ button: 'right' });
        await menu('Properties').click();
        const drawer = role('dialog', 'Properties');
        await expect(drawer).toBeVisible();
        await page.mouse.click(8, 30);
        await expect(drawer).toHaveCount(0);
        await button('Machines').click();
        await button('Build PC').click();
        await page.getByRole('button', { name: 'Apps', exact: true }).last().click();
        await expect(tab('Apps')).toHaveAttribute('aria-selected', 'true');
        await button('Split below').click();
        await expect(dock.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
        await screen('files');
        await button('Pane 1 actions').click();
        await menu('Close pane').click();
        await button('Detach').click();
        await expect(button('Machines')).toBeFocused();
        await expect(page.locator('.r-glass')).toHaveCSS('clip-path', /shape\(evenodd/);
        await expect(dock).toBeVisible();
        await button('Machines').click();
        await expect(page.locator('.r-glass')).toHaveCSS('clip-path', 'none');
        await expect(button('Studio Mac')).toBeVisible();
        await button('Back to workspace').click();
        await expect(dock).toBeVisible();
        await button('Machines').click();
        await button('Files').click();
        await expect(tab('Field notes')).toBeVisible();
        await page.setViewportSize({ width: 1280, height: 820 });
      },
    );
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
