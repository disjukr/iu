import { danger, frost, hover, ink, lift, pressed, quiet, rule, selection } from './material.js';
import { rtlStyle } from './direction.js';
import { createGlobalVar, style, globalStyle } from '@vanilla-extract/css';
import { vars, focusRing } from './root.css.js';
import { colors } from './tokens.js';
import { alpha } from './color.js';
import { input, paddings } from './input.css.js';
import { allowed, fade, feedback, quick, spin, standard } from './motion.css.js';
const { text, surface, focus } = vars.color;
export const line = rule;
export const tint = selection;
export const muted = style({ color: quiet, fontSize: '.875em' });
export const error = style([fade, { color: danger, fontSize: '.875em' }]);
export const row = style({
  display: 'flex',
  gap: '.5em',
  alignItems: 'center',
  flexWrap: 'wrap',
  minInlineSize: 0,
});
export const stack = style({ display: 'flex', flexDirection: 'column', gap: '.625em', minInlineSize: 0 });
export const toolCall = style({
  display: 'grid',
  overflowWrap: 'anywhere',
  selectors: { '& + &': { borderBlockStart: line, paddingBlockStart: '.625em' } },
});
export const panel = style({
  boxSizing: 'border-box',
  padding: '1em',
  border: line,
  borderRadius: vars.glass.radius,
  backgroundColor: surface,
  color: text,
  overflowWrap: 'anywhere',
  minInlineSize: 0,
  maxInlineSize: '100%',
});
export const message = style([panel, { paddingBlock: '.75em' }]);
// Only newly mounted messages at the end enter. Prepending history and
// streaming more text into the same message should keep the log still.
globalStyle(`${message}:last-child`, {
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, translate ${standard}`,
      '@starting-style': { opacity: 0, translate: '0 .25em' },
    },
  },
});
export const control = style([input, paddings.normal, { minInlineSize: 0, accentColor: focus }]);
export const item = style([
  focusRing,
  {
    display: 'inline-flex',
    boxSizing: 'border-box',
    alignItems: 'center',
    gap: '.5em',
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '.45em',
    textAlign: 'start',
    font: 'inherit',
    color: text,
    cursor: 'pointer',
    padding: '.375em .625em',
    maxInlineSize: '100%',
    lineHeight: 1.375,
    touchAction: 'manipulation',
    minBlockSize: '2.25em',
    overflowWrap: 'anywhere',
    '@media': { [allowed]: { transition: feedback } },
    selectors: {
      '&:where(:hover:not(:disabled, [aria-disabled=true]))': { backgroundColor: hover },
      '&:where(:active:not(:disabled, [aria-disabled=true]))': { backgroundColor: pressed },
      '&:is([aria-pressed=true],[aria-selected=true],[aria-checked=true],[aria-current],[data-active=true])':
        { backgroundColor: tint, color: text, '@media': { '(forced-colors: active)': { borderColor: 'Highlight' } } },
      '&:is(:disabled, [aria-disabled=true])': { cursor: 'not-allowed', opacity: 0.5 },
    },
  },
]);
// Use the selected button as the sizing and positioning reference, even for
// wrapped or vertical rows. Other browsers keep the item's own highlight.
export const anchorSupport = '(anchor-scope: --iu-choice) and (left: anchor(left)) and (width: anchor-size(width))';
const chosen = ':is([aria-selected=true],[aria-checked=true],[aria-pressed=true],[aria-current])';
export const choices = style({
  '@supports': {
    [anchorSupport]: {
      position: 'relative',
      isolation: 'isolate',
      anchorScope: '--iu-choice',
      selectors: {
        '&::after': {
          content: '""',
          position: 'absolute',
          positionAnchor: '--iu-choice',
          transformOrigin: 'top left',
          pointerEvents: 'none',
          zIndex: -1,
          left: 'anchor(left)',
          top: 'anchor(top)',
          width: 'anchor-size(width, 0px)',
          height: 'anchor-size(height, 0px)',
          borderRadius: '.45em',
          backgroundColor: pressed,
          boxShadow: `inset 0 0 0 1px ${ink(9)}`,
        },
      },
      '@media': {
        [allowed]: {
          selectors: {
            '&::after': {
              transition: `left ${standard}, top ${standard}, width ${standard}, height ${standard}`,
            },
          },
        },
      },
    },
  },
});
globalStyle(`${choices} > :is(button, a)${chosen}, ${choices} > li > button${chosen}`, {
  '@supports': {
    [anchorSupport]: {
      anchorName: '--iu-choice',
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
  },
});
export const treeExpander = style({
  display: 'grid',
  placeItems: 'center',
  flexShrink: 0,
  inlineSize: '1.75em',
  blockSize: '1.75em',
  '@media': { [allowed]: { transition: `transform ${standard}` } },
  selectors: {
    '[aria-expanded=true] > &': { transform: 'rotate(90deg)' },
  },
});
rtlStyle(`[aria-expanded=false] > ${treeExpander}`, { transform: 'rotate(180deg)' });
globalStyle(`${item}[role=treeitem]:not([aria-level="1"])`, {
  '@media': {
    [allowed]: {
      transition: `${feedback}, opacity ${quick}, translate ${quick}`,
      '@starting-style': { opacity: 0, translate: '0 -.2em' },
    },
  },
});
export const option = style([
  item,
  {
    minBlockSize: '2.375em', flexShrink: 0,
    selectors: {
      '&[aria-selected=true]': { color: text, backgroundColor: pressed },
      '&:hover:not([aria-disabled=true],[aria-selected=true])': { backgroundColor: hover },
      ':is([role=listbox], [role=grid]):is(:focus, :popover-open) &[data-cursor=true]': {
        outline: `2px solid ${focus}`,
        outlineOffset: -2,
      },
    },
  },
]);
export const optionMark = style({
  display: 'inline-grid', placeItems: 'center', flexShrink: 0,
  marginInlineStart: 'auto',
  selectors: { '[aria-selected=false] > &': { opacity: 0, visibility: 'hidden', scale: '.8' } },
  '@media': { [allowed]: { transition: `opacity ${quick}, scale ${quick}, visibility 140ms` } },
});
export const cascader = style([row, { alignItems: 'flex-start', gap: '.625em' }]);
globalStyle(`${cascader} > div`, { flex: '1 1 9em', minInlineSize: 0 });
globalStyle(`${cascader} > :not(:first-child)`, {
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, translate ${standard}`,
      '@starting-style': { opacity: 0, translate: '0 .25em' },
    },
  },
});

// Keep both lists and the actions in place as options change sides.
const narrowTransfer = '(max-width: 28em)';
export const transfer = style({
  containerType: 'inline-size',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto minmax(0, 1fr)',
  alignItems: 'center',
  inlineSize: '100%',
  gap: '.75em',
});
globalStyle(`${transfer} > *`, {
  '@container': { [narrowTransfer]: { gridColumn: '1 / -1' } },
});
export const transferActions = style([
  stack,
  {
    '@container': {
      [narrowTransfer]: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
    },
  },
]);
globalStyle(`${transfer} [role=listbox]`, {
  blockSize: 'calc(10.875em + 2px)',
  padding: '.5em',
  '@container': { [narrowTransfer]: { blockSize: 'calc(8.375em + 2px)' } },
});
globalStyle(`${transfer} ${option}`, {
  flexShrink: 0,
  '@media': {
    [allowed]: {
      transition: `${feedback}, opacity ${quick}, translate ${quick}`,
      '@starting-style': { opacity: 0, translate: '0 -.25em' },
    },
  },
});
export const disclosure = style([item, {
  inlineSize: '100%', minBlockSize: '3.125em', padding: '.75em .5em', fontWeight: 575,
}]);
export const expandTrigger = style({});
globalStyle(`:is(${disclosure}, ${expandTrigger}) > svg:last-child`, {
  marginInlineStart: 'auto',
  color: quiet,
  '@media': { [allowed]: { transition: `transform ${standard}` } },
});
globalStyle(`:is(${disclosure}, ${expandTrigger})[aria-expanded=true] > svg:last-child`, {
  transform: 'rotate(180deg)',
});
export const disclosurePanel = style({ padding: '.125em calc(.5em + 1px) 1em', overflowWrap: 'anywhere', lineHeight: 1.6 });
export const link = style([
  focusRing,
  {
    color: `light-dark(${colors.blue[8]}, ${colors.blue[3]})`,
    textDecorationLine: 'underline',
    textDecorationThickness: 'max(1px, .06em)',
    textDecorationColor: 'color-mix(in srgb, currentColor 62%, transparent)',
    textUnderlineOffset: '.16em', textDecorationSkipInk: 'auto',
    overflowWrap: 'anywhere',
    '@media': { [allowed]: { transition: `text-underline-offset ${quick}, text-decoration-color ${quick}, color ${quick}` } },
    selectors: {
      '&:hover:not([aria-disabled=true])': { textUnderlineOffset: '.22em', textDecorationColor: 'currentColor' },
      '&[aria-disabled=true]': { opacity: 0.55, cursor: 'not-allowed' },
    },
  },
]);
export const hidden = style({
  position: 'absolute',
  width: 1,
  height: 1,
  margin: -1,
  padding: 0,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  border: 0,
});
export const chip = style({
  display: 'inline-flex',
  gap: '.35em',
  alignItems: 'center',
  padding: '.15em .6em',
  background: tint,
  borderRadius: '1em',
  fontWeight: 550,
  fontSize: '.875em',
  overflowWrap: 'anywhere',
});
export const dot = style({
  display: 'inline-block',
  width: '.65em',
  height: '.65em',
  borderRadius: '50%',
  backgroundColor: focus,
  boxShadow: `0 0 0 2px ${surface}`,
  '@media': {
    [allowed]: {
      transition: `background-color ${quick}, opacity ${quick}, scale ${standard}`,
      '@starting-style': { opacity: 0, scale: '.7' },
    },
  },
});
export const scroller = style([
  focusRing,
  {
    overflow: 'auto',
    maxInlineSize: '100%',
    scrollbarWidth: 'thin',
    scrollbarColor: `${focus} transparent`,
    overscrollBehavior: 'contain',
  },
]);
export const grid = style({ display: 'grid', gap: '.75em', minInlineSize: 0 });
export const columns = style({ columnGap: '1em' });
globalStyle(`${columns} > *`, { breakInside: 'avoid', marginBlockEnd: '1em' });
export const quote = style({
  marginBlock: '.75em',
  marginInline: '1em',
  fontStyle: 'italic',
});
export const mark = style({
  color: colors.gray[9],
  backgroundColor: colors.yellow[3],
  paddingInline: '.125em',
});
export const key = style({
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', verticalAlign: '.07em',
  minInlineSize: '1.75em', minBlockSize: '1.75em', fontFamily: 'inherit',
  fontSize: '.8125em', fontVariantNumeric: 'tabular-nums', fontWeight: 550,
  lineHeight: 1, padding: '.25em .4375em', color: quiet,
  border: rule, borderBlockEndColor: ink(25), borderRadius: '.375em',
  backgroundColor: frost, boxShadow: lift, whiteSpace: 'nowrap',
});
export const divider = style({
  border: 0,
  borderBlockStart: line,
  alignSelf: 'stretch',
  selectors: {
    '&[aria-orientation=vertical]': { borderBlockStart: 0, borderInlineStart: line, minHeight: '1em' },
  },
});
export const table = style({
  width: '100%',
  borderCollapse: 'collapse',
  color: text,
  font: 'inherit',
  textAlign: 'start',
});
globalStyle(`${table} > :is(thead,tbody,tfoot) > tr > :is(th,td)`, {
  padding: '.55em .75em',
  borderBlockEnd: line,
  textAlign: 'start',
  verticalAlign: 'middle',
});
globalStyle(`${table} th`, { fontWeight: 600, backgroundColor: tint });
export const sortButton = style([
  item,
  {
    inlineSize: '100%',
    borderRadius: 0,
    minBlockSize: '2.75em',
    paddingInline: 'calc(.75em - 1px)',
    selectors: { '&:focus-visible': { outlineOffset: -2 } },
  },
]);
globalStyle(`${sortButton} > svg`, {
  '@media': { [allowed]: { transition: `transform ${standard}, color ${quick}` } },
});
globalStyle(`[aria-sort] > ${sortButton} > svg`, { color: focus });
globalStyle(`[aria-sort=descending] > ${sortButton} > svg`, { transform: 'rotate(180deg)' });
export const resizeHandle = style([
  focusRing,
  {
    backgroundColor: tint,
    selectors: {
      '&:is(:hover, :focus-visible):not([aria-disabled=true])': {
        backgroundColor: `color-mix(in srgb, ${focus} 32%, transparent)`,
      },
      '&:active:not([aria-disabled=true])': { backgroundColor: focus },
    },
    '@media': { [allowed]: { transition: `background-color ${quick}` } },
  },
]);
export const colorHandle = style({
  pointerEvents: 'none',
  translate: '-50% -50%',
  '@media': {
    [allowed]: {
      transition: `scale ${quick}`,
      selectors: {
        '[role=slider]:is(:active, :focus-visible):not([aria-disabled=true]) > &': { scale: '1.25' },
      },
    },
  },
});
export const selectableRow = style({
  cursor: 'pointer',
  '@media': { [allowed]: { transition: `background-color ${quick}` } },
  selectors: {
    '&:is(:hover, :focus-within, :has(> td:first-child input:checked))': { backgroundColor: tint },
  },
});
// Interpolate one shared zero and a signed distance per bar. Logical layout
// can then mirror instantly and values can pass smoothly through zero.
const zero = createGlobalVar('iu-chart-zero', { syntax: '<percentage>', inherits: true, initialValue: '0%' });
const delta = createGlobalVar('iu-chart-delta', {
  syntax: '<percentage>',
  inherits: false,
  initialValue: '0%',
});
export const chart = style({
  '@media': { [allowed]: { transition: `--iu-chart-zero ${standard}` } },
  display: 'grid',
  gridTemplateColumns: 'fit-content(32%) minmax(0, 1fr) fit-content(30%)',
  gap: '.5em .75em',
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
});
// Share label and value widths across rows so the bars use the same zero point.
globalStyle(`${chart} > div, ${chart} > div > dd`, {
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'center',
});
globalStyle(`${chart} > div > dd`, { gridColumnStart: 2, textAlign: 'end' });
export const bar = style({
  display: 'block',
  blockSize: '1em',
  backgroundColor: focus,
  vars: { [delta]: 'var(--iu-chart-value)' },
  marginInlineStart: `calc(${zero} + min(0%, ${delta}))`,
  inlineSize: `max(${delta}, -1 * ${delta})`,
  '@media': {
    '(forced-colors: active)': { backgroundColor: 'CanvasText', forcedColorAdjust: 'none' },
    [allowed]: {
      transition: `--iu-chart-delta ${standard}`,
      '@starting-style': { vars: { [delta]: '0%' } },
    },
  },
});
export const spinner = style({
  display: 'inline-block',
  width: '1.2em',
  height: '1.2em',
  border: `.15em solid ${tint}`,
  borderTopColor: focus,
  borderRadius: '50%',
  '@media': { [allowed]: { animation: `${spin} .8s linear infinite` } },
});
export const cover = style({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  backgroundColor: surface,
  backdropFilter: 'blur(3px)',
  zIndex: 1,
});
export const imageFrame = style({
  display: 'inline-grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  inlineSize: 'fit-content',
  maxInlineSize: '100%',
});
globalStyle(`${imageFrame} > *`, { gridArea: '1 / 1', maxInlineSize: '100%' });
globalStyle(`${imageFrame} > img:not(:last-child)`, { opacity: 0 });
globalStyle(`${imageFrame} > img:last-child`, {
  '@media': { [allowed]: { transition: `opacity ${quick}`, '@starting-style': { opacity: 0 } } },
});
export const cropSelection = style({
  position: 'absolute',
  border: `2px solid ${focus}`,
  boxShadow: `0 0 0 100vmax ${alpha(colors.black, 0.5)}`,
  selectors: {
    '&:not([data-disabled])': { cursor: 'move' },
    ':active > &:not([data-disabled])': { boxShadow: `0 0 0 100vmax ${alpha(colors.black, 0.32)}` },
  },
  '@media': { [allowed]: { transition: `box-shadow ${quick}` } },
});
export const imagePlaceholder = style({ display: 'grid', placeItems: 'center', overflow: 'hidden' });
export const imageFallback = style([
  fade,
  {
    display: 'inline-grid',
    maxInlineSize: '100%',
    placeItems: 'center',
    overflowWrap: 'anywhere',
  },
]);
export const avatar = style({
  display: 'inline-grid',
  flexShrink: 0,
  placeItems: 'center',
  inlineSize: '2.5em',
  blockSize: '2.5em',
  borderRadius: '50%',
  backgroundColor: tint,
  color: text,
  overflow: 'hidden',
  fontWeight: 600,
  verticalAlign: 'middle',
});
const panelBase = `light-dark(${colors.white}, ${colors.gray[9]})`;
const panelBlur = `blur(${vars.glass.blur}) saturate(120%)`;
export const surfacePanel = style([
  panel,
  {
    position: 'fixed',
    inset: 'auto',
    margin: 0,
    maxWidth: 'min(32em,calc(100vw - 1em))',
    maxHeight: 'calc(100dvh - 1em)',
    overflow: 'auto',
    backgroundColor: panelBase,
    '@supports': {
      '(backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))': {
        backgroundColor: `color-mix(in srgb, ${surface} 60%, ${panelBase})`,
        WebkitBackdropFilter: panelBlur,
        backdropFilter: panelBlur,
      },
    },
    boxShadow: vars.glass.shadow,
    font: 'inherit',
    zIndex: 100,
  },
]);
export const modal = style([
  surfacePanel,
  {
    inset: 0,
    margin: 'auto',
    width: 'min(28em,95vw)',
    selectors: { '&::backdrop': { background: 'rgba(0,0,0,.42)' } },
  },
]);
export const popupList = style([stack, { gap: '.125em', maxBlockSize: '18em', overflow: 'auto' }]);
globalStyle(`${popupList} > button:focus-visible`, { outlineOffset: '-2px' });
export const dial = style({
  selectors: { '&[aria-haspopup]': { borderRadius: '2em', minBlockSize: '2.75em' } },
});
globalStyle(`${dial} > svg`, {
  fontSize: '1.25em',
  '@media': { [allowed]: { transition: `transform ${standard}` } },
});
globalStyle(`${dial}[aria-expanded=true] > svg`, { transform: 'rotate(45deg)' });
export const range = style([
  focusRing,
  { inlineSize: '100%', accentColor: focus, minBlockSize: '1.5em', cursor: 'pointer', appearance: 'auto' },
]);
