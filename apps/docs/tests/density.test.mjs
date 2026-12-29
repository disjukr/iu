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
    const open = async (slug, compact) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
      await page.locator('main #' + slug + ' .example').waitFor();
      await page.evaluate(() => document.fonts.ready);
      if (compact !== undefined && (await toggle.getAttribute('aria-pressed')) !== String(compact))
        await toggle.click();
    };
    const height = (element) => element.evaluate((el) => el.getBoundingClientRect().height);
    const normalHeight = 40,
      compactHeight = 28;

    await t.test('the same density gives controls, bars and rows the same border-box height', async () => {
      const examples = [
        ['button', 'input, button'],
        ['input', 'input, button'],
        ['text-field', 'input'],
        ['search-field', 'input'],
        ['number-field', 'input'],
        ['pin-input', 'input'],
        ['checkbox', 'label'],
        ['switch', '.settings > label:not(:has(.hint))'],
        ['time-field', 'div:has(> input[type=time])'],
        ['date-field', 'div:has(> input[type=date])'],
        ['tag', 'button'],
        ['avatar-group', '[role=group], button'],
        ['radio-group', 'label'],
        ['select', '[role=combobox]'],
        ['tree-select', 'button[aria-haspopup]'],
        ['tabs', '[role=tablist], [role=tab]'],
        ['toolbar', '[role=toolbar], [role=toolbar] button'],
        ['rich-text-editor', '[role=toolbar], [role=toolbar] button'],
        ['menubar', '[role=menubar], [role=menuitem]'],
        ['sidebar', 'nav a, button'],
        ['tree-view', '[role=treeitem]'],
        ['accordion', 'button[aria-expanded]'],
        ['segmented-control', '[role=radiogroup], [role=radio]'],
        ['toggle-group', '[role=group], button'],
        ['table', 'tr'],
        ['data-list', 'dl > div'],
        ['data-table', 'tr, th button, input[type=search]'],
        ['data-grid', '[role=row]'],
        ['dock-layout', '[data-pane] > :first-child, [role=tablist], [role=tab]'],
        ['calendar', 'button, [role=row], [role=gridcell]'],
        ['code-block', 'span[title="SaveButton.tsx"]'],
        ['virtualizer', 'button, [role=listitem][aria-posinset="2"]'],
        ['pagination', 'nav, button'],
      ];
      for (const compact of [false, true]) {
        await open('button', compact);
        const reference = await height(sample.getByRole('textbox'));
        assert.equal(reference, compact ? compactHeight : normalHeight);
        for (const [slug, selector] of examples) {
          await open(slug, compact);
          const sizes = () =>
            sample
              .locator(selector)
              .evaluateAll((els) =>
                Array.from(new Set(els.map((el) => el.getBoundingClientRect().height).filter(Boolean))),
              );
          await expect.poll(sizes, { message: slug + ' at ' + reference + 'px' }).toEqual([reference]);
        }
      }
    });

    await t.test('local density includes the component itself and its direct children', async () => {
      for (const [slug, role] of [
        ['menubar', 'menubar'],
        ['toolbar', 'toolbar'],
        ['tree-view', 'tree'],
      ]) {
        await open(slug, false);
        const control = sample.getByRole(role);
        const row = role === 'tree' ? control.getByRole('treeitem').first() : control;
        assert.equal(await height(row), normalHeight);
        await control.evaluate((el) => (el.dataset.density = 'compact'));
        assert.equal(await height(row), compactHeight, slug);
        await control.evaluate((el) => delete el.dataset.density);
        assert.equal(await height(row), normalHeight, slug);
        await toggle.click();
        assert.equal(await height(row), compactHeight, slug);
      }
    });

    await t.test('menus, popup actions and toolbars inherit the chosen spacing', async () => {
      await open('menubar', false);
      const bar = sample.getByRole('menubar');
      const file = bar.getByRole('menuitem', { name: 'File' });
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      assert.equal(await height(bar), normalHeight);
      await toggle.click();
      assert.equal(await height(bar), compactHeight);
      await file.press('ArrowDown');
      const create = sample.getByRole('menuitem', { name: 'New' });
      await expect(create).toBeFocused();
      assert.equal(await height(create), compactHeight);
      await create.press('Escape');
      await expect(file).toBeFocused();
      await open('toolbar');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      const toolbar = sample.getByRole('toolbar');
      assert.equal(await height(toolbar), compactHeight);
      await toolbar.evaluate((el) => el.setAttribute('data-density', 'normal'));
      assert.equal(await height(toolbar), normalHeight);
      await toolbar.evaluate((el) => el.removeAttribute('data-density'));
      assert.equal(await height(toolbar), compactHeight);
    });

    await t.test('changing density preserves expanded branches and keyboard selection', async () => {
      await open('tree-view', true);
      const report = sample.getByRole('treeitem', { name: 'Reports' });
      await report.press('ArrowRight');
      await report.press('Enter');
      await expect(report).toHaveAttribute('aria-expanded', 'true');
      await expect(report).toHaveAttribute('aria-selected', 'true');
      assert.equal(await height(report), compactHeight);
      assert.equal(await height(report.locator('[data-expand]')), compactHeight);
      await toggle.click();
      assert.equal(await height(report), normalHeight);
      await expect(report).toHaveAttribute('aria-expanded', 'true');
      await expect(report).toHaveAttribute('aria-selected', 'true');
      await expect(sample.getByRole('treeitem', { name: '2026' })).toBeVisible();
    });

    await t.test(
      'a compact form preserves the typed value and keeps joined actions within the field',
      async () => {
        await open('button', false);
        const name = sample.getByRole('textbox');
        const save = sample.getByRole('button', { name: 'Save changes' });
        await name.fill('최종찬 · 편집자');
        assert.equal(await height(name), normalHeight);
        await toggle.click();
        assert.equal(await height(name), compactHeight);
        assert.equal(await height(save), compactHeight);
        await expect(name).toHaveValue('최종찬 · 편집자');
        await open('number-field', true);
        const count = sample.getByRole('spinbutton');
        assert.equal(await height(count), compactHeight);
        const plus = sample.getByRole('button').last();
        // Read the CSS rectangles directly. Firefox rounds Playwright's screen coordinates separately.
        const rect = (element) => element.evaluate((el) => el.getBoundingClientRect().toJSON());
        const box = await rect(count);
        const hit = await rect(plus);
        assert.ok(hit.width >= 24 && hit.height >= 24);
        assert.equal(hit.y + hit.height / 2, box.y + box.height / 2);
        const before = Number(await count.inputValue());
        await plus.click();
        await expect(count).toHaveValue(String(before + 1));
        await toggle.click();
      },
    );

    await t.test('auto-resizing textareas update before the next keystroke', async () => {
      await open('mentions', false);
      const field = sample.getByRole('textbox');
      await field.fill('검토 부탁드려요.');
      const normal = await height(field);
      await toggle.click();
      await expect.poll(() => height(field)).toBeLessThan(normal);
      const compact = await height(field);
      await field.fill('검토 부탁드려요.\n@서');
      await expect(sample.getByRole('listbox')).toBeVisible();
      assert.equal(await height(field), compact);
      await field.press('Escape');
      await toggle.click();
      await expect.poll(() => height(field)).toBe(normal);
      await expect(field).toHaveValue('검토 부탁드려요.\n@서');
    });

    await t.test(
      'touch screens give buttons, tree items and virtual rows the same larger targets',
      async (subtest) => {
        const touch = await browser.newPage({
          viewport: { width: 390, height: 840 },
          reducedMotion: 'reduce',
          hasTouch: true,
        });
        subtest.after(() => touch.close());
        touch.on('pageerror', (e) => errors.push(e.message));
        const go = async (slug) => {
          await touch.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
          await touch.locator('main #' + slug + ' .example').waitFor();
        };
        const spacing = touch.getByRole('button', { name: 'Compact spacing' });
        await go('button');
        const save = touch.getByRole('button', { name: 'Save changes', exact: true });
        const compact = await height(save);
        assert.equal(compact, 40);
        await spacing.tap();
        const normal = await height(save);
        assert.equal(normal, 44);
        await spacing.tap();
        await go('data-grid');
        const row = touch.getByRole('grid').getByRole('row').first();
        await expect.poll(() => height(row)).toBe(compact);
        await spacing.tap();
        await expect.poll(() => height(row)).toBe(normal);
        await go('tree-view');
        await spacing.tap();
        const report = touch.getByRole('treeitem', { name: 'Reports' });
        const expander = report.locator('[data-expand]');
        assert.equal(await height(report), compact);
        assert.equal(await height(expander), compact);
        await expander.tap();
        await expect(report).toHaveAttribute('aria-expanded', 'true');
        await expect(touch.getByRole('treeitem', { name: '2026' })).toBeVisible();
      },
    );

    await t.test('mixed virtual rows follow controls through density and font changes', async () => {
      await open('virtualizer', false);
      const earlier = sample.getByRole('button', { name: 'Load earlier' });
      const log = sample.getByRole('list', { name: 'Activity' });
      const item = (n) => log.getByRole('listitem').filter({ hasText: '#' + n });
      await expect.poll(() => height(item(101))).toBe(2 * normalHeight);
      await log.evaluate((el, h) => (el.scrollTop = 81 * h), normalHeight);
      const offset = () => log.evaluate((el) => el.scrollTop);
      await expect(item(165)).toBeInViewport();
      await toggle.click();
      await expect.poll(offset).toBe(81 * compactHeight);
      await expect(item(165)).toBeInViewport();
      await sample.evaluate((el) => (el.style.fontSize = '20px'));
      const larger = await height(earlier);
      assert.ok(larger > compactHeight);
      await expect.poll(() => height(item(166))).toBe(larger);
      assert.equal(await height(item(165)), larger * 2);
      await expect.poll(offset).toBe(81 * larger);
      await sample.evaluate((el) => el.style.removeProperty('font-size'));
      await expect.poll(offset).toBe(81 * compactHeight);
    });

    await t.test('grid density keeps the visible record and the bottom edge in place', async () => {
      await open('data-grid', false);
      const grid = sample.getByRole('grid');
      const header = grid.getByRole('row').first();
      const position = () =>
        grid.evaluate((el) => [el.scrollTop, el.scrollHeight - el.clientHeight - el.scrollTop]);
      await grid.evaluate((el, size) => (el.scrollTop = 350 * size + size / 4), normalHeight);
      await expect(grid.locator('[data-cell="350-0"]')).toBeInViewport();
      await toggle.click();
      await expect.poll(() => height(header)).toBe(compactHeight);
      await expect.poll(async () => (await position())[0]).toBe(350 * compactHeight + compactHeight / 4);
      await grid.evaluate((el) => (el.scrollTop = el.scrollHeight));
      const last = grid.locator('[data-cell="999-0"]');
      await expect(last).toBeInViewport();
      await toggle.click();
      await expect.poll(() => height(header)).toBe(normalHeight);
      await expect.poll(async () => (await position())[1]).toBe(0);
      await expect(last).toBeInViewport();
    });

    await t.test('a mounted portal follows its source without changing the surrounding page', async () => {
      await open('portal', false);
      await sample.getByRole('button', { name: 'Toggle portal' }).click();
      const dismiss = page.getByRole('button', { name: 'Dismiss', exact: true });
      const original = await height(toggle);
      assert.equal(await height(dismiss), 40);
      await toggle.click();
      await expect.poll(() => height(dismiss)).toBe(compactHeight);
      assert.equal(await height(toggle), original);
      await toggle.click();
      await expect.poll(() => height(dismiss)).toBe(40);
      await dismiss.click();
    });

    await t.test('named buttons leave room for text beside an icon', async () => {
      for (const compact of [true, false]) {
        for (const [slug, name] of [['menu-button', 'Actions'], ['code-block', 'Copy command']]) {
          await open(slug, compact);
          const button = page.getByRole('button', { name, exact: true });
          const [width, height, lines] = await button.evaluate((el) => {
            const label = document.createRange();
            label.selectNodeContents(el.querySelector('span') ?? el);
            return [el.offsetWidth, el.offsetHeight, new Set([...label.getClientRects()].map((r) => r.y)).size];
          });
          assert.ok(width > height, name);
          assert.equal(lines, 1, name);
        }
        await open('copy-button', compact);
        const copy = sample.getByRole('button', { name: 'Copy current text' });
        const box = await copy.boundingBox();
        assert.equal(box.width, box.height);
      }
    });

    await t.test('touch previews keep avatars clear of text and narrow panes usable', async () => {
      const phone = await browser.newPage({
        viewport: { width: 320, height: 820 }, hasTouch: true, reducedMotion: 'reduce',
      });
      const visit = async (slug) => {
        await phone.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
        await phone.locator('main #' + slug + ' .example').waitFor();
        await phone.evaluate(() => document.fonts.ready);
      };
      const demo = phone.locator('.example');
      try {
        for (const slug of ['chat-layout', 'chat-message']) {
          await visit(slug);
          const article = demo.getByRole('article').first();
          for (let i = 0; i < 2; i++) {
            const gap = await article.evaluate((el) => {
              const avatar = el.firstElementChild.firstElementChild.getBoundingClientRect();
              return el.lastElementChild.getBoundingClientRect().left - avatar.right;
            });
            assert.ok(gap > 0, slug);
            await phone.getByRole('button', { name: 'Compact spacing' }).click();
          }
        }
        await visit('breadcrumbs');
        await demo.getByRole('button', { name: 'Show parent pages' }).click();
        await expect(demo.getByRole('link', { name: 'Input' })).toBeVisible();
        await phone.keyboard.press('Escape');
        await visit('dock-layout');
        await expect(demo.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
        await expect(demo.getByRole('tab', { name: 'Cover' })).toBeInViewport();
        await visit('app-shell');
        await demo.getByRole('link', { name: 'Settings' }).tap();
        const back = demo.getByRole('button', { name: 'Back to workspace menu' });
        await expect(back).toBeInViewport({ ratio: 0.95 });
        await back.tap();
        await expect(demo.getByRole('link', { name: 'Settings' })).toBeFocused();
      } finally {
        await phone.close();
      }
    });

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
