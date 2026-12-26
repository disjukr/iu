import { compactStyle, compactControl, compactRow } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { colors } from './tokens.js';
import { vars, focusRing } from './root.css.js';
import { item, row } from './primitives.css.js';
import {
  danger,
  frost,
  glassFilter,
  hover,
  ink,
  lift,
  pressed,
  quiet,
  rule,
  selection,
  well,
} from './material.js';
import { allowed, feedback, quick } from './motion.css.js';
const { text, focus } = vars.color;

export const bar = style([
  row,
  {
    gap: '.125em',
    padding: '.25em',
    width: 'fit-content',
    maxInlineSize: '100%',
    borderRadius: '.75em',
    border: rule,
    backgroundColor: frost,
    boxShadow: lift,
    backdropFilter: glassFilter,
    WebkitBackdropFilter: glassFilter,
  },
]);
globalStyle(`${bar} > button`, {
  padding: '.375em .75em',
  minBlockSize: '2.25em',
  fontWeight: 500,
  borderRadius: '.4375em',
});
globalStyle(`${bar} > button[aria-expanded=true]`, { backgroundColor: pressed });
export const context = style([
  focusRing,
  row,
  {
    padding: '.75em',
    minBlockSize: '3.25em',
    borderRadius: '.625em',
    cursor: 'context-menu',
    overflowWrap: 'anywhere',
    border: rule,
    backgroundColor: frost,
    selectors: { '&[aria-expanded=true]': { backgroundColor: selection, borderColor: focus } },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
export const flyout = style({
  padding: '.3125em',
  borderRadius: '.8125em',
  borderColor: ink(14),
  minWidth: 'min(13.75em, calc(100vw - 1em))',
});
export const barPanel = style({});
globalStyle(`${barPanel}:popover-open`, { '@media': { [allowed]: { transition: `opacity ${quick}` } } });
export const separator = style({
  flex: 'none',
  blockSize: 1,
  margin: '.25em .5em',
  backgroundColor: ink(16),
});
export const action = style([
  item,
  {
    fontSize: '.9375em',
    minBlockSize: '2.5em',
    padding: '.5em .625em',
    gap: '.625em',
    inlineSize: '100%',
    flexShrink: 0,
    lineHeight: 1.375,
    selectors: {
      '&:focus-visible': { outlineOffset: -2, backgroundColor: hover },
      '&[aria-selected=true]': { backgroundColor: pressed },
      '&[data-danger=true]': { color: danger },
      '&[data-danger=true]:hover:enabled': {
        backgroundColor: `color-mix(in srgb, ${danger} 9%, transparent)`,
      },
      '&[data-danger=true]:not(:first-child)': { marginBlockStart: '.5em', position: 'relative' },
      '&[data-danger=true]:not(:first-child)::before': {
        content: '""',
        position: 'absolute',
        insetInline: '.5em',
        insetBlockStart: '-.375em',
        borderBlockStart: rule,
      },
    },
  },
]);
export const hint = style({
  marginInlineStart: 'auto',
  display: 'flex',
  gap: '.25em',
  color: quiet,
  whiteSpace: 'nowrap',
});
export const shortcuts = style({
  background: 'transparent',
  border: 'none',
  padding: '.3125em',
  boxShadow: 'none',
  backdropFilter: 'none',
  WebkitBackdropFilter: 'none',
  borderRadius: '.625em',
  overflow: 'visible',
});
globalStyle(`${shortcuts} > div`, {
  gap: '.5em',
  alignItems: 'end',
  padding: '.5em',
  maxBlockSize: 'min(21em,65dvh)',
});
globalStyle(`${shortcuts} button`, {
  inlineSize: 'auto',
  minBlockSize: '2.875em',
  paddingInline: '1em',
  borderRadius: '1.5em',
  color: text,
  fontWeight: 550,
  border: rule,
  backgroundColor: `color-mix(in srgb, ${vars.color.surface} 76%, light-dark(${colors.white}, ${colors.gray[9]}))`,
  boxShadow: lift,
  backdropFilter: glassFilter,
  WebkitBackdropFilter: glassFilter,
});
globalStyle(`${shortcuts} button:where(:focus-visible,:hover)`, {
  backgroundColor: `color-mix(in srgb, ${well}, ${vars.color.surface} 80%)`,
});
export const fab = style({
  position: 'fixed',
  insetInlineEnd: '1em',
  insetBlockEnd: 'max(1em,env(safe-area-inset-bottom))',
  zIndex: 5,
});
globalStyle(`${fab} > button`, {
  padding: 0,
  inlineSize: '3.25em',
  blockSize: '3.25em',
  borderRadius: '50%',
  boxShadow: vars.glass.shadow,
});
export const palette = style({
  width: 'min(34em, calc(100vw - 1.5em))',
  marginBlockStart: 'min(12dvh, 7em)',
  maxHeight: 'calc(100dvh - min(12dvh, 7em) - 1em)',
});
export const paletteInput = style({
  display: 'flex',
  gap: '.625em',
  alignItems: 'center',
  paddingInline: '.5em',
  borderBlockEnd: rule,
});
globalStyle(`${paletteInput} > input`, { paddingBlock: '.625em', lineHeight: 1.5, fontSize: '1.0625em' });
export const results = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '.125em',
  overflow: 'auto',
  overscrollBehavior: 'contain',
  minBlockSize: 0,
  blockSize: 'min(14em,40dvh)',
  scrollPaddingBlock: '.375em',
});
export const empty = style({ padding: '2em 1em', textAlign: 'center', color: quiet });
export const filters = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '.75em',
  containerType: 'inline-size',
});
export const builder = style({
  display: 'grid',
  gap: '.5em',
  gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr) minmax(0,1.5fr)',
  alignItems: 'end',
  '@container': { '(max-width: 28em)': { gridTemplateColumns: 'repeat(2, minmax(0,1fr))' } },
});
globalStyle(`${builder} > label`, {
  '@container': { '(max-width: 28em)': { gridColumn: '1 / -1' } },
});
export const filter = style({
  display: 'inline-flex',
  maxInlineSize: '100%',
  alignItems: 'stretch',
  borderRadius: '.5em',
  backgroundColor: frost,
  boxShadow: `inset 0 0 0 1px ${ink(19)}`,
  selectors: {
    '&:has([aria-pressed=true])': { backgroundColor: selection, boxShadow: `inset 0 0 0 1px ${focus}` },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${filter} > button`, {
  gap: '.375em',
  fontSize: '.875em',
  padding: '.4375em .5em',
  minBlockSize: '2.5em',
});
globalStyle(`${filter} > button:first-child`, {
  display: 'block',
  paddingInlineStart: '.75em',
  fontWeight: 525,
  textAlign: 'start',
});
globalStyle(`${filter} > button:last-child`, { flexShrink: 0 });
export const operator = style({ fontWeight: 400 });

globalStyle(`${shortcuts}[popover]`, {
  backgroundColor: 'transparent',
  WebkitBackdropFilter: 'none',
  backdropFilter: 'none',
});
globalStyle(`${results} > [aria-selected=false]:hover`, { backgroundColor: 'transparent' });

compactStyle(bar, { gap: 0, padding: '.125em', borderRadius: '.5em' });
compactStyle(`${bar} > button`, {
  fontSize: '.875em',
  minBlockSize: 'max(26px, 1.85em)',
  padding: '0 .625em',
  borderRadius: '.375em',
  '@media': { '(pointer: coarse)': { minBlockSize: '36px' } },
});
compactStyle(flyout, { padding: '.1875em', borderRadius: '.625em' });
compactStyle(action, {
  fontSize: '.875em',
  minBlockSize: 'max(28px, 2em)',
  padding: '.125em .5em',
  gap: '.5em',
  '@media': { '(pointer: coarse)': { minBlockSize: '36px' } },
});

compactStyle(context, { ...compactControl, padding: '.375em .5em' });
compactStyle(`${paletteInput} > input`, { paddingBlock: '.375em', fontSize: '1em' });
compactStyle(results, { gap: 0, blockSize: 'min(11em, 40dvh)' });
compactStyle(filters, { gap: '.5em' });
compactStyle(builder, { gap: '.375em' });
compactStyle(`${filter} > button`, compactRow);
