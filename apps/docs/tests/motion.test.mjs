import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';

// Use actual transition events from the production CSS, including short effects
// that may already have finished by the time the next assertion runs.
test('component motion', async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  let browser;
  try {
    const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
    browser = await engine.launch();
    const page = await browser.newPage({
      viewport: { width: 390, height: 816 },
      reducedMotion: 'no-preference',
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      window.transitions = [];
      document.addEventListener('transitionrun', (event) => {
        window.transitions.push([event.target, event.propertyName]);
      });
      document.addEventListener('animationstart', (event) => {
        window.transitions.push([event.target, 'animation']);
      });
    });
    const demo = page.locator('.example');
    const button = (name) => demo.getByRole('button', { name, exact: true });
    const visit = async (slug) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
      await page.locator('main section#' + slug + ' .example').waitFor();
      if (process.env.IU_DENSITY === 'normal')
        await page.locator('.preview .demo').evaluate((el) => (el.dataset.density = 'normal'));
    };
    const moved = async (locator, property, times = 1) => {
      await expect
        .poll(() =>
          locator.evaluate(
            (el, key) => window.transitions.filter(([target, name]) => target === el && name === key).length,
            property,
          ),
        )
        .toBeGreaterThanOrEqual(times);
    };
    const settle = (locator) =>
      locator.evaluate(async (el) => {
        const finite = el
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
        await Promise.allSettled(finite.map((a) => a.finished));
      });
    const movedMarker = async (track, property) => {
      // Firefox uses a transform on the marker when CSS anchor positions snap.
      const transformed = await track.evaluate(
        (el, axis) =>
          el.getAnimations({ subtree: true }).some(({ effect }) => {
            if (effect.target !== el || effect.pseudoElement !== '::after') return false;
            const frame = effect.getKeyframes()[0];
            if (!frame.transform) return false;
            const matrix = new DOMMatrix(frame.transform);
            return Math.abs(axis === 'left' ? matrix.e : matrix.f) > 1;
          }),
        property,
      );
      if (!transformed) await moved(track, property);
    };
    await t.test('floating tab groups enter as a single window and pending status lights pulse', async () => {
      await visit('dock-layout');
      await button('Pane 1 actions').click();
      await page.getByRole('menuitem', { name: 'Float tab', exact: true }).click();
      const pane = demo.locator('[data-pane][data-floating]');
      const content = demo.locator('[role=tabpanel][data-floating]:visible');
      await moved(pane, 'animation');
      await moved(content, 'animation');
      await settle(demo);
      // Changing coordinates should not restart the entrance.
      await demo.getByRole('group', { name: 'Move floating pane 3' }).press('ArrowRight');
      assert.equal(await content.evaluate((el) => el.getAnimations().length), 0);
      await visit('status-dot');
      await button('Disconnect').click();
      await moved(demo.locator('[data-tone=warning]'), 'animation');
      await button('Connect').click();
      await expect(demo.locator('[data-tone=success]')).toHaveCSS('animation-name', 'none');
    });

    await t.test('overlays restore focus and tolerate interrupted exits', async () => {
      for (const [slug, trigger] of [
        ['dialog', 'Edit members'],
        ['drawer', 'Show filters'],
      ]) {
        await visit(slug);
        const surface = demo.locator('dialog');
        await button(trigger).click();
        await moved(surface, 'translate');
        await settle(surface);
        await page.keyboard.press('Escape');
        await expect(button(trigger)).toBeFocused();
        await expect(surface).toHaveAttribute('inert', '');
        await moved(surface, 'opacity', 2);
        await expect(surface).toBeHidden();
      }
      await visit('popover');
      const popup = demo.locator('[popover]');
      const shortcuts = button('Shortcuts');
      await shortcuts.click();
      await moved(popup, 'opacity');
      await settle(popup);
      await page.keyboard.press('Escape');
      await expect(shortcuts).toBeFocused();
      await shortcuts.press('Enter');
      await settle(popup);
      await expect(demo.getByRole('link')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(popup).toBeHidden();
      await expect(popup.locator('a')).toHaveCount(0);
    });

    await t.test('Presence preserves the same draft through an interrupted exit', async () => {
      await visit('presence');
      const trigger = button('Rename folder');
      await trigger.click();
      const dialog = demo.locator('dialog');
      const input = dialog.locator('input');
      await input.fill('Uncommitted');
      await settle(dialog);
      // Keep the exit pending independently of browser support for discrete display transitions.
      await dialog.evaluate((node) => {
        const animation = new Animation(new KeyframeEffect(node, [], 350), document.timeline);
        animation.pause();
        node.getAnimations = () => [animation];
        window.draft = node.querySelector('input');
      });
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(dialog).toHaveAttribute('inert', '');
      await expect(input).toHaveValue('Uncommitted');
      await trigger.click();
      await expect(dialog).toHaveAttribute('open', '');
      await expect(input).toHaveValue('Uncommitted');
      assert.ok(await input.evaluate((el) => el === window.draft));
      // Let the previous deadline expire. A stale timeout must not remove this form.
      await page.waitForTimeout(500);
      await expect(input).toHaveValue('Uncommitted');
      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0, { timeout: 2000 });
      await trigger.click();
      await expect(input).toHaveValue('Field notes');
      await button('Cancel').click();
      await expect(dialog).toHaveCount(0);
    });

    await t.test('Rieul forms retain inputs and geometry until the native dialog exits', async () => {
      for (const route of ['rename', 'machine', 'quality', 'appearance']) {
        await page.goto(server.resolvedUrls.local[0] + 'rieul.html#/' + route);
        const dialog = page.locator('dialog[open]');
        await expect(dialog.locator('input').first()).toBeAttached();
        await settle(dialog);
        const result = await dialog.evaluate(async (node) => {
          const inputs = [...node.querySelectorAll('input')];
          const height = node.offsetHeight;
          node.dispatchEvent(new Event('cancel', { cancelable: true }));
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const visible = node.offsetHeight > 0 && node.getAnimations().length > 0;
          return {
            closed: !node.open && node.inert,
            retained:
              !visible || (inputs.every((input) => input.isConnected) && node.offsetHeight === height),
          };
        });
        assert.deepEqual(result, { closed: true, retained: true }, route);
        await expect(page.locator('dialog input')).toHaveCount(0);
      }
    });

    await t.test('opening and returning to Daemon keep the title and rows stationary', async () => {
      for (const route of ['workbench', 'files']) {
        await page.goto(server.resolvedUrls.local[0] + 'rieul.html#/' + route);
        await page.getByRole('button', { name: 'Machines', exact: true }).click();
        await expect(page.locator('.r-rail')).toBeInViewport({ ratio: 1 });
        const opener = page.getByRole('button', { name: 'Daemon', exact: true });
        const frames = await opener.evaluate(async (button) => {
          await document.fonts.ready;
          button.click();
          const positions = new Set();
          const deadline = performance.now() + 2000;
          let started = false;
          do {
            await new Promise((resolve) => requestAnimationFrame(resolve));
            const body = document.querySelector('[role=tabpanel]:not([hidden]) [data-tool=daemon] .r-scroll');
            // The entire mobile workspace slides horizontally during navigation.
            const stageX = body.closest('.r-stage').getBoundingClientRect().x;
            const points = [body, body.querySelector('h1'), body.querySelector('.r-version')];
            positions.add(
              points
                .map((el) => {
                  const { x, y } = el.getBoundingClientRect();
                  return x - stageX + ',' + y;
                })
                .join(' '),
            );
            started ||= window.transitions.some(([el, type]) => el === body && type === 'animation');
            if (!body.getAnimations().length) return { positions: [...positions], started };
          } while (performance.now() < deadline);
          throw new Error('Daemon entrance did not finish');
        });
        assert.equal(frames.positions.length, 1, route);
        assert.ok(frames.started, route);
      }
    });

    await t.test('tour steps reveal new instructions and keep Enter on the forward action', async () => {
      await visit('tour');
      const start = button('Start tour');
      const target = demo.locator('#tour-end');
      await target.evaluate((el) => {
        el.tabIndex = 0;
      });
      await start.press('Enter');
      await expect(button('Next')).toBeFocused();
      await page.keyboard.press('Enter');
      const panel = demo.getByRole('dialog', { name: 'Activity' });
      await moved(panel.locator('[aria-live] > div'), 'opacity');
      await expect(button('Finish')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(start).toBeFocused();
      await expect(target).toHaveCSS('outline-style', 'none');
      await start.press('Enter');
      await expect(button('Next')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(button('Finish')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(start).toBeFocused();
      await expect(demo.locator('[popover]')).toBeHidden();
    });

    await t.test('speed dial opens from the trigger and stays usable during motion', async () => {
      await visit('speed-dial');
      const trigger = button('Actions');
      const icon = trigger.locator('svg');
      const menu = demo.locator('[role=menu]');
      const items = menu.getByRole('menuitem');
      await trigger.press('ArrowUp');
      await expect(items.last()).toBeFocused();
      await moved(icon, 'transform');
      await moved(items.first(), 'animation');
      await expect(menu).toHaveAttribute('data-side', 'top');
      const delays = await items.evaluateAll((rows) =>
        rows.map((row) => parseFloat(getComputedStyle(row).animationDelay)),
      );
      assert.ok(delays[0] > delays[1] && delays[1] > delays[2]);
      await settle(menu);
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(menu).toHaveAttribute('inert', '');
      await moved(icon, 'transform', 2);
      await trigger.press('Enter');
      await expect(items.first()).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(demo.locator('output')).toHaveText('New folder');
      await expect(trigger).toBeFocused();
      await expect(menu).toBeHidden();
    });

    await t.test('disclosures and notices retain content only during transitions', async () => {
      await visit('collapsible');
      const panel = demo.locator('[id^="iu-section-"]');
      await button('Details').click();
      await moved(panel, 'grid-template-rows');
      await settle(panel);
      await button('Details').press('Space');
      await expect(panel).toHaveAttribute('inert', '');
      await moved(panel, 'grid-template-rows', 2);
      await expect(panel).toBeHidden();
      await visit('toast');
      await button('Archive next').click();
      const toast = demo.locator('[role=status] > div');
      await moved(toast, 'translate');
      await button('Dismiss').press('Escape');
      await expect(toast).toHaveCount(0);
      await button('Archive next').click();
      await expect(button('Dismiss')).toBeVisible();
    });

    await t.test('the highlight follows the selected button, including wrapped and RTL groups', async () => {
      for (const [slug, group, role] of [
        ['tabs', 'tablist', 'tab'],
        ['segmented-control', 'radiogroup', 'radio'],
      ]) {
        await visit(slug);
        const track = demo.getByRole(group);
        const controls = track.getByRole(role);
        await controls.first().press('ArrowRight');
        await movedMarker(track, 'left');
        await expect(controls.nth(1)).toBeFocused();
        if (slug === 'tabs') await moved(demo.getByRole('tabpanel'), 'translate');
        await track.evaluate((el) => {
          el.dir = 'rtl';
          // Force the first two controls onto different rows at both densities.
          el.style.width = '92px';
        });
        await settle(track);
        const [first, second] = await controls.evaluateAll((els) => els.map((el) => el.offsetTop));
        assert.ok(second > first, slug);
        await controls.nth(1).press('ArrowRight');
        await movedMarker(track, 'top');
        await expect(controls.first()).toBeFocused();
        await settle(track);
        const difference = await track.evaluate((el) => {
          const marker = getComputedStyle(el, '::after');
          const active = el.querySelector('[aria-selected=true],[aria-checked=true]').getBoundingClientRect();
          const root = el.getBoundingClientRect();
          return Math.max(
            Math.abs(parseFloat(marker.left) + root.left - active.left),
            Math.abs(parseFloat(marker.top) + root.top - active.top),
            Math.abs(parseFloat(marker.width) - active.width),
            Math.abs(parseFloat(marker.height) - active.height),
          );
        });
        assert.ok(difference < 1, slug);
      }
    });

    await t.test(
      'carousel slides move in reading order and only the current slide is interactive',
      async () => {
        for (const dir of ['ltr', 'rtl']) {
          await visit('carousel');
          await demo.evaluate((el, direction) => {
            el.dir = direction;
          }, dir);
          await settle(demo);
          const slides = demo.locator('[aria-roledescription=slide]');
          await slides.nth(1).evaluate((el) => {
            el.style.height = '135px';
          });
          const controlsY = (await button('Next').boundingBox()).y;
          for (const [label, from, to] of [
            ['Next', 0, 1],
            ['Previous', 1, 0],
          ]) {
            await button(label).click();
            await expect(demo.getByRole('group')).toHaveCount(1);
            await expect(demo.getByRole('group')).toHaveAccessibleName(to + 1 + ' of 3');
            await expect(demo.getByRole('status')).toHaveText(to + 1 + ' / 3');
            await expect(demo.getByRole('status')).toHaveCSS('direction', 'ltr');
            await expect(slides.nth(from)).toHaveAttribute('inert', '');
            await moved(slides.nth(to), 'animation', to === 0 ? 2 : 1);
            await moved(slides.nth(from), 'translate');
            await settle(demo);
            assert.equal((await button('Next').boundingBox()).y, controlsY);
            const end = await slides.nth(from).evaluate((el) => parseFloat(getComputedStyle(el).translate));
            assert.equal(Math.sign(end), Math.sign(from - to) * (dir === 'ltr' ? 1 : -1));
            await expect(slides.nth(from)).toBeHidden();
          }
        }
      },
    );

    await t.test('values update immediately while progress and chart bars ease into place', async () => {
      await visit('progress');
      const line = demo.getByRole('progressbar', { name: 'Upload' });
      const ring = demo.getByRole('progressbar', { name: 'Indexing' });
      const pending = demo.getByRole('progressbar', { name: 'Connecting' });
      await expect(pending).not.toHaveAttribute('value');
      await expect(pending).not.toHaveCSS('animation-name', 'none');
      await settle(demo);
      await button('Advance').click();
      await expect(line).toHaveJSProperty('value', 60);
      await expect(ring).toHaveAttribute('aria-valuenow', '60');
      await moved(line, 'background-size', 2);
      await moved(ring.locator('circle').last(), 'stroke-dasharray', 2);
      await expect(line).toHaveCSS('background-size', '60% 100%');
      await visit('chart');
      const bars = demo.locator('dd [aria-hidden] > span');
      await moved(bars.first(), '--iu-chart-delta');
      await settle(demo);
      await button('Forecast').click();
      await moved(bars.last(), '--iu-chart-delta', 2);
      await settle(demo);
      for (const dir of ['ltr', 'rtl']) {
        await demo.evaluate((el, direction) => {
          el.dir = direction;
        }, dir);
        await expect(demo.getByText('-2', { exact: true })).toHaveCSS('direction', 'ltr');
        const [positive, negative] = await bars.evaluateAll(
          (elements, direction) =>
            elements.map((el, index) => {
              const rect = el.getBoundingClientRect();
              return (direction === 'rtl') === (index === 1) ? rect.left : rect.right;
            }),
          dir,
        );
        assert.ok(Math.abs(positive - negative) < 1, dir);
      }
      await visit('meter');
      await demo.getByRole('slider').press('End');
      await expect(demo.getByRole('meter')).toHaveJSProperty('value', 100);
    });

    await t.test('zoom eases but pan tracks the pointer immediately', async () => {
      await visit('image-viewer');
      await button('Open gallery').click();
      await settle(demo);
      await button('Zoom in').click();
      const image = demo.getByRole('img');
      await expect(image).toHaveJSProperty('draggable', false);
      await moved(image, 'scale');
      await expect(image).toHaveCSS('scale', '1.5');
      const rect = await demo.getByRole('group', { name: 'Image viewport' }).boundingBox();
      const x = Math.round(rect.x + rect.width / 2),
        y = Math.round(rect.y + rect.height / 2);
      await page.mouse.move(x, y);
      await page.mouse.down();
      try {
        await page.mouse.move(x + 32, y + 12);
        assert.deepEqual(
          await image.evaluate((el) => [
            getComputedStyle(el).translate,
            el.getAnimations().map((animation) => animation.transitionProperty),
          ]),
          ['32px 12px', []],
        );
      } finally {
        await page.mouse.up();
      }
      await button('Next').click();
      await expect(image).toHaveAccessibleName(
        'A red train crosses a high bridge against a pink evening sky.',
      );
      await moved(image, 'opacity');
      await expect(image).toHaveCSS('scale', '1');
      await page.keyboard.press('Escape');
    });

    await t.test('only the running operation loops and completed tasks expand on request', async () => {
      await visit('chat-tool-calls');
      const active = demo.locator('[data-state=running]');
      await expect(active).toHaveCount(1);
      await settle(demo);
      const loops = () =>
        demo.evaluate((el) =>
          el
            .getAnimations({ subtree: true })
            .filter((a) => a.effect?.getComputedTiming().iterations === Infinity)
            .map((a) => a.effect.target.closest('[data-state]')?.dataset.state),
        );
      assert.deepEqual(await loops(), ['running']);
      await button('4 tasks completed').click();
      await expect(demo.getByText('Embed fonts')).toBeVisible();
      await button('Cancel').click();
      assert.deepEqual(await loops(), []);
    });

    await t.test('completion feedback stays on the icon', async () => {
      await visit('rating');
      const rating = demo.getByRole('radio').last();
      const bounds = await rating.boundingBox();
      await rating.click();
      await moved(rating.locator('svg'), 'animation');
      assert.deepEqual(await rating.boundingBox(), bounds);
      await visit('chat-message');
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } });
      });
      await button('Copy').click();
      await moved(button('Copy').locator('svg'), 'animation');
      await expect(demo.getByText('Copied').first()).toBeAttached();
    });

    await t.test('revealing fields keeps focus and respects the current edit', async () => {
      await visit('editable');
      await button('Rename New project').press('Enter');
      const input = demo.getByRole('textbox', { name: 'Rename' });
      await expect(input).toBeFocused();
      await moved(input.locator('../..'), 'opacity');
      await input.fill('Trip');
      await input.press('Enter');
      await expect(button('Rename Trip')).toBeFocused();

      await visit('cascader');
      const first = demo.getByLabel('Folder 1');
      await first.focus();
      await first.selectOption('work');
      const second = demo.getByLabel('Folder 2');
      await moved(second.locator('..'), 'translate');
      await expect(first).toBeFocused();
      await second.selectOption('reports');
      await first.selectOption('home');
      await expect(second).toHaveCount(0);
    });

    await t.test('transfers reveal moved options without shifting the actions or losing focus', async () => {
      await visit('transfer-list');
      const available = demo.getByRole('listbox', { name: 'Available' });
      const chosen = demo.getByRole('listbox', { name: 'Chosen' });
      const bounds = () =>
        button('Add').evaluate((el) => [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]);
      const checkArrival = async (destination) => {
        await expect(destination).toBeFocused();
        const row = destination.getByRole('option', { name: 'Support' });
        await moved(row, 'translate');
        await expect(destination).toHaveAttribute('aria-activedescendant', await row.getAttribute('id'));
      };
      await settle(demo);
      const before = await bounds();
      await available.press('ArrowDown');
      await available.press('Space');
      await button('Add').press('Enter');
      await checkArrival(chosen);
      assert.deepEqual(await bounds(), before);
      await chosen.press('Space');
      await button('Remove').press('Enter');
      await checkArrival(available);
      assert.deepEqual(await bounds(), before);
      await expect(available.getByRole('option', { name: 'Legal' })).toHaveAttribute('aria-disabled', 'true');
    });

    await t.test('calendar, tree and table motion follows the user action', async () => {
      await visit('calendar');
      await settle(demo);
      const month = demo.getByRole('rowgroup');
      const day = demo.locator('[role=gridcell][tabindex="0"]');
      await day.press('ArrowRight');
      await expect(day).toBeFocused();
      assert.deepEqual(await month.evaluate((el) => el.getAnimations().map((a) => a.transitionProperty)), []);
      await day.press('PageDown');
      await expect(day).toBeFocused();
      await moved(month, 'opacity');

      await visit('tree-view');
      const work = demo.getByRole('treeitem', { name: 'Work' });
      await work.press('ArrowLeft');
      await expect(demo.getByRole('treeitem')).toHaveCount(2);
      await settle(work);
      await work.press('ArrowRight');
      await moved(work.locator('[data-expand]'), 'transform');
      await moved(demo.getByRole('treeitem', { name: 'Reports' }), 'translate');
      await expect(work).toBeFocused();

      await visit('data-table');
      const name = button('Name');
      await name.click();
      await name.click();
      await moved(name.locator('svg'), 'transform');
      await demo.locator('tbody tr').first().click();
      await moved(demo.getByRole('group', { name: 'Selection actions' }), 'translate');
    });

    await t.test('inserted suggestions, files and chat messages enter once', async () => {
      await visit('mentions');
      const field = demo.getByRole('textbox');
      await field.fill('@');
      const suggestions = demo.getByRole('listbox');
      await moved(suggestions, 'translate');
      await settle(suggestions);
      await field.fill('@jo');
      await expect(demo.getByRole('option')).toHaveAccessibleName('최종찬 @jongchan');
      assert.equal(await suggestions.evaluate((el) => el.getAnimations().length), 0);
      await visit('file-upload');
      await demo.locator('input[type=file]').setInputFiles({
        name: 'draft.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Sample'),
      });
      await moved(button('Remove draft.txt').locator('..'), 'translate');
      await visit('chat-layout');
      const message = demo.getByRole('textbox', { name: 'Message' });
      await message.fill('First reply');
      await message.press('Enter');
      await moved(demo.getByRole('article', { name: 'You' }), 'translate');
    });

    await t.test(
      'mobile navigation closes to keyboard input immediately and restores the desktop sidebar',
      async () => {
        await visit('chat-message');
        const menu = page.getByRole('button', { name: 'Documentation', exact: true });
        const nav = page.locator('#docs-navigation');
        const layout = page.locator('.layout');
        await menu.click();
        await moved(layout, 'grid-template-rows');
        await settle(layout);
        await expect(nav.locator('[aria-current=page]')).toBeInViewport();
        await page.getByLabel('Search documentation').press('Escape');
        await expect(menu).toBeFocused();
        await expect(nav).toHaveJSProperty('inert', true);
        await moved(layout, 'grid-template-rows', 2);
        await page.setViewportSize({ width: 1120, height: 816 });
        await expect(nav).toHaveJSProperty('inert', false);
        await expect(nav.getByRole('searchbox')).toBeVisible();
        await page.setViewportSize({ width: 390, height: 816 });
        await expect(nav).toHaveJSProperty('inert', true);
      },
    );

    await t.test('moving selection marks leave their labels in place', async () => {
      for (const [slug, role, name] of [
        ['switch', 'switch', 'Live updates'],
        ['checkbox', 'checkbox', 'SMS'],
        ['radio', 'radio', /Express/],
      ]) {
        await visit(slug);
        const mark = demo.getByRole(role, { name });
        const label = mark.locator('..');
        const original = await label.boundingBox();
        await mark.press('Space');
        await expect(mark).toBeChecked();
        await moved(mark, 'transform');
        await settle(label);
        assert.deepEqual(await label.boundingBox(), original);
      }
    });

    await t.test(
      'loading keeps button dimensions and name, and a live preference change stops the spinner',
      async () => {
        await page.goto(server.resolvedUrls.local[0] + '#/components/button');
        const save = page.getByRole('button', { name: 'Save changes', exact: true });
        const size = () => save.evaluate((el) => [el.offsetWidth, el.offsetHeight]);
        const animation = () => save.evaluate((el) => getComputedStyle(el, '::after').animationName);
        const before = await size();
        await save.click();
        await expect(save).toBeDisabled();
        await expect(save).toHaveAttribute('aria-busy', 'true');
        await expect(save).toHaveAccessibleName('Save changes');
        assert.deepEqual(await size(), before);
        assert.notEqual(await animation(), 'none');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect.poll(animation).toBe('none');
        await expect(save).toBeEnabled();
        await expect(save).not.toHaveAttribute('aria-busy');
        assert.deepEqual(await size(), before);
        await page.getByRole('button', { name: 'Dismiss confirmation' }).click();
        await expect(page.getByText('Saved', { exact: true })).toHaveCount(0);
      },
    );

    await t.test('reduced motion skips transitions and looping indicators', async () => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const [slug, trigger] of [
        ['drawer', 'Show filters'],
        ['collapsible', 'Details'],
        ['popover', 'Shortcuts'],
        ['speed-dial', 'Actions'],
        ['tour', 'Start tour'],
        ['editable', 'Rename New project'],
        ['indicator'],
        ['transfer-list'],
        ['loading-overlay', 'Loading'],
        ['skeleton'],
        ['spinner'],
        ['carousel', 'Next'],
        ['stepper', '3. Delivery'],
        ['progress', 'Advance'],
        ['chart', 'Forecast'],
        ['calendar', 'Next'],
        ['floating-panel', 'Open inspector'],
        ['dock-layout', 'Pane 1 actions'],
        ['status-dot', 'Disconnect'],
        ['chat-message'],
        ['chat-tool-calls'],
        ['chat-composer'],
        ['switch'],
        ['checkbox'],
        ['radio'],
      ]) {
        await visit(slug);
        if (slug === 'switch' || slug === 'checkbox' || slug === 'radio') {
          await demo.locator('input:enabled:not(:checked)').first().press('Space');
        }
        if (trigger) await button(trigger).click();
        if (slug === 'dock-layout') {
          await page.getByRole('menuitem', { name: 'Float tab', exact: true }).click();
          await expect(demo.locator('[data-pane][data-floating]')).toBeVisible();
        }
        assert.deepEqual(
          await demo.evaluate((el) =>
            el.getAnimations({ subtree: true }).map((a) => a.animationName || a.transitionProperty),
          ),
          [],
          slug,
        );
        if (slug === 'drawer' || slug === 'popover') await page.keyboard.press('Escape');
      }
    });
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
