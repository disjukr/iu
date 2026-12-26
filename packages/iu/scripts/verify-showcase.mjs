import { expect } from '@playwright/test';
export async function verifyShowcase(page, url) {
  const demo = page.locator('#showcase');
  const visit = async (name) => {
    await page.goto(new URL('showcase.html?' + name, url).href);
    await expect(demo).toBeVisible();
  };
  page.setDefaultTimeout(3500);
  await page.goto(new URL('examples.html', url).href);
  await expect(page.locator('html')).toHaveAttribute('data-reused', 'true');
  await expect(page.locator('[data-example="Image"] img')).toHaveCSS('opacity', '1');
  const cropper = page.locator('[data-example="ImageCropper"]');
  await cropper.getByRole('button', { name: 'Apply crop' }).click();
  await expect(cropper.locator('output').last()).toHaveText('480 × 480 px · x 240, y 60');
  await expect(cropper.getByRole('img', { name: 'Cropped preview' })).toHaveAttribute(
    'viewBox',
    '240 60 480 480',
  );
  const hydrated = page.locator('[data-example="Tabs"]');
  await hydrated.getByRole('tab').last().click();
  await expect(
    hydrated.getByRole('tabpanel').getByRole('switch', { name: 'Two-step sign-in' }),
  ).toBeChecked();
  await visit('Tabs');
  await demo.getByRole('tab').first().press('ArrowRight');
  await expect(demo.getByRole('tab').last()).toBeFocused();
  await expect(demo.getByRole('tabpanel').getByRole('switch', { name: 'Two-step sign-in' })).toBeChecked();
  const get = (name) => demo.getByRole('button', { name, exact: true });
  const key = (k) => page.keyboard.press(k);
  const text = demo.getByRole('textbox');
  await demo.evaluate((el) => (el.dir = 'rtl'));
  await key('ArrowRight');
  await expect(demo.getByRole('tab').first()).toBeFocused();
  await visit('Accordion');
  await expect(get('Security').locator('svg')).toHaveAttribute('aria-hidden', 'true');
  await get('Security').press('Enter');
  await expect(demo.getByRole('region')).toHaveCount(2);
  await key('ArrowUp');
  await expect(get('Profile')).toBeFocused();
  await visit('Collapsible');
  const details = get('Details');
  const row = await demo.boundingBox();
  await details.click({ position: { x: row.width - 8, y: 12 } });
  await expect(details).toHaveAttribute('aria-expanded', 'true');
  await expect(demo.getByText('Last updated on Monday.')).toBeVisible();
  await details.press('Space');
  await expect(demo.getByText('Last updated on Monday.')).toBeHidden();
  await visit('Chart');
  await demo.evaluate(async (el) => {
    await Promise.allSettled(el.getAnimations({ subtree: true }).map((animation) => animation.finished));
  });
  for (const direction of ['ltr', 'rtl']) {
    await demo.evaluate((el, dir) => (el.dir = dir), direction);
    const [april, may, june] = await demo
      .locator('dd [aria-hidden] > span')
      .evaluateAll((bars) => bars.map((bar) => bar.getBoundingClientRect().toJSON()));
    const [start, end] = direction === 'ltr' ? ['left', 'right'] : ['right', 'left'];
    expect(april.width).toBeGreaterThan(0);
    expect(Math.abs(april[start] - may[end])).toBeLessThan(1);
    expect(Math.abs(april[start] - june[start])).toBeLessThan(1);
    expect(Math.abs(april.width - may.width * 3)).toBeLessThan(1);
    expect(Math.abs(june.width - may.width * 2)).toBeLessThan(1);
  }
  await visit('Dialog');
  await get('Edit members').click();
  await expect(demo.getByRole('searchbox', { name: 'Search people' })).toBeFocused();
  await expect(get('Close')).toBeVisible();
  await key('Escape');
  await expect(get('Edit members')).toBeFocused();
  await visit('AlertDialog');
  await get('Archive').click();
  await key('Escape');
  await expect(demo.getByRole('alertdialog')).toBeVisible();
  await expect(get('Cancel')).toBeFocused();
  await get('Archive project').click();
  await expect(demo.locator('output')).toHaveText('Archived');
  await visit('Popover');
  await get('Shortcuts').click();
  await expect(demo.getByRole('link')).toBeFocused();
  await key('Escape');
  await expect(get('Shortcuts')).toBeFocused();
  await visit('MenuButton');
  await get('Actions').press('ArrowDown');
  await expect(demo.getByRole('menuitem').first()).toBeFocused();
  await key('End');
  await key('Enter');
  await expect(demo.locator('output')).toHaveText('Archived');
  await visit('ContextMenu');
  await demo.getByRole('group').press('Shift+F10');
  await expect(demo.getByRole('menu')).toBeVisible();
  await key('Escape');
  await visit('CommandPalette');
  await get('Find command').click();
  const commands = demo.getByRole('combobox', { name: 'Find command' });
  await expect(commands).toBeFocused();
  await commands.fill('ren');
  await key('Enter');
  await expect(demo.getByRole('textbox', { name: 'Document name' })).toHaveValue('Field notes');
  await expect(get('Find command')).toBeFocused();
  await visit('FocusTrap');
  await get('Start editing').click();
  await expect(text).toBeFocused();
  await key('Shift+Tab');
  await expect(get('Finish')).toBeFocused();
  await key('Enter');
  await expect(get('Start editing')).toBeFocused();
  await visit('Portal');
  await get('Toggle portal').click();
  await expect(page.locator('body > div').last()).toContainText('Rendered outside');
  await expect(demo).not.toContainText('Rendered outside');
  await visit('Editable');
  await get('Rename New project').click();
  await text.fill('Changed');
  await key('Escape');
  await expect(get('Rename New project')).toBeFocused();
  await visit('FileUpload');
  const upload = demo.getByLabel('Attach text files');
  await key('Tab');
  await expect(upload).toBeFocused();
  await expect(demo.locator('label')).toHaveCSS('outline-style', 'solid');
  const [picker] = await Promise.all([page.waitForEvent('filechooser'), upload.press('Enter')]);
  const note = { name: 'note.txt', mimeType: 'text/plain', buffer: Buffer.from('Note') };
  await picker.setFiles(note);
  await expect(get('Remove note.txt')).toBeVisible();
  await get('Remove note.txt').click();
  await expect(get('Remove note.txt')).toHaveCount(0);
  const [reopened] = await Promise.all([
    page.waitForEvent('filechooser'),
    demo.locator('label').click({ position: { x: (await demo.boundingBox()).width - 10, y: 16 } }),
  ]);
  await reopened.setFiles(note);
  await expect(get('Remove note.txt')).toBeVisible();
  await visit('PinInput');
  await text.first().fill('012345');
  await expect(text.last()).toHaveValue('5');
  await expect(demo.locator('output')).toHaveText('Code entered');
  await expect(text.last()).toBeFocused();
  await visit('MaskedField');
  await text.fill('1234567890');
  await expect(text).toHaveValue('123-456-7890');
  await visit('TagsInput');
  await text.fill('Another');
  await key('Enter');
  await expect(get('Remove Another')).toBeVisible();
  await key('Backspace');
  await expect(get('Remove Another')).toHaveCount(0);
  await visit('Select');
  const combo = demo.getByRole('combobox');
  await combo.press('ArrowDown');
  await key('ArrowDown');
  await key('Enter');
  await expect(combo).toHaveText('Research');
  await visit('Combobox');
  await combo.fill('sup');
  await expect(demo.getByRole('option')).toHaveCount(1);
  await key('Enter');
  await expect(demo.locator('output')).toHaveText('Support');
  await visit('Listbox');
  const design = demo.getByRole('option', { name: 'Design' });
  await expect(design).toHaveAttribute('aria-selected', 'false');
  await expect(design).toHaveCSS('outline-style', 'none');
  await expect(design.locator('svg')).toBeHidden();
  await demo.getByRole('listbox').press('End');
  const support = demo.getByRole('option', { name: 'Support' });
  await expect(support).toHaveCSS('outline-style', 'solid');
  await key('Space');
  await expect(demo.getByRole('option', { selected: true })).toHaveText(['Research', 'Support']);
  await key('ArrowUp');
  await expect(support).toHaveCSS('outline-style', 'none');
  await expect(support.locator('svg')).toBeVisible();
  await expect(demo.getByRole('option', { name: 'Legal' })).toHaveCSS('cursor', 'not-allowed');
  await visit('TreeView');
  const treeRows = demo.getByRole('treeitem');
  const offsets = await treeRows.evaluateAll((nodes) =>
    nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(
        Array.from(node.childNodes).find(
          (child) => child.nodeType === Node.TEXT_NODE && child.textContent.trim(),
        ),
      );
      return range.getBoundingClientRect().left;
    }),
  );
  expect(offsets[0]).toEqual(offsets[3]);
  expect(offsets[1]).toBeGreaterThan(offsets[0]);
  await demo.getByRole('treeitem').first().press('ArrowRight');
  await expect(demo.getByRole('treeitem', { name: 'Reports' })).toBeFocused();
  await key('Space');
  await expect(demo.getByRole('treeitem', { selected: true })).toHaveText('Reports');
  await key('ArrowLeft');
  await key('ArrowLeft');
  await expect(demo.getByRole('treeitem')).toHaveCount(2);
  await treeRows.first().locator('[data-expand] svg').click();
  await expect(treeRows).toHaveCount(4);
  await expect(treeRows.first()).toHaveAttribute('aria-selected', 'false');
  await visit('Cascader');
  await combo.first().selectOption('work');
  await expect(combo).toHaveCount(2);
  await visit('DataTable');
  const table = demo.getByRole('table', { name: 'Projects' });
  const project = demo.getByRole('checkbox', { name: 'Select Field notes' });
  const tablePosition = () => table.evaluate((el) => el.getBoundingClientRect().top);
  const top = await tablePosition();
  await table.getByText('Field notes', { exact: true }).click();
  await expect(project).toBeChecked();
  await expect(project).toBeFocused();
  expect(await tablePosition()).toEqual(top);
  await key('Space');
  await expect(project).not.toBeChecked();
  await demo.getByRole('searchbox').fill('Mina');
  await demo.getByRole('checkbox').first().check();
  await expect(demo.getByText('2 selected')).toBeVisible();
  await get('Name').click();
  await expect(demo.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'ascending');
  await get('Name').click();
  await expect(demo.getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'descending');
  await get('Clear selection').click();
  await expect(table.getByRole('checkbox', { checked: true })).toHaveCount(0);
  await visit('InteractiveTable');
  const noteRow = demo.getByRole('checkbox', { name: 'Select Notes' });
  await get('Open').click();
  await expect(noteRow).not.toBeChecked();
  await demo.getByText('Notes', { exact: true }).click();
  await expect(noteRow).toBeChecked();
  await visit('DataGrid');
  const cell = demo.getByRole('gridcell');
  await expect.poll(() => cell.count()).toBeLessThan(40);
  await cell.first().press('Enter');
  await text.fill('Modified');
  await key('Enter');
  await expect(cell.first()).toHaveText('Modified');
  await key('Control+End');
  await expect(cell.last()).toBeFocused();
  await expect(cell.last().locator('..')).toHaveAttribute('aria-rowindex', '1001');
  await visit('Calendar');
  const current = demo.locator('[role=gridcell][tabindex="0"]');
  await current.press('ArrowRight');
  await expect(current).toHaveText('11');
  await expect(current).toBeFocused();
  await key('Enter');
  await key('ArrowRight');
  await key('Enter');
  await expect(demo.getByRole('gridcell', { selected: true })).toHaveCount(2);
  await visit('DatePicker');
  await get('Choose Start date').click();
  await demo.getByRole('gridcell', { name: /June 15,/ }).click();
  await expect(demo.locator('input')).toHaveValue('2026-06-15');
  await visit('ColorPicker');
  await get('#e8590c').click();
  await expect(text).toHaveValue('#e8590c');
  await visit('SignaturePad');
  const canvas = demo.locator('canvas');
  await canvas.click();
  await expect(get('Undo')).toBeEnabled();
  await get('Clear').click();
  await expect(get('Undo')).toBeDisabled();
  await visit('Splitter');
  await demo.getByRole('separator').press('ArrowRight');
  await expect(demo.getByRole('separator')).toHaveAttribute('aria-valuenow', '51');
  await visit('Tour');
  await get('Start tour').click();
  await get('Next').click();
  await get('Finish').click();
  await expect(get('Start tour')).toBeFocused();
  await visit('Skeleton');
  const members = demo.getByRole('list', { name: 'Members' });
  const positions = () =>
    members.getByRole('listitem').evaluateAll((rows) => rows.map((row) => [row.offsetTop, row.offsetHeight]));
  await expect(members).toHaveAttribute('aria-busy', 'true');
  const loadingRows = await positions();
  expect(loadingRows).toHaveLength(5);
  await get('Loading').click();
  await expect(members).toHaveAttribute('aria-busy', 'false');
  await expect(members).toContainText('Mina Park');
  expect(await positions()).toEqual(loadingRows);
  const response = Promise.withResolvers();
  await page.route('**/delayed.svg', async (route) => {
    await response.promise;
    await route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"/>',
    });
  });
  await page.goto(new URL('showcase.html?DelayedImage', url).href, { waitUntil: 'domcontentloaded' });
  const below = demo.getByText('Below the preview');
  const preview = demo.getByRole('img', { name: 'Landscape' });
  await expect(preview).toHaveAttribute('data-ref', 'ready');
  await expect(demo.getByText('Loading preview')).toBeVisible();
  const beforeLoad = await below.boundingBox();
  response.resolve();
  await expect(demo.getByText('Loading preview')).toHaveCount(0);
  await expect(preview).toHaveCSS('opacity', '1');
  expect(await below.boundingBox()).toEqual(beforeLoad);
  await page.unroute('**/delayed.svg');
  await visit('PortraitCrop');
  await get('Apply crop').click();
  expect(JSON.parse(await page.locator('body').getAttribute('data-crop'))).toEqual({
    x: 30,
    y: 330,
    width: 240,
    height: 240,
  });
  await visit('Image');
  const simulateError = get('Simulate error');
  const belowImage = await simulateError.boundingBox();
  await simulateError.click();
  await expect(demo.getByText('Preview unavailable')).toBeVisible();
  expect(await simulateError.boundingBox()).toEqual(belowImage);
  await simulateError.click();
  await expect(demo.locator('img')).toHaveCSS('opacity', '1');
  expect(await simulateError.boundingBox()).toEqual(belowImage);
  await page.mouse.move(1, page.viewportSize().height - 1);
  await visit('Slideshow');
  await expect(demo.getByRole('status')).toHaveText('2 / 3');
  await get('Pause slideshow').press('Enter');
  await expect(get('Play slideshow')).toBeVisible();
  await get('Play slideshow').press('Enter');
  await expect(get('Pause slideshow')).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(get('Pause slideshow')).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(get('Play slideshow')).toBeVisible();
  await get('Play slideshow').press('Enter');
  await get('Next').focus();
  await expect(get('Play slideshow')).toBeVisible();
  await visit('ImageViewer');
  await get('Open gallery').click();
  await get('Zoom in').click();
  await expect(demo.getByText('150%', { exact: true })).toBeVisible();
  await get('Next').click();
  await expect(demo.getByRole('img')).toHaveAttribute(
    'alt',
    'A red train crosses a high bridge against a pink evening sky.',
  );
  await visit('ChatComposer');
  await text.fill('Hello');
  await key('Enter');
  await expect(demo.locator('output')).toHaveText('Hello');
  await expect(text).toHaveValue('');
  await visit('Controlled');
  await get('Controlled').click();
  await expect(get('Controlled')).toHaveAttribute('aria-pressed', 'false');
  await expect(demo.locator('img,script')).toHaveCount(0);
  await expect(demo.getByRole('link')).toHaveCount(1);
  await text.fill('rejected');
  await expect(text).toHaveValue('unchanged');
}
