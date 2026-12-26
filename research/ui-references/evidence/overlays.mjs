import assert from 'node:assert/strict';
import { collect, demo } from './demos.mjs';

const cases = [];
for (const key of ['iu', 'primer', 'shadcn', 'mantine', 'chakra', 'kobalte', 'seed', 'daisy']) {
  cases.push(demo('Dialog', key, key === 'mantine' ? '/modal/' : ''));
}
// Exclude always-open illustrations, mobile tap tooltips and pseudo-element-only examples.
for (const key of ['iu', 'shadcn', 'mantine', 'chakra', 'kobalte']) cases.push(demo('Popover', key));
for (const key of ['iu', 'primer', 'shadcn', 'mantine', 'chakra', 'kobalte'])
  cases.push(demo('Tooltip', key));
const columns = [
  'action',
  'width',
  'height',
  'shadow',
  'blur',
  'triggerShift',
  'focusInside',
  'escapeClosed',
  'focusOnTrigger',
];

await collect('overlays.tsv', columns, cases, async (page, root, { component, key }) => {
  const tip = component === 'Tooltip';
  const trigger = root.locator('button').filter({ visible: true }).first();
  const selector =
    key === 'daisy'
      ? 'dialog[open] .modal-box'
      : tip
        ? '[role=tooltip], [data-slot=tooltip-content], [data-scope=tooltip][data-part=content]'
        : '[role=dialog], [role=alertdialog], dialog[open]';
  // A visually hidden copy for assistive technology is not the painted surface.
  const panel = page.locator(selector).filter({ visible: true }).last();
  async function visible() {
    return panel.evaluateAll((nodes) =>
      nodes.some((el) => {
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < innerHeight && Number(s.opacity) > 0;
      }),
    );
  }
  if (!tip) await trigger.focus();
  const start = await trigger.boundingBox();
  assert(!(await visible()), 'Panel already visible');
  if (tip) await trigger.hover();
  else await page.keyboard.press('Enter');
  await page.waitForTimeout(tip ? 1450 : 900);
  assert(await visible(), 'Expected a visible panel in the viewport');
  const surface = await panel.evaluate((el) => {
    const style = getComputedStyle(el);
    const parent = el.closest('dialog,[role=dialog],[role=alertdialog]') ?? el;
    return {
      width: el.offsetWidth,
      height: el.offsetHeight,
      shadow: Number(style.boxShadow !== 'none'),
      blur: Number(style.backdropFilter.includes('blur(')),
      inside: Number(parent.contains(document.activeElement)),
    };
  });
  const end = await trigger.boundingBox();
  assert(start && end && surface.width > 8 && surface.height > 8, 'Missing trigger or panel');
  const shift = Math.max(Math.abs(start.x - end.x), Math.abs(start.y - end.y));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(850);
  const closed = !(await visible());
  const returned = await trigger.evaluate((el) => document.activeElement === el);
  return [
    tip ? 'hover' : 'Enter',
    surface.width,
    surface.height,
    surface.shadow,
    surface.blur,
    Math.round(shift * 10) / 10,
    tip ? '—' : surface.inside,
    Number(closed),
    tip ? '—' : Number(returned),
  ];
});
