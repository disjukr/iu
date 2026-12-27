import { compactStyle, compactControl, compactRow, rowHeight } from './density.js';
import { danger, errorGlass, frost, hover, ink, lift, linkInk, pressed, quiet, rule, selection } from './material.js';
import { rtlStyle } from './direction.js';
import { createVar, style, globalStyle } from '@vanilla-extract/css';
import { vars, focusRing, glass } from './root.css.js';
import { colors } from './tokens.js';
import { input, paddings } from './input.css.js';
import { allowed, fade, feedback, quick, standard } from './motion.css.js';
const { text, surface, focus } = vars.color;
export const line = rule;
export const tint = selection;
export const muted = style({ color: quiet, fontSize: '.875em' });
export const error = style([fade, { color: danger, fontSize: '.875em' }]);
globalStyle(`${glass}:where(:has(${error}))`, errorGlass);
const groupGap = createVar();
export const row = style({
  display: 'flex',
  vars: { [groupGap]: '.5em' },
  gap: groupGap,
  alignItems: 'center',
  flexWrap: 'wrap',
  minInlineSize: 0,
});
export const stack = style({
  display: 'flex',
  flexDirection: 'column',
  vars: { [groupGap]: '.625em' },
  gap: groupGap,
  minInlineSize: 0,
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
    minBlockSize: rowHeight,
    overflowWrap: 'anywhere',
    '@media': { [allowed]: { transition: feedback } },
    selectors: {
      '&:where(:hover:not(:disabled, [aria-disabled=true]))': { backgroundColor: hover },
      '&:where(:active:not(:disabled, [aria-disabled=true]))': { backgroundColor: pressed },
      '&:is([aria-pressed=true],[aria-selected=true],[aria-checked=true],[aria-current],[data-active=true])':
        {
          backgroundColor: tint,
          color: text,
          '@media': { '(forced-colors: active)': { borderColor: 'Highlight' } },
        },
      '&:is(:disabled, [aria-disabled=true])': { cursor: 'not-allowed', opacity: 0.5 },
    },
  },
]);
// Use the selected button as the sizing and positioning reference, even for
// wrapped or vertical rows. Other browsers keep the item's own highlight.
export const anchorSupport =
  '(anchor-scope: --iu-choice) and (left: anchor(left)) and (width: anchor-size(width))';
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
    flexShrink: 0,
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
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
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
export const disclosure = style([
  item,
  {
    inlineSize: '100%',
    padding: '.375em .5em',
    fontWeight: 575,
  },
]);
export const expandTrigger = style({});
globalStyle(`:is(${disclosure}, ${expandTrigger}) > svg:last-child`, {
  marginInlineStart: 'auto',
  color: quiet,
  '@media': { [allowed]: { transition: `transform ${standard}` } },
});
globalStyle(`:is(${disclosure}, ${expandTrigger})[aria-expanded=true] > svg:last-child`, {
  transform: 'rotate(180deg)',
});
export const disclosurePanel = style({
  padding: '.125em calc(.5em + 1px) 1em',
  overflowWrap: 'anywhere',
  lineHeight: 1.6,
});
export const link = style([
  focusRing,
  {
    color: linkInk,
    textDecorationLine: 'underline',
    textDecorationThickness: 'max(1px, .06em)',
    textDecorationColor: 'color-mix(in srgb, currentColor 62%, transparent)',
    textUnderlineOffset: '.16em',
    textDecorationSkipInk: 'auto',
    overflowWrap: 'anywhere',
    '@media': {
      [allowed]: {
        transition: `text-underline-offset ${quick}, text-decoration-color ${quick}, color ${quick}`,
      },
    },
    selectors: {
      '&:hover:not([aria-disabled=true])': {
        textUnderlineOffset: '.22em',
        textDecorationColor: 'currentColor',
      },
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
export const description = style([hidden, { insetInlineStart: 0, pointerEvents: 'none' }]);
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
export const grid = style({ display: 'grid', vars: { '--iu-grid-gap': '.75em' }, gap: 'var(--iu-grid-gap)', minInlineSize: 0 });
compactStyle(grid, { vars: { '--iu-grid-gap': '.5em' } });
export const quote = style({
  maxInlineSize: '62ch',
  marginBlock: '1.25em',
  marginInline: 'min(1.25em,5%)',
  fontSize: '1.0625em',
  lineHeight: 1.65,
  letterSpacing: '-.005em',
  textWrap: 'pretty',
  overflowWrap: 'anywhere',
  selectors: {
    '&:lang(ko)': { wordBreak: 'keep-all' },
    '&:first-child': { marginBlockStart: 0 },
    '&:last-child': { marginBlockEnd: 0 },
  },
});
globalStyle(`${quote} > :is(footer,cite)`, {
  display: 'block',
  fontStyle: 'normal',
  fontSize: '.825em',
  color: quiet,
  marginBlockStart: '.625em',
});
export const mark = style({
  color: colors.gray[9],
  backgroundColor: colors.yellow[2],
  borderRadius: '.1875em',
  boxDecorationBreak: 'clone',
  WebkitBoxDecorationBreak: 'clone',
  selectors: {
    '&[data-current]': { backgroundColor: colors.orange[3], boxShadow: `inset 0 -2px 0 ${colors.orange[8]}` },
  },
  '@media': {
    [allowed]: { transition: feedback },
    '(forced-colors: active)': {
      backgroundColor: 'Highlight',
      color: 'HighlightText',
      forcedColorAdjust: 'none',
    },
  },
});
export const key = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  verticalAlign: '.07em',
  minInlineSize: '1.75em',
  minBlockSize: '1.75em',
  fontFamily: 'inherit',
  fontSize: '.8125em',
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 550,
  lineHeight: 1,
  padding: '.25em .4375em',
  color: quiet,
  border: rule,
  borderBlockEndColor: ink(25),
  borderRadius: '.375em',
  backgroundColor: frost,
  boxShadow: lift,
  whiteSpace: 'nowrap',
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

compactStyle([stack, row], { vars: { [groupGap]: '.375em' } });
compactStyle(popupList, { gap: 0 });
compactStyle([item, option], compactRow);
compactStyle(disclosure, { ...compactControl, padding: '.125em .5em' });
compactStyle(disclosurePanel, { paddingBlock: '.125em .625em' });
compactStyle([cascader, transfer], { gap: '.375em' });
compactStyle(key, { minBlockSize: '1.5em', minInlineSize: '1.5em', padding: '.125em .375em' });
compactStyle(quote, { marginInline: 'min(.75em, 4%)', marginBlock: '.75em' });
compactStyle(`${quote} > :is(footer,cite)`, { marginBlockStart: '.375em' });
