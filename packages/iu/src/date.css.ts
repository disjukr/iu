import { compactStyle, compactRow } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { colors } from './tokens.js';
import { vars, focusRing } from './root.css.js';
import { rtlStyle } from './direction.js';
import { allowed, feedback, quick, standard } from './motion.css.js';
import { compound, inner } from './input.css.js';
import { quiet, rule, glint, hover, ink, labelText, selection, lift } from './material.js';

export const calendar = style({
  inlineSize: '100%',
  maxInlineSize: '22em',
  fontVariantNumeric: 'tabular-nums',
  minInlineSize: 0,
});
export const header = style({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0,1fr) auto',
  gap: '.25em',
  alignItems: 'center',
  textAlign: 'center',
  marginBlockEnd: '.5em',
  fontWeight: 625,
});
rtlStyle(`${header} svg`, { transform: 'scaleX(-1)' });
export const row = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
  alignItems: 'center',
  gap: 0,
});
export const caption = style({
  textAlign: 'center',
  fontSize: '.8125em',
  color: quiet,
  fontWeight: 500,
  paddingBlock: '.5em',
  overflow: 'hidden',
});
export const day = style([
  focusRing,
  {
    display: 'grid',
    placeItems: 'center',
    position: 'relative',
    border: 0,
    color: 'inherit',
    font: 'inherit',
    background: 'transparent',
    blockSize: '2.625em',
    borderRadius: '.625em',
    cursor: 'pointer',
    touchAction: 'manipulation',
    selectors: {
      '&:focus-visible': { outlineOffset: '-2px', zIndex: 1 },
      '&[aria-disabled=true]': { opacity: 0.38, cursor: 'not-allowed' },
      '&[data-outside]': { color: quiet },
      '&::before': {
        content: '""',
        position: 'absolute',
        insetBlock: '.25em',
        insetInline: 0,
        '@media': { [allowed]: { transition: `background-color ${quick}` } },
      },
      '&[data-span]::before': { backgroundColor: selection },
      '&[data-span=start]::before': { insetInlineStart: '50%' },
      '&[data-span=end]::before': { insetInlineEnd: '50%' },
      '&[data-span=middle]': { color: vars.color.text },
    },
  },
]);
globalStyle(`${day} > span`, {
  display: 'grid',
  placeItems: 'center',
  position: 'relative',
  borderRadius: '50%',
  fontSize: '.925em',
  inlineSize: '2.3em',
  blockSize: '2.3em',
  minInlineSize: 0,
  maxWidth: '100%',
  '@media': { [allowed]: { transition: `${feedback},scale ${quick}` } },
});
globalStyle(`${day}:is(:hover,:focus-visible):not([aria-disabled=true]) > span`, { backgroundColor: hover });
globalStyle(`${day}:active:not([aria-disabled=true]) > span`, { scale: '.93' });
globalStyle(`${day}[aria-current=date] > span::after`, {
  content: '""',
  position: 'absolute',
  bottom: '.1875em',
  inlineSize: '.25em',
  blockSize: '.25em',
  borderRadius: '50%',
  backgroundColor: 'currentColor',
});
globalStyle(`${day}[aria-selected=true]:not([data-span=middle]) > span`, {
  background: vars.color.text,
  color: `light-dark(${colors.white}, ${colors.gray[9]})`,
  fontWeight: 625,
  boxShadow: lift,
  '@media': {
    '(forced-colors: active)': { background: 'Highlight', color: 'HighlightText', forcedColorAdjust: 'none' },
  },
});
globalStyle(`${day}[aria-selected=true][data-span=middle]`, {
  '@media': { '(forced-colors: active)': { outline: '1px solid Highlight' } },
});
export const inputs = style({
  display: 'flex',
  gap: '.875em',
  alignItems: 'start',
  flexWrap: 'wrap',
  maxInlineSize: '100%',
  minInlineSize: 0,
});
export const field = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '.375em',
  maxInlineSize: '100%',
  flex: '1 1 11em',
  selectors: { '&[data-time]': { flexBasis: '8.5em' }, '&[data-combined]': { flexBasis: '19em' } },
});
export const captionRow = style({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  gap: '.25em .625em',
  justifyContent: 'space-between',
});
export const label = style(labelText);
export const zone = style({ color: quiet, fontSize: '.8125em', overflowWrap: 'anywhere' });
export const control = style([
  compound,
  {
    display: 'flex',
    paddingInline: '.6875em .25em',
    gap: '.125em',
    fontVariantNumeric: 'tabular-nums',
  },
]);
export const segment = style([
  inner,
  {
    fontVariantNumeric: 'tabular-nums',
    minBlockSize: '2.25em',
    lineHeight: 1.25,
    paddingBlock: 0,
    textAlign: 'start',
    minInlineSize: 0,
  },
]);
globalStyle(`${segment}::-webkit-datetime-edit`, { padding: 0 });
globalStyle(`${segment}[data-picker]::-webkit-calendar-picker-indicator`, { display: 'none' });
globalStyle(`${segment}:not([data-picker])::-webkit-calendar-picker-indicator`, {
  cursor: 'pointer',
  marginInlineEnd: '.25em',
});
export const trigger = style({
  display: 'grid',
  placeItems: 'center',
  flex: '0 0 auto',
  padding: '.375em',
  borderRadius: '.375em',
  color: quiet,
  selectors: { '&[aria-expanded=true]': { color: vars.color.focus, backgroundColor: selection } },
});
export const popup = style({
  inlineSize: 'min(22.5em, calc(100vw - 1em))',
  padding: '.875em',
  overscrollBehavior: 'contain',
});
export const timePopup = style({ inlineSize: 'min(13em, calc(100vw - 1em))', padding: '.375em' });
export const combined = style([popup, { inlineSize: 'min(31em,calc(100vw - 1em))' }]);
export const layout = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  alignItems: 'start',
  gap: '.875em',
  selectors: { [`${combined} &`]: { gridTemplateColumns: 'minmax(0,1fr) minmax(7em,auto)' } },
  '@media': {
    '(max-width: 30em)': { selectors: { [`${combined} &`]: { gridTemplateColumns: 'minmax(0,1fr)' } } },
  },
});
export const slots = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '.125em',
  padding: '.125em',
  overflow: 'auto',
  scrollbarWidth: 'thin',
  scrollbarColor: `${ink(24)} transparent`,
  maxBlockSize: 'min(18em, calc(100dvh - 2em))',
  overscrollBehavior: 'contain',
  selectors: {
    [`${combined} &`]: { maxBlockSize: '20.75em', borderInlineStart: rule, paddingInlineStart: '.625em' },
  },
  '@media': {
    '(max-width: 30em)': {
      selectors: {
        [`${combined} &`]: {
          flexDirection: 'row',
          borderInlineStart: 'none',
          borderBlockStart: rule,
          paddingInlineStart: 0,
          paddingBlockStart: '.625em',
        },
      },
    },
  },
});
export const slot = style([
  focusRing,
  {
    display: 'flex',
    alignItems: 'center',
    gap: '.75em',
    justifyContent: 'space-between',
    flexShrink: 0,
    padding: '.5em .625em',
    fontWeight: 500,
    fontSize: '.9em',
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1.5,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    color: vars.color.text,
    backgroundColor: 'transparent',
    borderRadius: '.5em',
    selectors: {
      '&:focus-visible': { outlineOffset: '-2px' },
      '&:hover:not(:disabled)': { backgroundColor: hover },
      '&:disabled': { textDecoration: 'line-through', opacity: 0.5, cursor: 'not-allowed' },
      '&[aria-selected=true]': { backgroundColor: selection, boxShadow: glint },
    },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
globalStyle(`${slot}[aria-selected=false] > svg`, { visibility: 'hidden' });
export const clock = style({
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: '-.015em',
  fontWeight: 600,
  whiteSpace: 'nowrap',
});
export const time = style({ fontVariantNumeric: 'tabular-nums' });
export const relative = style([
  focusRing,
  {
    display: 'inline-block',
    minInlineSize: 'min(100%,7em)',
    textAlign: 'start',
    cursor: 'pointer',
    background: 'transparent',
    color: 'inherit',
    textDecoration: 'underline dotted',
    textUnderlineOffset: '.25em',
    textDecorationColor: ink(45),
    selectors: { '&:hover': { textDecorationColor: 'currentColor' } },
    '@media': { [allowed]: { transition: `text-decoration-color ${standard}` } },
  },
]);

globalStyle(`${popup} ${day}`, { blockSize: 'clamp(2.25em,5.25dvh,2.625em)' });
globalStyle(`${popup} ${header}`, { marginBlockEnd: '.125em' });
globalStyle(`${popup} ${caption}`, { paddingBlock: '.375em' });

compactStyle(calendar, { maxInlineSize: '18em' });
compactStyle(header, { marginBlockEnd: '.125em' });
compactStyle(`${caption}, ${popup} ${caption}`, { paddingBlock: '.25em' });
compactStyle(`${day}, ${popup} ${day}`, {
  blockSize: 'max(28px, 2em)',
  '@media': { '(pointer: coarse)': { blockSize: 'max(36px, 2.25em)' } },
});
compactStyle(`${day} > span`, { inlineSize: '1.875em', blockSize: '1.875em' });
compactStyle(`${inputs}, ${layout}`, { gap: '.5em' });
compactStyle(field, { gap: '.25em' });
compactStyle(control, { paddingInline: '.5em .125em' });
compactStyle(segment, { minBlockSize: '1.75em', paddingBlock: 0 });
compactStyle(trigger, { padding: '.25em' });
compactStyle(popup, { padding: '.625em' });
compactStyle(slots, { gap: 0 });
compactStyle(slot, compactRow);
