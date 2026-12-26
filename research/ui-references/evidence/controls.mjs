// Compare the visible control, not its surrounding field, label or hit target.
import assert from 'node:assert/strict';
import { collect, demo } from './demos.mjs';
import { filmstrip, saveFrames } from './frames.mjs';

const check = {
  // The first box controls all channels. Its mixed state changes with this option.
  iu: 'label:nth-of-type(2) input[type=checkbox]',
  primer: 'input[type=checkbox]',
  shadcn: '[data-slot=checkbox]',
  chakra: '[data-part=control]',
  mantine: '.mantine-Checkbox-input',
  hero: '[data-slot=checkbox-control]',
  seed: '.seed-checkmark__root',
  toss: 'label[role=checkbox]',
  daisy: 'input.checkbox',
  kobalte: '[class*=_checkbox__control_]',
};
const toggle = {
  iu: 'input[role=switch]',
  primer: 'button',
  shadcn: '[data-slot=switch]',
  chakra: '[data-part=control]',
  mantine: '.mantine-Switch-track',
  hero: '[data-slot=switch-control]',
  seed: '.seed-switchmark__root',
  toss: 'label[role=switch]',
  daisy: 'input.toggle',
  kobalte: '[class*=_switch__control_]',
};
// Each selector identifies a text label in this particular example. Several
// demos contain a standalone mark with no adjacent text to test.
const labels = {
  iu: ['label:nth-of-type(2) span', 'label span'],
  primer: ['label', '#default-toggle-label'],
  shadcn: ['label', 'label'],
  chakra: ['[data-part=label]', '[data-part=label]'],
  mantine: ['.mantine-Checkbox-label', '.mantine-Switch-label'],
  hero: ['label', 'label'],
  seed: ['.seed-checkbox__label'],
  kobalte: ['label', 'label'],
};
const cases = [];
for (const [key, selector] of Object.entries(check))
  cases.push({ ...demo('Checkbox', key), selector, label: labels[key]?.[0] });
for (const [key, selector] of Object.entries(toggle))
  cases.push({ ...demo('Switch', key), selector, label: labels[key]?.[1] });
for (const key of ['iu', 'primer', 'shadcn', 'chakra', 'mantine', 'hero', 'daisy']) {
  cases.push({
    ...demo('Input', key, key === 'mantine' ? '/core/input/' : ''),
    selector: key === 'primer' ? '.TextInput-wrapper' : 'input',
  });
}
for (const key of ['iu', 'primer', 'shadcn', 'chakra', 'mantine', 'seed', 'kobalte', 'daisy']) {
  const slug = ['shadcn', 'chakra', 'mantine'].includes(key) ? '/native-select' : '';
  const selector =
    key === 'primer' ? 'span:has(> select)' : ['seed', 'kobalte', 'iu'].includes(key) ? 'button' : 'select';
  cases.push({ ...demo('Select', key, slug), selector });
}
// Only examples with selectable panels, excluding static tab markup.
for (const key of ['iu', 'primer', 'shadcn', 'chakra', 'mantine', 'seed', 'kobalte', 'toss']) {
  cases.push({ ...demo('Tabs', key), selector: '[role=tab]' });
}

const css = [
  'color',
  'backgroundColor',
  'backgroundImage',
  'outlineColor',
  'outlineWidth',
  'boxShadow',
  'borderTopColor',
  'borderBottomColor',
  'fontWeight',
];
async function inspect(el) {
  return el.evaluate((node, keys) => {
    const style = getComputedStyle(node);
    return {
      width: node.offsetWidth,
      height: node.offsetHeight,
      shadow: Number(style.boxShadow !== 'none'),
      gradient: Number(style.backgroundImage.includes('gradient(')),
      paint: Object.fromEntries(keys.map((k) => [k, style[k]])),
    };
  }, css);
}

async function measureLabel(page, root, selector, box, state) {
  const text = await root
    .locator(selector)
    .first()
    .evaluate((node) => {
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const t = walker.currentNode;
        if (!t.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        const rect = range.getBoundingClientRect();
        if (rect.width < 6 || rect.height < 6) continue;
        const x = rect.x + rect.width / 2,
          y = rect.y + rect.height / 2;
        const target = document.elementFromPoint(x, y);
        // Mantine extends the actual input over the entire label.
        const overlay = target?.matches('input[type=checkbox]') && node.closest('label')?.contains(target);
        if (!target || target.closest('a,button') || (!node.contains(target) && !overlay)) continue;
        return {
          x,
          y,
          left: rect.left,
          right: rect.right,
          font: parseFloat(getComputedStyle(t.parentElement).fontSize),
        };
      }
    });
  assert(text, 'Check the visible label');
  const gap = Math.max(text.left - (box.x + box.width), box.x - text.right);
  assert(gap >= -1 && Math.abs(text.y - box.y - box.height / 2) < 10, 'Label and mark should share a row');
  const start = await state();
  await page.mouse.click(text.x, text.y);
  await page.waitForTimeout(750);
  return [
    Math.round(gap * 10) / 10,
    text.font,
    Number(JSON.stringify(start) !== JSON.stringify(await state())),
  ];
}

async function interact(page, root, spec, checkLabel = false) {
  const { component, selector, label } = spec;
  const mark = root.locator(selector).filter({ visible: true }).first();
  const field = ['Input', 'Select'].includes(component);
  const tabs = component === 'Tabs';
  const container = tabs ? root.locator('[role=tablist]').first() : mark;
  const state = async () =>
    root.evaluate((area) =>
      [...area.querySelectorAll('input[type=checkbox], [aria-checked], [aria-pressed], [role=tab]')].map(
        (el) =>
          el.matches('input')
            ? el.checked
            : (el.getAttribute('aria-checked') ??
              el.getAttribute('aria-pressed') ??
              el.getAttribute('aria-selected')),
      ),
    );
  await mark.waitFor();
  const box = await mark.boundingBox();
  assert(box.width >= 10 && box.height >= 10, 'Check the marker selector');
  const snapshot = checkLabel && !field && !tabs && (await filmstrip(page, mark, spec, 3));
  let checked;
  if (snapshot) {
    const value = (await state())[spec.key === 'iu' && component === 'Checkbox' ? 1 : 0];
    assert(['true', 'false'].includes(String(value)), 'Check the example state');
    checked = String(value) === 'true';
    await snapshot(checked ? 'on' : 'off');
  }
  if (!field && !tabs) {
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    assert(
      await root.evaluate((node, [x, y]) => node.contains(document.elementFromPoint(x, y)), [x, y]),
      'Control obscured',
    );
    await page.mouse.move(x, y);
    await page.waitForTimeout(450);
  }
  if (tabs) {
    assert.equal(await mark.getAttribute('aria-selected'), 'true', 'First tab should start selected');
    await mark.focus();
    await page.waitForTimeout(450);
  }
  const before = await inspect(mark);
  const start = await state();
  await container.evaluate((node) => {
    node._effects = [];
    node.addEventListener('transitionrun', (e) => node._effects.push(e.propertyName));
    node.addEventListener('animationstart', () => node._effects.push('keyframes'));
  });
  let action = 'click';
  if (field) {
    action = 'focus';
    const input = root.locator('input,select,button').filter({ visible: true }).first();
    await input.focus();
    assert(await input.evaluate((el) => el.matches(':focus')), 'Focus did not reach the control');
  } else if (tabs) {
    action = 'ArrowRight';
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(360);
    if ((await mark.getAttribute('aria-selected')) === 'true') {
      const second = root.locator(selector).nth(1);
      if (await second.evaluate((el) => el.matches(':focus'))) {
        await page.keyboard.press('Enter');
        action = 'ArrowRight+Enter';
      } else {
        await second.click();
        action = 'click';
      }
    }
  } else {
    await page.mouse.down();
    await page.mouse.up();
  }
  await page.waitForTimeout(750);
  const after = await inspect(mark);
  const changed = field || JSON.stringify(start) !== JSON.stringify(await state());
  const effects = await container.evaluate((node) => [...new Set(node._effects)].sort().join(',') || '—');
  const paint = css.filter((k) => before.paint[k] !== after.paint[k]).join(',') || '—';
  if (snapshot) {
    assert(changed, 'Sample did not toggle');
    await page.mouse.move(0, 0);
    await page.waitForTimeout(500);
    await snapshot(checked ? 'off' : 'on');
  }
  const caption =
    label && checkLabel
      ? await measureLabel(page, root, label, await mark.boundingBox(), state)
      : ['—', '—', '—'];
  return {
    before,
    action,
    changed,
    paint,
    effects,
    dw: after.width - before.width,
    dh: after.height - before.height,
    caption,
  };
}
await collect(
  'controls.tsv',
  [
    'width',
    'height',
    'shadow',
    'gradient',
    'action',
    'stateChanged',
    'deltaWidth',
    'deltaHeight',
    'changes',
    'motion',
    'reduced',
    'labelGap',
    'labelFont',
    'labelToggles',
  ],
  cases,
  async (page, root, spec) => {
    const normal = await interact(page, root, spec, true);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await root.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800);
    const reduced = await interact(page, root, spec);
    assert.equal(normal.changed, reduced.changed);
    assert.equal(normal.action, reduced.action);
    const m = normal.before;
    return [
      m.width,
      m.height,
      m.shadow,
      m.gradient,
      normal.action,
      Number(normal.changed),
      normal.dw,
      normal.dh,
      normal.paint,
      normal.effects,
      reduced.effects,
      ...normal.caption,
    ];
  },
);
saveFrames('controls');
