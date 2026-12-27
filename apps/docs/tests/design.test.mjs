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
    const compact = process.env.IU_DENSITY !== 'normal';
    const rowHeight = compact ? 28 : 40;
    const sample = page.locator('.example');
    const open = async (name) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + name);
      await page.locator('main #' + name + ' .example').waitFor();
      if (!compact) await page.locator('.preview .demo').evaluate((el) => (el.dataset.density = 'normal'));
      await page.evaluate(() => document.fonts.ready);
    };

    await t.test('filled controls and glass keep their outer shadows without a white top edge', async () => {
      const outerShadow = async (element) => {
        await expect(element).toBeVisible();
        await expect(element).not.toHaveCSS('box-shadow', 'none');
        await expect(element).not.toHaveCSS('box-shadow', /inset/);
      };
      for (const slug of ['checkbox', 'radio', 'button', 'tooltip', 'dialog']) {
        await open(slug);
        for (const theme of ['light', 'dark']) {
          await page.locator('main .demo').evaluateAll((panels, name) => {
            for (const panel of panels) panel.dataset.theme = name;
          }, theme);
          await outerShadow(page.locator('.preview .demo'));
          if (slug === 'button') {
            for (const name of ['Save changes', 'Secondary', 'Danger', 'Custom color'])
              await outerShadow(page.getByRole('button', { name, exact: true }));
          } else if (slug === 'tooltip') {
            await sample.getByRole('button', { name: 'Save', exact: true }).focus();
            await outerShadow(page.getByRole('tooltip'));
            await page.keyboard.press('Escape');
            await page.locator('.preview-controls button').first().focus();
          } else if (slug === 'dialog') {
            await sample.getByRole('button', { name: 'Edit members' }).click();
            await outerShadow(page.getByRole('dialog'));
            await page.keyboard.press('Escape');
          } else {
            await outerShadow(sample.locator('input:checked').first());
            await outerShadow(sample.locator('input:not(:checked)').last());
          }
        }
      }
    });

    await t.test('radio dots and labels stay centered across padding sizes', async () => {
      await page.setViewportSize({ width: 1440, height: 900 });
      try {
        await open('radio');
        const radios = page.locator('#radio .component-grid input');
        await expect(radios).toHaveCount(3);
        for (const radio of await radios.all()) {
          await radio.check();
          const offset = await radio.evaluate((input) => {
            const center = (el) => {
              const rect = el.getBoundingClientRect();
              return rect.top + rect.height / 2;
            };
            const dot = getComputedStyle(input, '::before');
            return [
              center(input) - center(input.nextElementSibling),
              center(input) - center(input.closest('.component-grid')),
              parseFloat(dot.left), parseFloat(dot.right), parseFloat(dot.top), parseFloat(dot.bottom),
            ];
          });
          assert.ok(offset.every((px) => Math.abs(px) < 0.1), String(offset));
        }
      } finally {
        await page.setViewportSize({ width: 390, height: 840 });
      }
    });

    await t.test('a wrapped label and its mark form one target aligned to the first line', async () => {
      await open('checkbox');
      const box = page.locator('[lang=ko] input');
      const label = box.locator('..');
      const bounds = await label.evaluate((el) => {
        const input = el.querySelector('input').getBoundingClientRect();
        const text = el.querySelector('span').getBoundingClientRect();
        return [input.width, input.height, text.left - input.right, input.top - text.top, text.height];
      });
      const line = await label.evaluate(el => parseFloat(getComputedStyle(el).lineHeight));
      assert.deepEqual(bounds.slice(0, 3), [15.75, 15.75, 5.25]);
      assert.ok(Math.abs(bounds[3] + bounds[1] / 2 - line / 2) < 0.1);
      assert.ok(bounds[4] >= 2 * line - 0.1);
      await label.click({ position: { x: 48, y: line * 1.5 } });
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
      await expect(radio).toHaveCSS('width', compact ? '15.75px' : '17.5px');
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
      assert.equal(original.height, rowHeight);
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
      const y = (btn) => btn.evaluate((el) => el.offsetTop);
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

    await t.test('units are outside the value and actions preserve field state', async () => {
      await open('input-group');
      const budget = sample.getByRole('textbox', { name: 'Budget' });
      await expect(budget).toHaveValue('2,400.00');
      await budget.focus();
      await expect(budget).toHaveCSS('outline-style', 'none');
      const bounds = await budget.boundingBox();
      assert.ok((await sample.getByText('USD').boundingBox()).x < bounds.x);
      assert.ok((await sample.getByText('per month').boundingBox()).x >= bounds.x + bounds.width - 1);

      await open('password-field');
      const secret = sample.getByLabel('Password', { exact: true });
      await secret.fill('sample only');
      await secret.evaluate((el) => el.setSelectionRange(2, 5));
      await sample.getByRole('button', { name: 'Show password' }).click();
      await expect(secret).toHaveAttribute('type', 'text');
      assert.deepEqual(await secret.evaluate((el) => [el.selectionStart, el.selectionEnd]), [2, 5]);
      await sample.getByRole('button', { name: 'Hide password' }).click();
      await expect(secret).toHaveAttribute('type', 'password');

      await open('number-field');
      const count = sample.getByRole('spinbutton');
      await sample.getByRole('button', { name: 'Decrease' }).click();
      await expect(count).toHaveValue('1');
      await expect(sample.getByRole('button', { name: 'Decrease' })).toBeDisabled();
      await count.fill('6');
      await expect(sample.getByRole('button', { name: 'Increase' })).toBeDisabled();

      await open('search-field');
      const search = sample.getByRole('searchbox');
      const original = await search.boundingBox();
      await search.fill('City');
      await search.press('Enter');
      await expect(sample.getByText('City guide')).toBeVisible();
      await expect(sample.getByText('Acorn')).toBeHidden();
      assert.deepEqual(await search.boundingBox(), original);
      await sample.getByRole('button', { name: 'Clear' }).click();
      await expect(search).toBeFocused();
      await expect(search).toHaveValue('');
      await expect(sample.getByText('Acorn')).toBeVisible();
    });

    await t.test('inline validation retains the draft, and edits can be cancelled', async () => {
      await open('field');
      const username = sample.getByLabel('Username');
      await expect(username).toHaveAccessibleDescription('Already taken. Try jongchan27.');
      await username.fill('jongchan27');
      await expect(username).toHaveAccessibleDescription('Your public profile name');
      await expect(username).toBeFocused();
      await open('editable');
      const name = sample.getByRole('button', { name: 'Rename New project' });
      const before = await name.boundingBox();
      await name.click();
      const draft = sample.getByRole('textbox');
      const after = await draft.boundingBox();
      assert.ok(Math.abs(before.y - after.y) < 1 && Math.abs(before.x - after.x) < 1);
      await draft.fill('   ');
      await draft.press('Enter');
      await expect(draft).toHaveAccessibleDescription('Enter a project name.');
      await expect(draft).toHaveValue('   ');
      await expect(draft).toBeFocused();
      await draft.press('Escape');
      await expect(name).toBeFocused();
    });

    await t.test('editing digits across separators and filling all six cells works', async () => {
      await open('masked-field');
      const phone = sample.getByRole('textbox');
      await phone.fill('1234567890');
      await phone.evaluate((el) => el.setSelectionRange(4, 4));
      await phone.press('Backspace');
      await expect(phone).toHaveValue('124-567-890');
      assert.equal(await phone.evaluate((el) => el.selectionStart), 2);
      await phone.press('3');
      await expect(phone).toHaveValue('123-456-7890');
      await open('pin-input');
      const code = sample.getByRole('textbox');
      await code.first().fill('012345');
      await expect(code.last()).toHaveValue('5');
      await expect(code.last()).toBeFocused();
      await expect(sample.locator('output')).toHaveText('Code entered');
      await code.nth(2).click();
      await page.keyboard.press('8');
      await expect(code.nth(3)).toBeFocused();
      await expect(sample.locator('input[type=hidden]')).toHaveValue('018345');
      assert.equal(
        await code.first().evaluate((el) => el.offsetTop),
        await code.last().evaluate((el) => el.offsetTop),
      );
    });

    await t.test('Korean mentions follow the caret without moving the surrounding form', async () => {
      await open('mentions');
      const comment = sample.getByRole('textbox');
      const list = sample.getByRole('listbox');
      const panel = page.locator('.demo');
      const initial = await panel.boundingBox();
      const sentence = '검토 부탁드려요.\n@서';
      await comment.fill(sentence);
      await expect(list).toBeVisible();
      await expect(list).toContainText('김서연');
      assert.deepEqual(await panel.boundingBox(), initial);
      await comment.press('Escape');
      await expect(list).toBeHidden();
      await expect(comment).toHaveValue(sentence);
      await expect(comment).toBeFocused();
      await comment.fill(sentence + '연');
      await comment.press('Enter');
      await expect(comment).toHaveValue('검토 부탁드려요.\n@seoyeon ');
      await expect(comment).toBeFocused();
    });

    await t.test('upload accepts valid files alongside rejections and keeps the picker usable', async () => {
      await open('file-upload');
      const picker = sample.getByLabel('Attach text files');
      const file = { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('Memo') };
      await picker.setInputFiles([file, { ...file, name: 'large.txt', buffer: Buffer.alloc(4097) }]);
      await expect(sample.getByRole('alert')).toContainText('large.txt · Maximum 4 KB');
      await expect(sample.getByText('4 B')).toBeVisible();
      await sample.getByRole('button', { name: 'Remove notes.txt' }).press('Enter');
      await expect(picker).toBeFocused();
      await picker.setInputFiles(file);
      await expect(sample.getByRole('alert')).toHaveCount(0);
      await expect(sample.getByRole('button', { name: 'Remove notes.txt' })).toHaveCount(1);
    });

    await t.test('formatting toggles around a selection and leaves the same text selected', async () => {
      await open('rich-text-editor');
      const input = sample.getByRole('textbox');
      const bold = sample.getByRole('button', { name: 'Bold' });
      await bold.click();
      await expect(input).toHaveValue('**Field notes** from the May workshop');
      await expect(input).toBeFocused();
      await expect(bold).toHaveAttribute('aria-pressed', 'true');
      await expect(sample.locator('strong')).toHaveText('Field notes');
      await bold.click();
      await expect(input).toHaveValue('Field notes from the May workshop');
      assert.deepEqual(await input.evaluate((el) => [el.selectionStart, el.selectionEnd]), [0, 11]);
    });

    await t.test('signature coordinates survive resizing and switching input methods', async () => {
      await open('signature-pad');
      const canvas = sample.locator('canvas');
      const value = sample.locator('input[name=signature]');
      const button = (name) => sample.getByRole('button', { name, exact: true });
      const bounds = await canvas.boundingBox();
      await page.mouse.move(bounds.x + bounds.width * 0.25, bounds.y + bounds.height * 0.2);
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width * 0.75, bounds.y + bounds.height * 0.6, { steps: 5 });
      await page.mouse.up();
      const saved = await value.inputValue();
      const paths = JSON.parse(saved);
      assert.equal(paths.length, 1);
      assert.ok(Math.abs(paths[0][0].x - 200) <= 4);
      assert.ok(Math.abs(paths[0].at(-1).y - 180) <= 4);
      await page.setViewportSize({ width: 680, height: 840 });
      await canvas.click();
      await button('Undo').click();
      await expect(value).toHaveValue(saved);
      await sample.getByRole('radio', { name: 'Type' }).click();
      await sample.getByRole('textbox').fill('최종찬');
      await sample.getByRole('radio', { name: 'Draw' }).click();
      await expect(value).toHaveValue(saved);
      await button('Save').click();
      await expect(sample.getByRole('link', { name: 'Download PNG' })).toHaveAttribute(
        'href',
        /^data:image\/png/,
      );
      await button('Clear').click();
      await expect(button('Undo')).toBeDisabled();
      await expect(sample.getByRole('link')).toHaveCount(0);
      await page.setViewportSize({ width: 390, height: 840 });
    });

    await t.test(
      'long choices reopen at the committed item and IME does not prematurely select',
      async () => {
        await open('select');
        const combo = sample.getByRole('combobox');
        await combo.click();
        const review = sample.getByRole('option', { name: /Accessibility/ });
        await review.click();
        await combo.click();
        await expect(combo).toHaveAttribute('aria-activedescendant', await review.getAttribute('id'));
        await combo.press('ArrowUp');
        await expect(review).toHaveAttribute('aria-selected', 'true');
        await combo.press('Escape');
        await expect(combo).toHaveText('Accessibility review for mobile checkout');
        await expect(combo).toBeFocused();

        await open('combobox');
        await combo.click();
        // Firefox's fill() commits its own composition before the next key.
        await combo.evaluate((el) => {
          el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
          el.value = '한국';
          el.dispatchEvent(new InputEvent('input', { bubbles: true, data: el.value, isComposing: true }));
        });
        await combo.press('Enter');
        await expect(sample.locator('output')).toHaveText('');
        await combo.dispatchEvent('compositionend');
        await expect(sample.getByRole('option')).toHaveCount(1);
        await combo.press('Enter');
        await expect(sample.locator('output')).toHaveText('한국어 지원');
        await combo.press('Backspace');
        await expect(sample.locator('output')).toHaveText('');
        await combo.fill('something missing');
        await expect(sample.getByText('No matches')).toBeVisible();
      },
    );

    await t.test('grid navigation follows resized columns and returns through a short last row', async () => {
      await open('grid-list');
      const grid = sample.getByRole('grid');
      const cells = sample.getByRole('gridcell');
      const cursor = async (i) =>
        expect(grid).toHaveAttribute('aria-activedescendant', await cells.nth(i).getAttribute('id'));
      await page.setViewportSize({ width: 600, height: 840 });
      await expect(grid.getByRole('row')).toHaveCount(3);
      await grid.press('Home');
      await grid.press('ArrowRight');
      await grid.press('ArrowRight');
      await grid.press('ArrowDown');
      await cursor(5);
      await grid.press('ArrowDown');
      await cursor(7);
      await grid.press('ArrowUp');
      await cursor(5);
      await grid.press('Space');
      await page.setViewportSize({ width: 320, height: 840 });
      await expect(grid.getByRole('row')).toHaveCount(4);
      await cursor(5);
      await grid.press('ArrowUp');
      await cursor(3);
      await expect(grid.getByRole('gridcell', { selected: true })).toHaveCount(3);
      await page.setViewportSize({ width: 390, height: 840 });
    });

    await t.test(
      'identical leaf names retain their paths and a filter never hides a moved item',
      async () => {
        await open('tree-select');
        const trigger = sample.getByRole('button', { name: /Sync folders/ });
        await expect(trigger).toHaveText('Work / Documents');
        await trigger.click();
        const input = sample.getByRole('searchbox');
        await input.fill('documents');
        const docs = sample.getByRole('treeitem', { name: 'Documents' });
        await expect(docs).toHaveCount(2);
        await docs.last().click();
        await page.keyboard.press('Escape');
        await expect(trigger).toHaveText('Work / Documents, Home / Documents');
        await trigger.click();
        await expect(input).toHaveValue('');
        await expect(docs).toHaveCount(2);
        await page.keyboard.press('Escape');

        await open('transfer-list');
        const filters = sample.getByRole('searchbox');
        await filters.last().fill('Research');
        await filters.first().fill('support');
        await sample.getByRole('option', { name: 'Support' }).click();
        await sample.getByRole('button', { name: 'Add' }).click();
        await expect(filters.last()).toHaveValue('');
        await expect(filters.first()).toHaveValue('support');
        const chosen = sample.getByRole('listbox', { name: 'Chosen' });
        await expect(chosen).toBeFocused();
        await expect(chosen.getByRole('option', { name: 'Support' })).toBeVisible();
      },
    );

    await t.test('navigation groups keep the current location available at small widths', async () => {
      await open('navigation-menu');
      const guides = sample.getByRole('button', { name: 'Guides' });
      await guides.press('ArrowDown');
      const first = sample.getByRole('link', { name: 'Getting started' });
      await expect(first).toBeFocused();
      await first.press('ArrowDown');
      await expect(sample.getByRole('link', { name: 'Typography' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(guides).toBeFocused();
      await open('breadcrumbs');
      const location = sample.getByRole('navigation', { name: 'Daemon location' });
      await expect(location.getByRole('heading')).toHaveText('Software update');
      await location.getByRole('button', { name: 'Back to Daemon' }).press('Space');
      await expect(location.locator('[aria-current=page]')).toHaveText('Overview');
      await sample.getByRole('button', { name: 'Updates' }).click();
      const more = sample.getByRole('button', { name: 'Show parent pages' });
      await more.click();
      await expect(sample.getByRole('link', { name: 'Components' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(sample.getByRole('link', { name: 'Masked field' })).toHaveAttribute('aria-current', 'page');
      await expect(more).toBeFocused();
      await open('bottom-navigation');
      await sample.getByRole('link', { name: '저장' }).click();
      await expect(sample.locator('[aria-current=page]')).toHaveText('저장');
      await expect(sample.getByRole('status')).toHaveText('저장한 문서');
    });

    await t.test('pagination stays still at ellipses and step changes preserve drafts', async () => {
      await open('pagination');
      const next = sample.getByRole('button', { name: 'Next' });
      const previous = sample.getByRole('button', { name: 'Previous' });
      await expect(previous).toBeDisabled();
      const before = await next.boundingBox();
      await sample.getByRole('button', { name: 'Page 5', exact: true }).click();
      assert.deepEqual(await next.boundingBox(), before);
      await sample.getByRole('button', { name: 'Page 24' }).click();
      await expect(next).toBeDisabled();
      await expect(sample.locator('output')).toHaveText('231–237 of 237 photos');
      assert.deepEqual(await next.boundingBox(), before);
      await open('stepper');
      await expect(sample.getByRole('button', { name: '4. Review' })).toBeDisabled();
      await sample.getByLabel('Street address').fill('34 Pine Street');
      await sample.getByRole('button', { name: 'Continue' }).click();
      await sample.getByRole('button', { name: 'Back' }).click();
      await expect(sample.getByLabel('Street address')).toHaveValue('34 Pine Street');
    });

    await t.test('overflow resizes around its button and outline scrolls locally', async (subtest) => {
      subtest.after(() => page.setViewportSize({ width: 390, height: 840 }));
      await page.setViewportSize({ width: 700, height: 840 });
      await open('overflow-list');
      const toggle = sample.getByRole('button');
      const visible = sample.getByRole('link');
      await expect.poll(() => visible.count()).toBeGreaterThan(3);
      assert.equal((await visible.first().boundingBox()).height, rowHeight);
      assert.equal((await toggle.boundingBox()).height, rowHeight);
      await visible.last().focus();
      await page.setViewportSize({ width: 320, height: 840 });
      await expect(toggle).toBeFocused();
      await expect.poll(() => visible.count()).toBeLessThan(3);
      const positions = await sample
        .locator('a:visible,button:visible')
        .evaluateAll((items) => items.map((el) => el.getBoundingClientRect().top));
      assert.ok(Math.max(...positions) - Math.min(...positions) < 4);
      await toggle.press('Space');
      await expect(visible).toHaveCount(12);
      await toggle.press('Enter');
      await expect.poll(() => visible.count()).toBeLessThan(3);
      await page.setViewportSize({ width: 390, height: 840 });
      await open('table-of-contents');
      const route = page.url();
      const returns = sample.getByRole('link', { name: 'Returns' });
      await returns.click();
      await expect(sample.getByRole('heading', { name: 'Returns' })).toBeFocused();
      await expect(returns).toHaveAttribute('aria-current', 'location');
      assert.ok(await sample.locator('article').evaluate((el) => el.scrollTop > 0));
      assert.equal(page.url(), route);
    });

    await t.test('lateral menu navigation, shortcuts and pointer actions return to the trigger', async () => {
      await open('menubar');
      const item = (name) => sample.getByRole('menuitem', { name, exact: true });
      await item('File').press('ArrowDown');
      await expect(item('New')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await expect(item('Bold Ctrl B')).toBeFocused();
      await page.keyboard.press('Control+b');
      await expect(item('Edit')).toBeFocused();
      await expect(sample.locator('p')).toHaveCSS('font-weight', '700');

      await open('menu-button');
      const actions = sample.getByRole('button', { name: 'Actions' });
      await actions.click();
      await expect(item('Rename F2')).toHaveAttribute('aria-keyshortcuts', 'F2');
      await page.keyboard.press('F2');
      const name = sample.getByRole('textbox', { name: 'File name' });
      await expect(name).toBeFocused();
      await name.fill('New notes');
      await name.press('Enter');
      await expect(sample.getByText('New notes')).toBeVisible();
      await open('context-menu');
      const file = sample.getByRole('group', { name: 'File' });
      await file.click({ button: 'right', position: { x: (await file.boundingBox()).width - 5, y: 8 } });
      const menu = sample.getByRole('menu');
      await expect(menu).toBeVisible();
      await expect
        .poll(async () => {
          const rect = await menu.boundingBox();
          return rect.x + rect.width;
        })
        .toBeLessThanOrEqual(390);
      await page.keyboard.press('End');
      await expect(item('Move to trash')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(file).toBeFocused();
    });

    await t.test(
      'command selection leaves the search field in place and remembers recent choices',
      async () => {
        await open('command-palette');
        const trigger = sample.getByRole('button', { name: 'Find command' });
        await trigger.click();
        const search = sample.getByRole('combobox');
        await expect(search).toBeFocused();
        await search.press('ArrowDown');
        await expect(search).toBeFocused();
        await expect(sample.getByRole('option', { selected: true })).toHaveAccessibleName('Rename F2');
        const bounds = await search.boundingBox();
        await search.fill('nothing like this');
        await expect(sample.getByRole('status')).toHaveText('No commands');
        assert.deepEqual(await search.boundingBox(), bounds);
        await search.fill('회의');
        await search.dispatchEvent('compositionstart');
        await search.press('Enter');
        await expect(search).toBeFocused();
        await search.dispatchEvent('compositionend');
        await search.press('Enter');
        await expect(trigger).toBeFocused();
        await expect(sample.getByText('회의록', { exact: true }).first()).toBeVisible();
        await trigger.click();
        await expect(sample.getByRole('option').first()).toHaveAccessibleName('회의록');
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
      },
    );

    await t.test('removing an earlier filter keeps the condition being edited', async () => {
      await open('power-search');
      const action = (name) => sample.getByRole('button', { name });
      await action('Edit Status is Open').click();
      const input = sample.getByLabel('Value');
      await expect(input).toBeFocused();
      await input.fill('Closed');
      await action('Remove Owner is 최종찬').click();
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('Closed');
      await input.press('Enter');
      await expect(action('Edit Status is Closed')).toBeVisible();
      await expect(action('Edit Status is Open')).toHaveCount(0);
      await expect(sample.locator('output')).toHaveText('1 matching ticket');
    });

    await t.test(
      'dialog actions stay in reach, saving members and dismissing filters restore focus',
      async () => {
        const button = (name) => sample.getByRole('button', { name, exact: true });
        await open('dialog');
        await button('Edit members').click();
        const search = sample.getByRole('searchbox');
        await expect(search).toBeFocused();
        await sample.getByText('Noah Chen').click();
        await page.mouse.click(5, 5);
        await expect(search).toBeHidden();
        await expect(button('Edit members')).toBeFocused();
        await expect(sample.locator('output')).toHaveText('Jun Seo');
        await button('Edit members').click();
        await search.fill('noah');
        await expect(sample.getByRole('checkbox')).toHaveCount(1);
        await sample.getByText('Noah Chen').click();
        await page.setViewportSize({ width: 330, height: 260 });
        try {
          await expect(button('Save members')).toBeInViewport({ ratio: 1 });
          await expect(button('Close')).toBeInViewport({ ratio: 1 });
          await button('Save members').click();
          await expect(sample.locator('output')).toContainText('Noah Chen');
          await expect(button('Edit members')).toBeFocused();
          await open('drawer');
          await button('Show filters').click();
          const drawer = sample.getByRole('dialog');
          await expect(drawer).toHaveAttribute('data-edge', 'bottom');
          await page.setViewportSize({ width: 910, height: 550 });
          await expect(drawer).toHaveAttribute('data-edge', 'end');
          await expect(button('Apply filters')).toBeInViewport({ ratio: 1 });
          await page.keyboard.press('Escape');
          await expect(button('Show filters')).toBeFocused();
        } finally {
          await page.setViewportSize({ width: 390, height: 840 });
        }
      },
    );
    await t.test('modal backdrops dismiss without committing an action', async () => {
      for (const [slug, name, role] of [
        ['alert-dialog', 'Archive', 'alertdialog'],
        ['command-palette', 'Find command', 'dialog'],
        ['image-viewer', 'Open gallery', 'dialog'],
      ]) {
        await open(slug);
        const trigger = sample.getByRole('button', { name, exact: true });
        await trigger.click();
        const dialog = sample.getByRole(role);
        await expect(dialog).toBeVisible();
        if (role === 'alertdialog') {
          await page.keyboard.press('Escape');
          await expect(dialog).toBeVisible();
        }
        await dialog.getByRole('heading').click();
        await page.mouse.click(4, 4, { button: 'right' });
        await expect(dialog).toBeVisible();
        await page.mouse.click(4, 4);
        await expect(dialog).toBeHidden();
        await expect(trigger).toBeFocused();
        if (role === 'alertdialog') await expect(sample.locator('output')).toHaveText('Active');
      }
    });

    await t.test('only a click that starts and ends on the drawer backdrop dismisses it', async () => {
      await open('drawer');
      const trigger = sample.getByRole('button', { name: 'Show filters' });
      const drawer = sample.getByRole('dialog');
      const unread = drawer.getByRole('checkbox', { name: 'Unread only' });
      try {
        for (const width of [390, 910]) {
          await page.setViewportSize({ width, height: 840 });
          await trigger.click();
          await expect(unread).not.toBeChecked();
          await unread.check();
          const heading = await drawer.getByRole('heading').boundingBox();
          await page.mouse.move(heading.x + 5, heading.y + 5);
          await page.mouse.down();
          await page.mouse.move(12, 12, { steps: 4 });
          await page.mouse.up();
          await expect(unread).toBeChecked();
          await page.mouse.click(12, 12);
          await expect(drawer).toBeHidden();
          await expect(trigger).toBeFocused();
          await expect(sample.locator('output')).toHaveText('All messages');
        }
      } finally {
        await page.setViewportSize({ width: 390, height: 840 });
      }
    });
    await t.test('tapping the drawer backdrop does not activate links behind it', async () => {
      const touch = await browser.newPage({
        viewport: { width: 390, height: 840 },
        hasTouch: true,
        reducedMotion: 'reduce',
      });
      try {
        await touch.goto(server.resolvedUrls.local[0] + '#/components/drawer');
        const link = await touch.getByRole('link', { name: 'iu home' }).boundingBox();
        const trigger = touch.getByRole('button', { name: 'Show filters' });
        await trigger.tap();
        const drawer = touch.getByRole('dialog');
        await expect(drawer).toBeVisible();
        await touch.touchscreen.tap(link.x + link.width / 2, link.y + link.height / 2);
        await expect(drawer).toBeHidden();
        await expect(trigger).toBeFocused();
        await expect(touch).toHaveURL(/#\/components\/drawer$/);
      } finally {
        await touch.close();
      }
    });
    await t.test('keyboard access to profiles, dynamic focus boundaries and hidden file labels', async () => {
      await open('hover-card');
      const name = sample.getByRole('button', { name: '최종찬' });
      await page.keyboard.press('Tab');
      await name.focus();
      await expect(sample.getByRole('dialog')).toBeVisible();
      await name.press('Enter');
      await expect(sample.getByRole('link')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(name).toBeFocused();
      await expect(sample.getByRole('dialog')).toBeHidden();
      await open('focus-trap');
      const start = sample.getByRole('button', { name: 'Start editing' });
      await start.click();
      await sample.getByRole('checkbox').check();
      await sample.getByRole('textbox', { name: 'Subtitle' }).press('Delete');
      await expect(sample.getByRole('textbox', { name: 'Title', exact: true })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(sample.getByRole('button', { name: 'Finish' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(start).toBeFocused();
      await open('visually-hidden');
      await sample.getByRole('button', { name: 'Remove report.pdf' }).click();
      await expect(sample.getByRole('button')).toHaveAccessibleName('Remove notes.txt');
    });
    await t.test('portals carry live theme and direction, panel handles survive resizing', async () => {
      await open('portal');
      const button = (name) => page.getByRole('button', { name, exact: true });
      await button('Toggle portal').click();
      await button('Dark theme').click();
      await button('RTL').click();
      await expect(button('Dismiss')).toHaveCSS('color-scheme', 'dark');
      await expect(button('Dismiss')).toHaveCSS('direction', 'rtl');
      await button('Dismiss').click();
      await expect(button('Dismiss')).toHaveCount(0);
      await open('floating-panel');
      await button('Open inspector').click();
      const panel = sample.getByRole('region', { name: 'Inspector' });
      const x = (await panel.boundingBox()).x;
      const move = button('Move Inspector');
      const close = button('Close');
      const bar = await move.locator('..').boundingBox();
      const hit = await close.boundingBox();
      const icon = await close.locator('svg').boundingBox();
      assert.equal(bar.height, rowHeight);
      assert.equal(hit.height, rowHeight);
      assert.ok(hit.width >= 32);
      assert.ok(icon.width >= 24 && icon.height >= 24);
      assert.equal(icon.y + icon.height / 2, bar.y + bar.height / 2);
      await move.press('ArrowLeft');
      await expect.poll(async () => (await panel.boundingBox()).x).toBe(x - 10);
      await page.mouse.move(bar.x + 115, bar.y + 18);
      await page.mouse.down();
      await page.mouse.move(bar.x + 145, bar.y + 38, { steps: 3 });
      await page.mouse.up();
      await expect.poll(async () => (await panel.boundingBox()).x).toBe(x + 20);
      await move.locator('span').evaluate((title) => (title.textContent = title.textContent.repeat(12)));
      await expect.poll(async () => (await close.boundingBox()).width).toBe(hit.width);
      await page.setViewportSize({ width: 290, height: 220 });
      try {
        await expect(button('Close')).toBeInViewport({ ratio: 1 });
        await expect(button('Resize panel')).toBeInViewport({ ratio: 1 });
        await button('Close').click();
        await expect(button('Open inspector')).toBeFocused();
      } finally {
        await page.setViewportSize({ width: 390, height: 840 });
      }
    });

    await t.test(
      'numeric columns, filtered selections and page changes keep their alignment and scope',
      async () => {
        await open('table');
        const amount = sample.locator('[data-numeric]').last();
        await expect(amount).toHaveCSS('text-align', 'end');
        await expect(amount).toHaveCSS('font-variant-numeric', 'tabular-nums');
        const files = sample.getByRole('table', { name: 'Field notes' });
        await files.getByText('5 KB', { exact: true }).click();
        await files.getByRole('button', { name: 'Name' }).click();
        await expect(files.locator('tbody tr').first()).toContainText('Swatches.bin');
        await expect(files.getByRole('button', { name: 'Production.txt' })).toHaveAttribute('aria-pressed', 'true');
        await open('data-table');
        const table = sample.getByRole('table', { name: 'Projects' });
        const checkbox = sample.getByRole('checkbox', { name: 'Select all visible rows' });
        const top = async () => (await table.boundingBox()).y;
        const start = await top();
        const header = table.locator('thead label');
        const row = table.locator('tbody label').first();
        const edge = { position: { x: 3, y: 3 } };
        const target = await header.boundingBox();
        assert.equal(target.height, rowHeight);
        assert.equal(target.width, rowHeight);
        await header.click(edge);
        await expect(checkbox).toBeChecked();
        await row.click(edge);
        await expect(sample.getByText('4 selected')).toBeVisible();
        await expect(checkbox).toBeChecked({ indeterminate: true });
        await row.click(edge);
        await expect(sample.getByText('5 selected')).toBeVisible();
        assert.equal(await top(), start);
        await sample.getByRole('button', { name: 'Next' }).click();
        await expect(sample.getByRole('status')).toContainText('5 hidden');
        await expect(checkbox).not.toBeChecked();
        await sample.getByRole('searchbox').fill('최종찬');
        await expect(sample.getByRole('status')).toContainText('3 hidden');
        await expect(checkbox).toBeChecked();
        await checkbox.uncheck();
        await expect(sample.getByRole('status')).toContainText('3 selected');
        await sample.getByRole('button', { name: 'Archive' }).click();
        await sample.getByRole('searchbox').fill('');
        await expect(table.getByRole('row')).toHaveCount(6);
        await expect(table.getByText('Field notes')).toHaveCount(0);
      },
    );

    await t.test('the grid retains an edit off screen and discards it on Escape', async () => {
      await open('data-grid');
      const grid = sample.getByRole('grid');
      const first = grid.locator('[data-cell="0-0"]');
      await first.press('F2');
      const field = grid.getByRole('textbox');
      await field.fill('New recording');
      // Let Firefox finish revealing the native caret before simulating a separate scroll.
      await field.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      await grid.evaluate((el) => {
        el.scrollTop = 10000;
      });
      const row = Math.floor(10000 / rowHeight) + 2;
      await expect(grid.locator(`[aria-rowindex="${row}"]`)).toHaveCount(1);
      await expect(field).toBeFocused();
      await expect(field).toHaveValue('New recording');
      await page.keyboard.press('Escape');
      await expect(first).toBeFocused();
      await expect(first).toHaveText('Market 0001');
      const pageRows = Math.floor((await grid.evaluate((el) => el.clientHeight)) / rowHeight) - 1;
      await first.press('PageDown');
      await expect(grid.locator(`[data-cell="${pageRows}-0"]`)).toBeFocused();
      const width = grid.getByRole('separator', { name: 'Resize Recording' });
      await width.press('ArrowRight');
      await expect(width).toHaveAttribute('aria-valuenow', '198');
    });

    await t.test('prepending variable-height history preserves the visible anchor', async () => {
      await open('virtualizer');
      const list = sample.getByRole('list', { name: 'Activity' });
      // 64 previous records include 16 two-line records.
      await list.evaluate((node, height) => (node.scrollTop = 80 * height), rowHeight);
      const row = list.getByRole('listitem').filter({ hasText: '#165' });
      await expect(row).toBeInViewport();
      const position = () =>
        row.evaluate(
          (el) => el.getBoundingClientRect().top - el.closest('[role=list]').getBoundingClientRect().top,
        );
      const top = await position();
      await sample.getByRole('button', { name: 'Load earlier' }).click();
      await expect(row).toHaveAttribute('aria-posinset', '85');
      await expect.poll(position).toBe(top);
      assert.ok((await list.getByRole('listitem').count()) < 20);
    });

    await t.test('only failed imports are retried and clearing search returns focus', async () => {
      await open('result');
      await expect(sample.getByRole('alert')).toContainText('22 of 24');
      await sample.getByRole('button', { name: 'Retry 2 files' }).click();
      await expect(sample.getByRole('status')).toContainText('24 files imported');
      await expect(sample.getByRole('button')).toHaveCount(0);
      await open('empty-state');
      await sample.getByRole('button', { name: 'Show all recordings' }).click();
      await expect(sample.getByRole('searchbox')).toBeFocused();
      await expect(sample.getByText('Night train.wav')).toBeVisible();
      await open('indicator');
      await sample.getByRole('switch').click();
      await expect(sample.getByRole('img', { name: 'Away' })).toBeVisible();
    });
    await t.test('busy content is inert and resumes in place without stealing focus', async () => {
      await open('loading-overlay');
      const save = sample.getByRole('button', { name: 'Save changes' });
      const toggle = sample.getByRole('button', { name: 'Loading', exact: true });
      await save.press('Enter');
      await expect(sample.locator('[aria-busy=true]')).toHaveAttribute('inert', '');
      await expect(sample.getByRole('status')).toHaveAccessibleName('Saving profile');
      await expect(sample.locator('[aria-busy=true]')).toHaveCount(0);
      await expect(save).toBeFocused();
      await toggle.press('Space');
      await expect(sample.locator('[aria-busy=true]')).toHaveAttribute('inert', '');
      await toggle.press('Space');
      await expect(toggle).toBeFocused();
      await expect(save).toBeEnabled();
    });
    await t.test('repeated archives share a single notification and can be undone together', async () => {
      await open('toast');
      const archive = sample.getByRole('button', { name: 'Archive next' });
      await archive.click();
      await archive.click();
      await expect(sample.locator('[popover]:popover-open')).toHaveCount(1);
      await expect(sample.getByRole('status')).toContainText('2 recordings archived');
      await sample.getByRole('button', { name: 'Undo' }).press('Enter');
      await expect(sample.getByText('12 recordings')).toBeVisible();
      await expect(sample.locator('[popover]')).toHaveCount(0);
    });

    await t.test(
      'a progress line in a column keeps its thickness and the meter reports its limit',
      async () => {
        await open('progress');
        await expect(sample.getByRole('progressbar', { name: 'Upload' })).toHaveCSS('height', '7px');
        await open('meter');
        await sample.getByRole('slider').press('End');
        await expect(sample.getByText('100 of 100 GB')).toBeVisible();
        await expect(sample.getByText('Remove files to free up space.')).toBeVisible();
      },
    );

    await t.test('range ends connect across a month and date fields reject a reversed stay', async () => {
      await open('calendar');
      const day = (name) => sample.getByRole('gridcell', { name });
      await day(/June 30,/).click();
      await day(/July 2,/).click();
      await expect(sample.getByRole('gridcell', { selected: true })).toHaveCount(3);
      await expect(day(/June 30,/)).toHaveAttribute('data-span', 'start');
      await expect(day(/July 1,/)).toHaveAttribute('data-span', 'middle');
      await expect(day(/July 2,/)).toHaveAttribute('data-span', 'end');
      await expect(day(/July 2,/)).toBeFocused();
      await open('date-field');
      const start = sample.getByLabel('Stay start');
      await start.fill('2024-02-29');
      await start.blur();
      await expect(sample.getByRole('alert')).toHaveCount(0);
      const end = sample.getByLabel('Stay end');
      await end.focus();
      await end.fill('2024-02-28');
      await end.blur();
      await expect(end).toHaveAttribute('aria-invalid', 'true');
      await end.fill('2024-03-02');
      await expect(sample.getByRole('alert')).toHaveCount(0);
    });
    await t.test('pickers start on the committed value and skip unavailable time slots', async () => {
      await open('date-picker');
      const choose = sample.getByRole('button', { name: 'Choose Start date' });
      await choose.click();
      await expect(sample.getByRole('gridcell', { name: /June 10,/ })).toBeFocused();
      await sample.getByRole('gridcell', { name: /June 12,/ }).press('Enter');
      await expect(sample.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(choose).toBeFocused();
      await open('time-picker');
      await sample.getByRole('button').click();
      const exact = sample.getByRole('option', { name: '10:10' });
      await expect(exact).toBeFocused();
      await expect(exact).toBeInViewport();
      await exact.press('ArrowDown');
      await expect(sample.getByRole('option', { name: '10:45' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(sample.locator('input')).toHaveValue('10:45');
    });
    await t.test('choosing the end of an overnight event is atomic', async () => {
      await open('date-time-picker');
      const end = sample.getByRole('button', { name: 'Choose Recording end' });
      const value = sample.getByLabel('Recording end', { exact: true });
      await end.click();
      await sample.getByRole('gridcell', { name: /June 12,/ }).click();
      await page.keyboard.press('Escape');
      await expect(value).toHaveValue('2026-06-11T01:00');
      await end.click();
      await sample.getByRole('gridcell', { name: /June 10,/ }).click();
      await expect(sample.getByRole('option', { name: '23:00' })).toBeDisabled();
      await sample.getByRole('gridcell', { name: /June 12,/ }).click();
      await sample.getByRole('option', { name: '02:30' }).click();
      await expect(value).toHaveValue('2026-06-12T02:30');
      await expect(end).toBeFocused();
    });

    await t.test(
      'a relative timestamp exposes its zone and the timer carries into hours without a jump',
      async () => {
        await open('timestamp');
        const trigger = sample.getByRole('button');
        await trigger.press('Enter');
        await expect(sample.getByRole('dialog')).toContainText(/GMT\+9|KST/);
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
        await open('timer');
        const clock = sample.getByRole('timer');
        const width = (await clock.boundingBox()).width;
        await expect(clock).toHaveText(/01:00:0[0-9]/, { timeout: 4500 });
        await sample.getByRole('button', { name: 'Pause' }).click();
        assert.equal((await clock.boundingBox()).width, width);
        await sample.getByRole('button', { name: 'Reset' }).click();
        await expect(clock).toHaveText('00:00:00');
        await expect(sample.getByRole('button', { name: 'Resume' })).toBeVisible();
      },
    );

    await t.test(
      'hex drafts preserve valid shorthand, recover from invalid input and round-trip alpha',
      async () => {
        await open('color-field');
        const hex = sample.getByRole('textbox');
        await hex.fill('#abc');
        await expect(hex).toHaveValue('#abc');
        await expect(sample.getByRole('alert')).toHaveCount(0);
        await hex.press('Enter');
        await expect(hex).toHaveValue('#aabbcc');
        await hex.fill('#1971c280');
        await hex.press('Tab');
        await expect(sample.getByRole('spinbutton', { name: 'Alpha' })).toHaveValue('0.5');
        await hex.fill('#xyz');
        await hex.press('Enter');
        await expect(hex).toHaveAttribute('aria-invalid', 'true');
        await expect(sample.getByRole('img')).toHaveAccessibleName('#1971c280');
        await hex.press('Escape');
        await expect(hex).toHaveValue('#1971c280');
      },
    );

    await t.test('color previews, opacity and hue wrapping reflect the same control value', async () => {
      await open('color-picker');
      const hex = sample.getByRole('textbox');
      const sampleColor = (color) => sample.getByRole('button', { name: color, exact: true });
      await sampleColor('#1971c280').click();
      await expect(hex).toHaveValue('#1971c280');
      await expect(sampleColor('#1971c280')).toHaveAttribute('aria-pressed', 'true');
      await sampleColor('Cancel').click();
      await expect(hex).toHaveValue('#1971c2');
      const alpha = sample.getByRole('slider', { name: 'Opacity' });
      await alpha.press('Home');
      await expect(hex).toHaveValue('#1971c200');
      await sampleColor('Apply').click();
      await sampleColor('#212529').click();
      await sampleColor('Cancel').click();
      await expect(hex).toHaveValue('#1971c200');
      await open('color-wheel');
      const hue = sample.getByRole('slider');
      const wheel = await hue.boundingBox();
      assert.equal(wheel.width, compact ? 200 : 240);
      assert.equal(wheel.height, wheel.width);
      const stack = hue.locator('..');
      await stack.evaluate((el) => {
        el.style.width = '180px';
      });
      const constrained = await hue.boundingBox();
      assert.equal(constrained.width, 180);
      assert.equal(constrained.height, constrained.width);
      await hue.click({ position: { x: constrained.width - 9, y: constrained.height / 2 } });
      await expect(hue).toHaveAttribute('aria-valuetext', '90°');
      await hue.press('Home');
      await hue.press('ArrowLeft');
      await expect(hue).toHaveAttribute('aria-valuenow', '359');
      await hue.press('ArrowRight');
      await expect(hue).toHaveAttribute('aria-valuenow', '0');
      await open('color-area');
      const plane = sample.getByRole('slider');
      await plane.press('Home');
      await plane.press('ArrowUp');
      await expect(plane).toHaveAttribute('aria-valuetext', /Saturation 0%, brightness/);
    });

    await t.test(
      'a single cover link and predictable media tracks fit narrow and wide containers',
      async () => {
        await open('card');
        const cover = sample.getByRole('link');
        await expect(cover).toHaveAccessibleName('Typography guide Text sizes, weights and line spacing');
        await expect(cover.locator('button')).toHaveCount(0);
        await open('grid');
        const columns = () =>
          sample
            .locator('img')
            .evaluateAll(
              (imgs) =>
                imgs.filter(
                  (img) =>
                    Math.abs(img.getBoundingClientRect().top - imgs[0].getBoundingClientRect().top) < 2,
                ).length,
            );
        try {
          for (const [width, count] of [
            [1024, 3],
            [390, 2],
            [320, 1],
          ]) {
            await page.setViewportSize({ width, height: 840 });
            await expect.poll(columns).toBe(count);
          }
        } finally {
          await page.setViewportSize({ width: 390, height: 840 });
        }
        await open('aspect-ratio');
        const frames = sample.locator('img');
        const size = () =>
          frames.evaluateAll((images) =>
            images.map((img) => [img.parentElement.offsetWidth, img.parentElement.offsetHeight]),
          );
        const dims = await size();
        assert.ok(Math.abs(dims[0][0] / dims[0][1] - 16 / 9) < 0.02);
        assert.equal(dims[1][0], dims[1][1]);
        await frames.evaluateAll((images) => images.forEach((img) => (img.src = 'data:,')));
        await expect
          .poll(() => frames.first().evaluate((img) => img.complete && img.naturalWidth === 0))
          .toBe(true);
        assert.deepEqual(await size(), dims);
      },
    );

    await t.test('splitters clamp keyboard steps and scroll hints follow the active region', async () => {
      await open('splitter');
      const split = sample.getByRole('separator');
      await split.press('Shift+ArrowRight');
      await expect(split).toHaveAttribute('aria-valuenow', '60');
      await split.press('End');
      await expect(split).toHaveAttribute('aria-valuenow', '70');
      await split.dblclick();
      await expect(split).toHaveAttribute('aria-valuenow', '50');
      await page.getByRole('button', { name: 'RTL', exact: true }).click();
      await split.press('ArrowRight');
      await expect(split).toHaveAttribute('aria-valuenow', '49');
      await open('scroll-area');
      const area = sample.getByRole('region', { name: 'Email notifications' });
      await expect(area).toHaveAttribute('data-below', '');
      await area.getByRole('switch').last().focus();
      await expect(area).toHaveAttribute('data-above', '');
      await expect(area).not.toHaveAttribute('data-below', '');
    });

    await t.test('reading width and match positions are stable across Korean and Latin text', async () => {
      await open('heading');
      await expect(sample.locator('h2')).toHaveCSS('word-break', 'keep-all');
      await expect(sample.locator('h2')).toHaveCSS('text-wrap-style', 'balance');
      await open('code');
      const sentence = sample.locator('p').first();
      assert.ok(
        await sentence.evaluate(
          (p) => Math.abs(p.getBoundingClientRect().height - parseFloat(getComputedStyle(p).lineHeight)) < 1,
        ),
      );
      assert.ok(await sample.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
      await open('highlight');
      const marks = sample.locator('mark');
      const positions = () =>
        marks.evaluateAll((items) =>
          items.map((el) => {
            const { x, y, width, height } = el.getBoundingClientRect();
            return [x, y, width, height];
          }),
        );
      const before = await positions();
      await expect(marks.first()).toHaveAttribute('data-current', '');
      await sample.getByRole('button', { name: 'Next match' }).click();
      await expect(sample.locator('mark[data-current]')).toHaveCount(1);
      await expect(marks.nth(1)).toHaveAttribute('data-current', '');
      assert.deepEqual(await positions(), before);
    });

    await t.test('soft wrapping preserves source text and leaves a separate copy target', async () => {
      await open('code-block');
      const pre = sample.locator('pre');
      const source = await pre.textContent();
      assert.ok(await pre.evaluate((el) => el.scrollWidth > el.clientWidth));
      await sample.getByLabel('Wrap long lines').click();
      await expect(pre).toHaveCSS('white-space', 'pre-wrap');
      assert.ok(
        await pre.evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            el.parentElement.querySelector('button').getBoundingClientRect().bottom <=
              el.getBoundingClientRect().top,
        ),
      );
      assert.equal(await pre.textContent(), source);
    });

    await t.test('finishing a Markdown fence keeps earlier paragraphs and table alignment', async () => {
      await open('markdown');
      await expect(sample.getByRole('cell', { name: '24 MB' })).toHaveCSS('text-align', 'right');
      const first = sample.locator('p').first();
      await first.evaluate((el) => (el.dataset.mounted = 'original'));
      await sample.getByRole('button', { name: 'Finish code block' }).click();
      await expect(sample.locator('pre')).toContainText('play(track)');
      await expect(first).toHaveAttribute('data-mounted', 'original');
      await sample.getByRole('button', { name: 'Reset' }).click();
      await expect(sample.locator('pre')).not.toContainText('play(track)');
      await expect(first).toHaveAttribute('data-mounted', 'original');
    });

    await t.test('avatar initials hold the photo size and the overflow opens a complete roster', async () => {
      await open('avatar');
      await expect(sample.getByText('AH')).toBeVisible();
      await expect(sample.getByRole('img')).toHaveCount(0);
      await expect(sample.locator('img')).toHaveCount(1);
      const dimensions = await sample.getByText('AH').locator('..').boundingBox();
      assert.equal(dimensions.width, rowHeight);
      assert.equal(dimensions.height, dimensions.width);
      await open('avatar-group');
      const all = sample.getByRole('button', { name: 'Show all 13 people' });
      await expect(all).toHaveText('+10');
      await all.press('Enter');
      const roster = sample.getByRole('dialog', { name: 'Contributors' });
      await expect(roster.getByRole('listitem')).toHaveCount(13);
      await expect(roster).toBeFocused();
      await expect(roster).toHaveAttribute('tabindex', '0');
      await page.keyboard.press('PageDown');
      await expect.poll(() => roster.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
      await page.keyboard.press('Escape');
      await expect(all).toBeFocused();
      await sample.evaluate((el) => (el.style.maxWidth = '120px'));
      await expect(all).toHaveText(compact ? '+10' : '+11');
      assert.ok(await sample.evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    });

    await t.test('image recovery and sizing keep the controls below a reserved frame', async () => {
      await open('image');
      const toggle = sample.getByRole('button', { name: 'Simulate error' });
      await expect(sample.locator('img')).toHaveCSS('opacity', '1');
      const y = (await toggle.boundingBox()).y;
      await toggle.click();
      await expect(sample.getByText('Preview unavailable')).toBeVisible();
      assert.equal((await toggle.boundingBox()).y, y);
      await toggle.click();
      await expect(sample.locator('img')).toHaveCSS('opacity', '1');
      assert.equal((await toggle.boundingBox()).y, y);
      await open('qr-code');
      const code = sample.getByRole('img');
      await expect(code.locator('rect')).toHaveCSS('fill', 'rgb(255, 255, 255)');
      await expect(code.locator('path')).toHaveCSS('fill', 'rgb(0, 0, 0)');
    });

    await t.test(
      'carousel stops at its edges and supports swiping and keyboard navigation in RTL',
      async () => {
        await open('carousel');
        const deck = sample.locator('[aria-roledescription=slide]').first().locator('..');
        const position = sample.getByRole('status');
        await deck.press('End');
        await expect(position).toHaveText('3 / 3');
        await expect(sample.getByRole('button', { name: 'Next' })).toBeDisabled();
        await deck.press('Home');
        await expect(position).toHaveText('1 / 3');
        await page.getByRole('button', { name: 'RTL', exact: true }).click();
        await deck.press('ArrowLeft');
        await expect(position).toHaveText('2 / 3');
        const r = await deck.boundingBox();
        await page.mouse.move(r.x + 40, r.y + 50);
        await page.mouse.down();
        await page.mouse.move(r.x + 154, r.y + 52, { steps: 5 });
        await page.mouse.up();
        await expect(position).toHaveText('3 / 3');
      },
    );

    await t.test(
      'the viewer zooms at a point, bounds panning and returns to the opened thumbnail',
      async () => {
        await open('image-viewer');
        const trigger = sample.getByRole('button', { name: 'Open Last train' });
        await trigger.click();
        const viewport = sample.getByRole('group', { name: 'Image viewport' });
        const img = viewport.getByRole('img');
        await expect(img).toHaveAccessibleName(/red train/);
        await viewport.dblclick({ position: { x: 44, y: 44 } });
        await expect(img).toHaveCSS('scale', '2');
        await expect(sample.getByRole('button', { name: 'Fit to frame' })).toHaveAccessibleName(
          '200% · Fit to frame',
        );
        const panX = () => img.evaluate((el) => parseFloat(getComputedStyle(el).translate));
        const x = await panX();
        assert.ok(x > 0);
        for (let i = 0; i < 5; i++) await viewport.press('ArrowRight');
        assert.ok((await panX()) > x);
        assert.ok((await panX()) <= (await viewport.boundingBox()).width / 2 + 1);
        await viewport.press('0');
        await expect(img).toHaveCSS('scale', '1');
        await viewport.press('ArrowLeft');
        await expect(img).toHaveAccessibleName(/sailboat/);
        await sample.getByRole('button', { name: '1:1 · Actual size' }).click();
        assert.ok(Math.abs((await img.boundingBox()).width - 960) < 2);
        await sample.getByRole('button', { name: 'Fit to frame' }).click();
        await expect(img).toHaveCSS('scale', '1');
        await page.keyboard.press('Escape');
        await expect(trigger).toBeFocused();
      },
    );

    await t.test('crop handles, exact pixel output and reset agree with the aspect-ratio lock', async () => {
      await open('image-cropper');
      const area = sample.getByRole('group', { name: 'Crop area' });
      const apply = sample.getByRole('button', { name: 'Apply crop' });
      await apply.click();
      const result = sample.getByRole('img', { name: 'Cropped preview' });
      await expect(result).toHaveAttribute('viewBox', '240 60 480 480');
      await sample.getByRole('button', { name: 'Zoom in' }).click();
      await area.press('Shift+ArrowRight');
      await apply.click();
      await expect(result).toHaveAttribute('viewBox', '384 108 384 384');
      const handle = area.locator('[data-corner="se"]');
      const r = await handle.boundingBox();
      await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
      await page.mouse.down();
      await page.mouse.move(r.x - 34, r.y - 34, { steps: 4 });
      await page.mouse.up();
      await apply.click();
      const [x, y, w, h] = (await result.getAttribute('viewBox')).split(' ').map(Number);
      assert.deepEqual([x, y], [384, 108]);
      assert.ok(w === h && w < 384 && w > 0);
      await sample.getByRole('button', { name: 'Reset crop' }).click();
      await sample.getByRole('button', { name: /Adjust crop/ }).click();
      await sample.getByRole('slider', { name: 'Top', exact: true }).press('Home');
      await apply.click();
      await expect(result).toHaveAttribute('viewBox', '240 0 480 480');
    });

    await t.test(
      'stopping a draft leaves its attachments and restores the send action in place',
      async () => {
        await open('chat-composer');
        const draft = sample.getByRole('textbox', { name: 'Message' });
        const send = sample.getByRole('button', { name: 'Send' });
        await draft.fill('수정된 원고입니다.');
        await sample
          .locator('input[type=file]')
          .setInputFiles({ name: 'cover.txt', mimeType: 'text/plain', buffer: Buffer.from('cover') });
        await expect(sample.getByRole('button', { name: 'Remove cover.txt' })).toBeVisible();
        const bounds = await send.boundingBox();
        await send.click();
        const stop = sample.getByRole('button', { name: 'Stop' });
        await expect(stop).toBeVisible();
        assert.deepEqual(await stop.boundingBox(), bounds);
        await stop.click();
        await expect(draft).toHaveValue('수정된 원고입니다.');
        await expect(draft).toBeFocused();
        await expect(sample.getByText('cover.txt')).toBeVisible();
        await draft.press('Enter');
        await expect(sample.locator('output')).toHaveText('수정된 원고입니다.');
        await expect(draft).toHaveValue('');
        await expect(sample.getByText('cover.txt')).toHaveCount(0);
      },
    );

    await t.test(
      'history preserves the reading position and the new-message jump leaves room for the draft',
      async () => {
        await open('chat-layout');
        const log = sample.getByRole('log');
        const section = log.getByRole('separator', { name: 'Today' });
        const offset = async () => (await section.boundingBox()).y - (await log.boundingBox()).y;
        const y = await offset();
        await sample.getByRole('button', { name: 'Load earlier messages' }).click();
        await expect(log.getByRole('article')).toHaveCount(7);
        await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
        await log.evaluate((el) => (el.scrollTop = 0));
        const draft = sample.getByRole('textbox');
        await expect(sample.getByRole('button', { name: 'Jump to latest' })).toBeVisible();
        const before = (await draft.boundingBox()).y;
        await draft.fill('Can I see it?');
        await draft.press('Enter');
        await expect(sample.getByRole('button', { name: 'New messages' })).toBeVisible();
        assert.equal((await draft.boundingBox()).y, before);
        assert.ok((await offset()) > y);
        await sample.getByRole('button', { name: 'New messages' }).click();
        await expect(log).toBeFocused();
        await expect
          .poll(() => log.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop))
          .toBeLessThan(2);
        await expect(log.locator('[data-continued] header')).toHaveCount(0);
      },
    );

    await t.test(
      'message feedback is exclusive, time is compact and citations never disturb their paragraph',
      async () => {
        await open('chat-message');
        const time = sample.locator('time');
        await expect(time).toHaveText(/9:41\s*AM/);
        await expect(time).toHaveAttribute('title', /2026.*UTC/);
        const yes = sample.getByRole('button', { name: 'Helpful', exact: true });
        await yes.click();
        await expect(yes).toHaveAttribute('aria-pressed', 'true');
        await sample.getByRole('button', { name: 'Not helpful' }).click();
        await expect(yes).toHaveAttribute('aria-pressed', 'false');
        await open('chat-message-metadata');
        await sample.getByRole('button', { name: 'Retry' }).click();
        await expect(sample.getByRole('status')).toHaveText('Sending');
        await expect(sample.getByRole('status')).toHaveText('Delivered');
        await open('citation');
        const preview = sample.getByRole('button', { name: 'Preview Heading' });
        const sentence = sample.locator('p').last();
        const height = (await sentence.boundingBox()).height;
        await preview.press('Enter');
        const dialog = sample.getByRole('dialog', { name: 'Heading' });
        await expect(dialog.getByRole('link')).toHaveAttribute('href', '#/components/heading');
        assert.equal((await sentence.boundingBox()).height, height);
        await page.keyboard.press('Escape');
        await expect(preview).toBeFocused();
      },
    );

    await t.test(
      'only actionable calls start expanded and keyboard focus follows state changes',
      async () => {
        await open('chat-tool-calls');
        const button = (name) => sample.getByRole('button', { name, exact: true });
        const history = button('4 tasks completed');
        await expect(history).toHaveAttribute('aria-expanded', 'false');
        await expect(sample.getByText('Embed fonts')).toBeHidden();
        await expect(button('Share draft Approval needed')).toHaveAttribute('aria-expanded', 'true');
        await expect(sample.getByText('Give Rae Lee read access to Cover proof.pdf.')).toBeVisible();
        await expect(button('Export preview Failed')).toHaveAttribute('aria-expanded', 'true');
        await expect(sample.getByText(/file is locked/)).toBeVisible();
        await button('Approve').press('Enter');
        await expect(button('Export preview Failed')).toBeFocused();
        await button('Retry').press('Enter');
        await expect(button('Cancel')).toBeFocused();
        await button('Cancel').press('Enter');
        await expect(button('7 past tasks')).toBeFocused();
        await page.keyboard.press('Space');
        await expect(sample.getByText('Completed', { exact: true })).toHaveCount(6);
        await expect(sample.getByText('Cancelled', { exact: true })).toBeVisible();
      },
    );

    await t.test(
      'decorative icons fit inside their named targets and radio groups stay independent',
      async () => {
        await open('icon');
        const target = sample.getByRole('button', { name: 'Inspect close at 1.25em' });
        await target.press('Enter');
        await expect(sample.locator('code')).toHaveText('close');
        assert.equal((await target.boundingBox()).height, rowHeight);
        await expect(target.locator('svg')).toHaveCSS('height', '17.5px');
        await expect(target.locator('svg')).toHaveAttribute('aria-hidden', 'true');
        await open('radio-group');
        const daily = sample.getByRole('radio', { name: 'Every weekday' });
        const weekly = sample.getByRole('radio', { name: 'Every Monday' });
        const morning = sample.getByRole('radio', { name: '9:00 AM' });
        await expect(daily).not.toBeChecked();
        await expect(weekly).not.toBeChecked();
        await daily.press('ArrowDown');
        await expect(weekly).toBeChecked();
        // WebKit on macOS uses Option+Tab to visit native radios with default keyboard settings.
        await page.keyboard.press(engine === webkit && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
        await expect(morning).toBeFocused();
        await morning.press('ArrowDown');
        await expect(weekly).toBeChecked();
        await expect(morning).not.toBeChecked();
      },
    );

    await t.test('small text stays legible over the rendered glass in either theme', async () => {
      // Sample the composite below the text. A CSS background-color alone misses
      // the gradient, the backdrop and the fill of a translucent badge.
      async function contrast(label, backdrop) {
        const png = await label.screenshot({
          style: `.preview { background: ${backdrop}; }
                  .demo * { -webkit-text-fill-color: transparent !important; }`,
        });
        return label.evaluate(async (element, source) => {
          const image = new Image();
          image.src = 'data:image/png;base64,' + source;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = canvas.height = 1;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, -(image.width >> 1), -(image.height >> 1));
          const luminance = () => {
            const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (byte) => {
              const channel = byte / 255;
              return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          const background = luminance();
          ctx.fillStyle = getComputedStyle(element).color;
          ctx.fillRect(0, 0, 1, 1);
          const foreground = luminance();
          return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
        }, png.toString('base64'));
      }
      await open('button');
      const danger = page.getByRole('button', { name: 'Danger', exact: true });
      assert.ok((await contrast(danger, 'transparent')) >= 4.5);
      await danger.hover();
      assert.ok((await contrast(danger, 'transparent')) >= 4.5);
      for (const [slug, labels] of [
        ['badge', ['Delayed']],
        ['chat-message-metadata', ['Upload failed']],
        ['chat-tool-calls', ['Failed']],
        ['text', ['Field notes · 04']],
        ['field', ['Already taken. Try jongchan27.']],
        ['power-search', ['is']],
        ['segmented-control', ['Day', 'Month']],
        ['sidebar', ['Getting started', 'Components']],
        ['markdown', ['track list', 'const', 'Size']],
      ]) {
        await open(slug);
        for (const theme of ['light', 'dark']) {
          if (theme === 'dark') await page.getByRole('button', { name: 'Dark theme' }).click();
          const scope =
            slug === 'power-search' ? sample.getByRole('button', { name: 'Edit Owner is 최종찬' }) : sample;
          for (const label of labels) {
            // Exercise the docs background and the opposite end of the range under the glass.
            for (const backdrop of ['transparent', theme === 'dark' ? 'white' : 'black']) {
              const ratio = await contrast(scope.getByText(label, { exact: true }), backdrop);
              assert.ok(ratio >= 4.5, `${theme} over ${backdrop} · ${label} contrast is ${ratio.toFixed(2)}`);
            }
          }
        }
      }
    });

    await t.test('accordion hover follows the outer corners while headings support arrow navigation', async () => {
      await open('accordion');
      await expect(sample.getByRole('heading', { level: 2 })).toHaveCount(3);
      const profile = sample.getByRole('button', { name: 'Profile' });
      const security = sample.getByRole('button', { name: 'Security' });
      const billing = sample.getByRole('button', { name: 'Billing' });
      const corners = async (button) => {
        await button.hover();
        return button.evaluate((el) => {
          const css = getComputedStyle(el);
          return [
            css.borderTopLeftRadius,
            css.borderTopRightRadius,
            css.borderBottomRightRadius,
            css.borderBottomLeftRadius,
          ].map((radius) => parseFloat(radius) > 0);
        });
      };
      assert.deepEqual(await corners(profile), [true, true, false, false]);
      assert.deepEqual(await corners(security), [false, false, false, false]);
      assert.deepEqual(await corners(billing), [false, false, true, true]);
      await billing.click();
      assert.deepEqual(await corners(billing), [false, false, false, false]);
      await profile.press('ArrowDown');
      await expect(security).toBeFocused();
      await security.press('Enter');
      await expect(sample.getByRole('switch')).toBeVisible();
      await security.press('ArrowUp');
      await expect(profile).toBeFocused();
    });

    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
