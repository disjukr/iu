import { globalStyle, style } from '@vanilla-extract/css';
import { focusRing, vars } from './root.css.js';
import {
  ink,
  quiet,
  lift,
  well,
  frost,
  glassFilter,
  selection,
  glint,
  rule,
  hover,
  danger,
} from './material.js';
import { allowed, fade, feedback, quick, standard } from './motion.css.js';
export const composer = style({
  minInlineSize: 0,
  padding: '.4375em',
  backgroundColor: well,
  backdropFilter: glassFilter,
  WebkitBackdropFilter: glassFilter,
  border: `1px solid ${ink(22)}`,
  borderRadius: '1.375em',
  boxShadow: `${lift},0 4px 16px ${ink(5)}`,
  selectors: {
    '&:has(textarea:focus)': { borderColor: vars.color.focus, boxShadow: `${glint},0 0 0 3px ${selection}` },
  },
  '@media': {
    [allowed]: { transition: feedback },
    '(forced-colors: active)': { selectors: { '&:focus-within': { outline: '2px solid Highlight' } } },
  },
});
export const composeRow = style({ display: 'flex', alignItems: 'end', gap: '.5em' });
export const entry = style({
  flex: '1 1 0',
  selectors: { '&:first-child': { paddingInlineStart: '.625em' } },
});
globalStyle(`${entry} textarea, ${entry} textarea:focus, ${entry} textarea[readonly]`, {
  font: 'inherit',
  lineHeight: 1.5,
  resize: 'none',
  minBlockSize: '2.5em',
  maxBlockSize: 'min(30dvh,10em)',
  padding: '.5em 0',
  backgroundColor: 'transparent',
  border: 'none',
  boxShadow: 'none',
  borderRadius: 0,
  scrollbarWidth: 'thin',
});
export const send = style({
  flex: 'none',
  inlineSize: '2.5em',
  blockSize: '2.5em',
  selectors: { 'button&': { padding: 0, borderRadius: '50%' } },
});
export const actionIcon = style([fade, { display: 'inline-flex' }]);
export const sendError = style({ padding: '.375em .625em', fontSize: '.875em', overflowWrap: 'anywhere' });

export const layout = style({
  display: 'flex',
  flexDirection: 'column',
  minBlockSize: 0,
  minInlineSize: 0,
  alignItems: 'stretch',
  gap: '.25em',
});
export const history = style({
  fontSize: '.875em',
  alignSelf: 'center',
  color: quiet,
  selectors: { 'button&': { minBlockSize: '2.25em', color: quiet, fontWeight: 500 } },
});
export const timeline = style({ position: 'relative', flex: '1 1 auto', minBlockSize: 0 });
export const log = style([
  focusRing,
  {
    overflow: 'auto',
    overscrollBehavior: 'contain',
    blockSize: '100%',
    scrollbarWidth: 'thin',
    scrollbarColor: `${ink(28)} transparent`,
    scrollPaddingBlock: '.875em',
    overflowAnchor: 'none',
  },
]);
export const records = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  rowGap: '1.25em',
  padding: '.5em .375em .875em',
});
export const jump = style({
  position: 'absolute',
  insetInline: 0,
  insetBlockEnd: '.75em',
  display: 'flex',
  justifyContent: 'center',
  pointerEvents: 'none',
});
export const latest = style({
  pointerEvents: 'auto',
  fontSize: '.875em',
  selectors: {
    'button&': {
      minBlockSize: '2.5em',
      minInlineSize: '2.5em',
      borderRadius: '3em',
      padding: '.375em .875em',
      boxShadow: `${lift},0 4px 14px ${ink(12)}`,
      backgroundColor: well,
    },
  },
});
export const tray = style({
  maxBlockSize: '65%',
  overflow: 'auto',
  padding: '.25em',
  flex: '0 0 auto',
  overscrollBehavior: 'contain',
  scrollbarWidth: 'thin',
});

export const meta = style({
  display: 'inline-flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  gap: '.125em .625em',
  color: quiet,
  fontSize: '.8125rem',
  lineHeight: 1.5,
  fontVariantNumeric: 'tabular-nums',
});
globalStyle(`${meta} [data-error]`, { color: danger, fontWeight: 550 });
export const message = style({
  display: 'grid',
  gridTemplateColumns: '2em minmax(0,1fr)',
  gap: '.75em',
  alignItems: 'start',
  overflowWrap: 'anywhere',
  maxInlineSize: '72ch',
  selectors: { '& + &[data-continued]': { marginBlockStart: '-.75em' } },
});
// Animate the new tail once. Streaming tokens and newly loaded history stay still.
globalStyle(`${message}:last-child`, {
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, translate ${standard}`,
      '@starting-style': { opacity: 0, translate: '0 .25em' },
    },
  },
});
export const author = style({ display: 'inline-flex', fontSize: '.8em', gridColumn: 1 });
export const messageBody = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gridColumn: 2,
  alignContent: 'start',
  gap: '.3125em',
});
export const byline = style({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  gap: '.125em .625em',
  lineHeight: 1.4,
});
globalStyle(`${byline} strong`, { fontWeight: 625 });
export const content = style({ whiteSpace: 'pre-wrap', lineHeight: 1.55, textWrap: 'pretty' });
export const file = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.4375em',
  padding: '.375em .625em',
  borderRadius: '.5em',
  border: rule,
  backgroundColor: frost,
  inlineSize: 'fit-content',
  maxInlineSize: '100%',
  fontSize: '.875em',
});
export const sources = style({
  display: 'flex',
  gap: '.375em',
  alignItems: 'center',
  flexWrap: 'wrap',
  marginBlockStart: '.125em',
});
export const actions = style({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '.125em',
  marginInlineStart: '-.4375em',
});
globalStyle(`${actions} > button`, {
  minInlineSize: '2.125em',
  minBlockSize: '2.125em',
  padding: '.3125em .4375em',
  color: quiet,
});
globalStyle(`${actions} > button:is(:hover,:focus-visible,[aria-pressed=true])`, {
  color: vars.color.text,
  backgroundColor: hover,
});
globalStyle(`${actions} > button[aria-pressed=true] svg`, {
  '@media': { [allowed]: { transition: `scale ${quick}`, scale: '1.1' } },
});
export const event = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '.875em',
  fontSize: '.8125em',
  textAlign: 'center',
  overflowWrap: 'anywhere',
  color: quiet,
  lineHeight: 1.5,
  selectors: {
    '&[role=alert]': { color: danger },
    '&[role=separator]': { fontWeight: 550 },
    '&[role=separator]::before,&[role=separator]::after': {
      content: '""',
      borderBlockStart: rule,
      flex: '1 1 0',
      minInlineSize: '1.25em',
    },
  },
});
