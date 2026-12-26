import { compactStyle, compactControl } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { colors } from './tokens.js';
import { vars } from './root.css.js';
import {
  frost,
  glassFilter,
  hover,
  ink,
  labelText,
  lift,
  pressed,
  quiet,
  rule,
  selection,
  well,
} from './material.js';
import { allowed, feedback, quick } from './motion.css.js';
import { option, row, treeExpander } from './primitives.css.js';
import { rtlStyle } from './direction.js';

const { focus, text } = vars.color;
export const field = style({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '.375em' });
export const label = style({
  ...labelText,
  display: 'flex',
  gap: '.5em',
  alignItems: 'baseline',
  overflowWrap: 'anywhere',
});
export const count = style({
  fontWeight: 450,
  color: quiet,
  fontVariantNumeric: 'tabular-nums',
  marginInlineStart: 'auto',
});
export const trigger = style({
  justifyContent: 'flex-start',
  minBlockSize: '2.5em',
  padding: 'calc(.5em - 1px) .75em',
  inlineSize: '100%',
  textAlign: 'start',
  fontWeight: 450,
  border: `1px solid ${ink(32)}`,
  backgroundColor: well,
  color: text,
  boxShadow: `inset 0 1px 2px ${ink(5)}`,
  selectors: {
    '&:hover:enabled': { borderColor: ink(50), backgroundColor: well },
    '&[aria-expanded=true]:enabled:not(:focus)': { borderColor: ink(46) },
    '&[aria-expanded=true]:enabled:focus, &:focus-visible': {
      borderColor: focus,
      boxShadow: `0 0 0 3px ${selection}`,
      outline: 'none',
      '@media': { '(forced-colors: active)': { outline: '2px solid Highlight' } },
    },
  },
});
export const placeholder = style({ color: quiet });
export const native = style({ inlineSize: '100%', lineHeight: 1.5 });
globalStyle(`${native}[multiple]`, { padding: '.25em' });
globalStyle(`${native}[multiple] option`, { borderRadius: '.375em', padding: '.375em .625em' });
export const combo = style({ cursor: 'text', gap: '.375em', padding: '.25em .625em', flexWrap: 'wrap' });
globalStyle(`${combo} > svg`, { color: quiet });
globalStyle(`${combo} > input`, {
  flex: '1 1 7em',
  minBlockSize: '1.75em',
  padding: '.125em 0',
  inlineSize: 'auto',
});
export const tokens = style({ display: 'contents' });
export const popup = style({
  padding: '.3125em',
  borderRadius: '.75em',
  maxWidth: 'calc(100vw - 1em)',
  borderColor: ink(15),
});
export const list = style({
  padding: '.3125em',
  border: rule,
  borderRadius: '.75em',
  backgroundColor: well,
  overscrollBehavior: 'contain',
  scrollPaddingBlock: '.3125em',
  selectors: {
    '&:focus:has([data-cursor=true])': { outline: 'none' },
    '&[aria-disabled=true]': { cursor: 'not-allowed' },
  },
});
export const empty = style({
  padding: '.875em .75em',
  fontSize: '.875em',
  color: quiet,
  textAlign: 'center',
});
export const grid = style({
  gap: '.5em',
  padding: '.125em',
  maxBlockSize: '24em',
  overflowClipMargin: '3px',
});
globalStyle(`${grid}:focus:has([data-cursor=true])`, { outline: 'none' });
export const tiles = style({ display: 'grid', gap: '.5em' });
globalStyle(`${tiles} > ${option}`, {
  flexDirection: 'column',
  justifyContent: 'center',
  textAlign: 'center',
  gap: '.375em',
  backgroundColor: frost,
  border: rule,
  minBlockSize: '6.25em',
  padding: '1em .5em',
  borderRadius: '.75em',
  fontSize: '.875em',
  fontWeight: 525,
  boxShadow: lift,
  position: 'relative',
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
});
globalStyle(`${tiles} > ${option}:hover:not([aria-disabled=true])`, { backgroundColor: hover });
globalStyle(`${tiles} > ${option}[aria-selected=true]`, { borderColor: focus, backgroundColor: selection });
globalStyle(`${tiles} > ${option} > svg:first-child`, { color: quiet });
export const selected = style({
  position: 'absolute',
  insetInlineEnd: '.375em',
  insetBlockStart: '.375em',
  borderRadius: '50%',
  backgroundColor: text,
  color: `light-dark(${colors.white}, ${colors.black})`,
  inlineSize: '1.25em',
  blockSize: '1.25em',
  display: 'grid',
  placeItems: 'center',
});
export const tree = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '.125em',
  maxBlockSize: '22em',
  overflow: 'auto',
  padding: '.25em',
  overscrollBehavior: 'contain',
});
export const treeRow = style({
  gap: '.375em',
  paddingBlock: '.25em',
  minBlockSize: '2.375em',
  scrollMarginBlock: '.25em',
  selectors: { '&:focus-visible': { outlineOffset: -2 } },
});
globalStyle(`${treeRow} > ${treeExpander}`, {
  color: quiet,
  borderRadius: '.375em',
  marginInlineEnd: '-.25em',
});
globalStyle(`${treeRow}:enabled[aria-expanded] > ${treeExpander}:hover`, {
  backgroundColor: pressed,
  color: text,
});
export const box = style({
  display: 'inline-grid',
  placeItems: 'center',
  flexShrink: 0,
  inlineSize: '1.125em',
  blockSize: '1.125em',
  backgroundColor: well,
  borderRadius: '.3em',
  border: `1px solid ${ink(40)}`,
  selectors: {
    '[aria-checked=true] > &': {
      backgroundColor: text,
      color: `light-dark(${colors.white}, ${colors.black})`,
    },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${box} svg`, {
  '@media': { [allowed]: { transition: `scale ${quick}`, '@starting-style': { scale: '.7' } } },
});
export const treePopup = style([popup, { minInlineSize: 'min(18em,calc(100vw - 1em))' }]);
globalStyle(`${treePopup} > input`, { inlineSize: '100%', marginBlockEnd: '.25em' });
export const path = style([
  row,
  { color: quiet, gap: '.25em', fontSize: '.875em', overflowWrap: 'anywhere' },
]);
rtlStyle(`${path} > svg`, { transform: 'scaleX(-1)' });

compactStyle(tree, { gap: 0, padding: '.125em' });
compactStyle(treeRow, {
  minBlockSize: 'max(24px, 1.7em)',
  fontSize: '.875em',
  paddingBlock: 0,
  paddingInlineEnd: '.375em',
  borderRadius: '.3125em',
  '@media': { '(pointer: coarse)': { minBlockSize: '36px' } },
});
compactStyle(`${treeRow} > ${treeExpander}`, {
  inlineSize: 'max(24px, 1.7em)',
  blockSize: 'max(24px, 1.7em)',
  marginBlock: '-1px',
  '@media': { '(pointer: coarse)': { inlineSize: '32px', blockSize: '32px' } },
});

compactStyle(field, { gap: '.25em' });
compactStyle(trigger, compactControl);
compactStyle(native, { lineHeight: 1.25 });
compactStyle(`${native}[multiple] option`, { padding: '.1875em .5em' });
compactStyle(combo, { padding: '.125em .5em', gap: '.25em' });
compactStyle(`${combo} > input`, { minBlockSize: '1.5em', paddingBlock: 0 });
compactStyle(`${popup}, ${list}`, { padding: '.1875em', borderRadius: '.625em' });
compactStyle(tiles, { gap: '.25em' });
compactStyle(`${tiles} > ${option}`, { minBlockSize: '4.5em', paddingBlock: '.5em', gap: '.25em' });
