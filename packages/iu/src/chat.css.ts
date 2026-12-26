import { compactStyle, compactControl, compactRow } from './density.js';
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
import { allowed, fade, feedback, quick, spin, standard } from './motion.css.js';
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

export const jobs = style([
  focusRing,
  {
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr)',
    containerType: 'inline-size',
    overflowWrap: 'anywhere',
  },
]);
export const jobsTitle = style({
  fontSize: '.875em',
  fontWeight: 550,
  color: quiet,
  paddingBlockEnd: '.375em',
});
export const call = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  paddingBlock: '.25em',
  selectors: { '& + &': { borderBlockStart: rule } },
});
export const heading = style([
  focusRing,
  {
    display: 'grid',
    alignItems: 'center',
    gridTemplateColumns: '1.25em minmax(0,1fr) auto 1.125em',
    columnGap: '.5em',
    rowGap: '.0625em',
    textAlign: 'start',
    minBlockSize: '2.625em',
    padding: '.375em .25em',
    borderRadius: '.5em',
    backgroundColor: 'transparent',
    selectors: { 'button&': { cursor: 'pointer' }, 'button&:hover': { backgroundColor: hover } },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
globalStyle(`${heading} > :first-child`, { color: quiet, justifySelf: 'center' });
globalStyle(`button${heading} > svg:last-child`, {
  gridColumn: 4,
  gridRow: 1,
  color: quiet,
  '@media': { [allowed]: { transition: `rotate ${standard}` } },
});
globalStyle(`button${heading}[aria-expanded=true] > svg:last-child`, { rotate: '180deg' });
export const name = style({ gridRow: 1, gridColumn: 2, fontWeight: 575, lineHeight: 1.375 });
export const state = style({
  color: quiet,
  fontSize: '.8125em',
  lineHeight: 1.45,
  gridColumn: 3,
  gridRow: 1,
  '@container': { '(max-width: 23em)': { gridColumn: '2 / 4', gridRow: 2 } },
});
globalStyle(`${call}[data-state=error] :is(${state}, ${heading} > :first-child)`, { color: danger });
export const running = style({
  display: 'block',
  height: '1em',
  width: '1em',
  border: `.125em solid ${ink(16)}`,
  borderTopColor: 'currentColor',
  borderRadius: '50%',
  '@media': { [allowed]: { animation: `${spin} 900ms linear infinite` } },
});
export const payload = style({
  marginBlock: '.125em .625em',
  marginInline: '2.25em .375em',
  maxBlockSize: '12em',
  whiteSpace: 'pre-wrap',
  color: quiet,
  fontSize: '.875em',
  overflow: 'auto',
  overscrollBehavior: 'contain',
  scrollbarWidth: 'thin',
});
globalStyle(`${payload} > div+div`, { marginBlockStart: '.5em' });
export const decisions = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '.5em',
  marginInlineStart: '2em',
  marginBlock: '.125em .75em',
  selectors: { '&:not(:has(button))': { display: 'none' } },
});
globalStyle(`${decisions} button`, { fontSize: '.875em', minBlockSize: '2.5em' });
export const historyToggle = style({
  color: quiet,
  marginBlockStart: '.375em',
  selectors: {
    [`${call} + &`]: { borderBlockStart: rule, borderStartStartRadius: 0, borderStartEndRadius: 0 },
  },
});
globalStyle(`${historyToggle} > span`, { gridColumn: '2 / 4', fontWeight: 500, fontSize: '.875em' });

globalStyle(`${call}[data-state=running]:not(:has(${payload})):has(${decisions} button)`, {
  gridTemplateColumns: 'minmax(0,1fr) auto',
  alignItems: 'center',
});
globalStyle(`${call}[data-state=running]:not(:has(${payload})) ${decisions}`, { margin: 0 });

compactStyle(composer, { padding: '.25em', borderRadius: '1.125em' });
compactStyle(composeRow, { gap: '.375em' });
compactStyle([`${entry} textarea`, `${entry} textarea:focus`, `${entry} textarea[readonly]`], {
  '@media': { '(pointer: fine)': { minBlockSize: '2em', paddingBlock: '.25em' } },
});
compactStyle(send, { '@media': { '(pointer: fine)': { inlineSize: '2em', blockSize: '2em' } } });
compactStyle(records, { rowGap: '.875em', paddingBlock: '.25em .625em' });
compactStyle(message, { gap: '.5em', gridTemplateColumns: '1.625em minmax(0,1fr)' });
compactStyle(`${message} + ${message}[data-continued]`, { marginBlockStart: '-.5em' });
compactStyle(messageBody, { gap: '.1875em' });
compactStyle(`${actions} > button`, { ...compactRow, minInlineSize: '1.75em', paddingInline: '.375em' });
compactStyle(heading, { ...compactRow, paddingInline: '.25em' });
compactStyle(call, { paddingBlock: '.125em' });
compactStyle(`${latest}:is(button)`, { ...compactControl, borderRadius: '3em' });

compactStyle(event, { gap: '.5em' });
