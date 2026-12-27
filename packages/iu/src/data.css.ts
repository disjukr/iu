import { compactStyle, compactRow, rowHeight } from './density.js';
import { createGlobalVar, globalStyle, style } from '@vanilla-extract/css';
import { vars, focusRing } from './root.css.js';
import { allowed, feedback, quick, standard } from './motion.css.js';
import { hover, quiet, rule, ink, selection, lift, frost, glassFilter } from './material.js';
import { item, scroller } from './primitives.css.js';

export const list = style({
  paddingInlineStart: '1.375em',
  lineHeight: 1.6,
  overflowWrap: 'anywhere',
  selectors: {
    'ol&': { listStyle: 'decimal' },
    'ul&': { listStyle: 'disc' },
    '&[data-navigation]': { listStyle: 'none', padding: 0 },
  },
});
globalStyle(`${list} > li::marker`, {
  color: quiet,
  fontVariantNumeric: 'tabular-nums',
  fontSize: '.9375em',
});
globalStyle(`${list}:not([data-navigation]) > li`, { paddingInlineStart: '.25em' });
globalStyle(`${list}:not([data-navigation]) > li + li`, { marginBlockStart: '.4375em' });
globalStyle(`${list}[data-navigation] > li > a`, {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '1em',
  padding: '.375em .75em',
  lineHeight: 1.375,
  minBlockSize: rowHeight,
  color: 'inherit',
  textDecoration: 'none',
  borderRadius: '.625em',
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${list}[data-navigation] > li > a:is(:hover,:focus-visible)`, { backgroundColor: hover });
export const details = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, .9fr) minmax(0,2fr)',
  columnGap: '1.5em',
  overflowWrap: 'anywhere',
  containerType: 'inline-size',
});
globalStyle(`${details} > div`, {
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'center',
  minBlockSize: rowHeight,
  '@container': { '(max-width: 21em)': { gridTemplateColumns: 'minmax(0,1fr)', rowGap: '.125em', paddingBlock: '.25em' } },
});
globalStyle(`${details} > div + div`, { boxShadow: `inset 0 1px ${ink(14)}` });
globalStyle(`${details} dt`, { color: quiet, fontSize: '.875em' });
globalStyle(`${details} dd`, { fontWeight: 500, fontVariantNumeric: 'tabular-nums' });
export const timeline = style({ listStyle: 'none', padding: 0, overflowWrap: 'anywhere' });
globalStyle(`${timeline} > li`, {
  position: 'relative',
  paddingInlineStart: '1.625em',
  display: 'grid',
  gap: '.125em',
});
globalStyle(`${timeline} > li:not(:last-child)`, { paddingBlockEnd: '1.25em' });
globalStyle(`${timeline} > li:not(:last-child)::after`, {
  content: '""',
  position: 'absolute',
  insetInlineStart: '.4375em',
  insetBlock: '1.125em -.375em',
  borderInlineStart: rule,
});
globalStyle(`${timeline} > li::before`, {
  content: '""',
  position: 'absolute',
  inlineSize: '.5em',
  blockSize: '.5em',
  borderRadius: '100%',
  insetInlineStart: '.21875em',
  insetBlockStart: '.5em',
  backgroundColor: ink(38),
  '@media': { '(forced-colors: active)': { backgroundColor: 'CanvasText' } },
});
globalStyle(`${timeline} > [aria-current=step]::before`, {
  backgroundColor: vars.color.focus,
  boxShadow: `0 0 0 4px ${selection}`,
  '@media': { [allowed]: { transition: `background-color ${quick}, box-shadow ${standard}` } },
});
export const stamp = style({ fontVariantNumeric: 'tabular-nums', color: quiet, fontSize: '.8125em' });
export const statistic = style({ display: 'grid', gap: '.25em', overflowWrap: 'anywhere' });
export const figure = style({
  display: 'flex',
  alignItems: 'baseline',
  flexWrap: 'wrap',
  gap: '.375em',
  fontVariantNumeric: 'tabular-nums',
});
globalStyle(`${figure} > strong`, {
  fontSize: 'clamp(1.75em,1.5em + 1vw,2.125em)',
  fontWeight: 625,
  lineHeight: 1.2,
  letterSpacing: '-.025em',
});
export const unit = style({ fontWeight: 500, color: quiet });

export const toolbar = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  alignItems: 'center',
  overflowWrap: 'anywhere',
  minBlockSize: rowHeight,
});
export const batch = style({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '.375em',
  minInlineSize: 0,
});
export const count = style({
  marginInlineEnd: 'auto',
  fontSize: '.875em',
  fontWeight: 550,
  fontVariantNumeric: 'tabular-nums',
});
// Only horizontal overflow belongs to the table. Vertical drags and wheel
// events over a row must still scroll the surrounding list or page.
export const tableScroller = style([scroller, { overscrollBehaviorY: 'auto' }]);
export const table = style({
  width: '100%',
  borderCollapse: 'separate',
  borderSpacing: 0,
  color: vars.color.text,
  textAlign: 'start',
  lineHeight: 1.3,
  fontVariantNumeric: 'tabular-nums',
  fontSize: 13,
});
globalStyle(`${table} caption`, {
  textAlign: 'start',
  fontWeight: 625,
  fontSize: '1.08em',
  paddingBlockEnd: '.625em',
});
globalStyle(`${table} > :is(thead,tbody,tfoot) > tr > :is(th,td)`, {
  height: rowHeight,
  padding: '0 .625rem',
  textAlign: 'start',
  verticalAlign: 'middle',
  overflowWrap: 'break-word',
});
globalStyle(`${table} > thead > tr > th`, {
  fontSize: 11.5, fontWeight: 575, color: quiet, boxShadow: `inset 0 -1px ${ink(12)}`,
});
globalStyle(`${table} > tfoot > tr > :is(th,td)`, { boxShadow: `inset 0 1px ${ink(12)}` });
// Whole-row actions keep a stable hit target even with long cell values.
export const interactive = style({ tableLayout: 'fixed' });
const rows = `${table}${interactive}`;
globalStyle(`${rows} > :is(thead,tbody) > tr > :is(th,td)`, {
  whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden',
});
globalStyle(`${rows} > thead th > button`, {
  display: 'flex', alignItems: 'center', gap: 4, height: rowHeight, width: '100%',
  textAlign: 'start', font: 'inherit', color: 'inherit', background: 'transparent', cursor: 'pointer',
});
globalStyle(`${rows} > thead th > button:hover`, { color: vars.color.text });
globalStyle(`${rows} > tbody > tr`, { cursor: 'pointer' });
const rowAction = `${rows} > tbody > tr > td:first-child > button:only-child`;
globalStyle(rowAction, {
  width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 8,
  textAlign: 'start', background: 'transparent', cursor: 'pointer',
});
globalStyle(`${rowAction} > span:last-child`, {
  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
});
globalStyle(`${table} > tbody > tr > td`, {
  color: quiet, fontSize: 12, '@media': { [allowed]: { transition: 'background-color .14s' } },
});
globalStyle(`${table} > tbody > tr > td:first-child`, { color: vars.color.text, fontSize: 13, fontWeight: 490 });
globalStyle(`${table} > tbody > tr[data-selected] > :is(th,td)`, { backgroundColor: selection });
globalStyle(`${rows} > tbody > tr:not([data-selected]):hover > td`, {
  '@media': { '(hover: hover)': { backgroundColor: hover } },
});
globalStyle(`${table} > tbody th`, { fontWeight: 500 });
globalStyle(`${table} > tfoot`, { fontWeight: 625 });
globalStyle(`${table} > :is(thead,tbody,tfoot) > tr > [data-numeric]`, {
  textAlign: 'end',
  whiteSpace: 'nowrap',
});
globalStyle(`${table} :is(th,td) > input[type=checkbox]`, { display: 'block', fontSize: '1rem' });
// Use the space around the compact mark without widening the selection column.
export const selectionTarget = style({
  display: 'grid',
  placeItems: 'center',
  inlineSize: rowHeight,
  blockSize: rowHeight,
  marginInline: '-.625rem',
  selectors: {
    '&:has(> input:enabled)': { cursor: 'pointer' },
    '&:has(> input:disabled)': { cursor: 'not-allowed' },
  },
});
export const sortButton = style([
  item,
  {
    inlineSize: '100%',
    borderRadius: 0,
    paddingInline: 'calc(.625rem - 1px)',
    whiteSpace: 'nowrap',
    color: 'inherit',
    gap: '.375em',
    selectors: {
      '&:focus-visible': { outlineOffset: -2 },
      '[data-numeric] > &': { justifyContent: 'flex-end' },
    },
  },
]);
globalStyle(`${sortButton} > svg`, {
  fontSize: '1.125em',
  color: ink(60),
  '@media': { [allowed]: { transition: `transform ${standard}, color ${quick}` } },
});
globalStyle(`[aria-sort] > ${sortButton}`, { color: vars.color.text });
globalStyle(`[aria-sort] > ${sortButton} > svg`, { color: vars.color.focus });
globalStyle(`[aria-sort=descending] > ${sortButton} > svg`, { transform: 'rotate(180deg)' });
export const selectableRow = style({
  cursor: 'pointer',
  '@media': { [allowed]: { transition: `background-color ${quick}` } },
  selectors: {
    '&:is(:hover,:focus-within)': { backgroundColor: hover },
    '&:has(> td:first-child input:checked)': { backgroundColor: selection },
  },
});
// Measure the active row length outside the scrollable area.
export const ruler = style({
  position: 'absolute',
  insetBlockEnd: '100%',
  inlineSize: 0,
  blockSize: rowHeight,
  visibility: 'hidden',
  pointerEvents: 'none',
});
export const viewport = style([
  scroller,
  {
    position: 'relative',
    overflowAnchor: 'none',
    borderRadius: '.625em',
    border: rule,
    scrollbarColor: `${ink(28)} transparent`,
    selectors: { '&[role=grid]': { fontVariantNumeric: 'tabular-nums' } },
  },
]);
globalStyle(`${viewport} [role=listitem]`, {
  display: 'grid',
  alignItems: 'center',
  paddingInline: '.875em',
  fontVariantNumeric: 'tabular-nums',
});
globalStyle(`${viewport} [role=listitem]:not([aria-posinset="1"])`, { borderBlockStart: rule });
export const header = style({
  display: 'flex',
  position: 'relative',
  alignItems: 'center',
  paddingInline: '.75rem 1.125rem',
  fontSize: '.8125em',
  fontWeight: 600,
  color: quiet,
  backgroundColor: vars.color.surface,
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
  borderBlockEnd: rule,
});
globalStyle(`${header} > span:first-child`, {
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
export const resize = style([
  focusRing,
  {
    position: 'absolute',
    insetBlock: 0,
    insetInlineEnd: 0,
    inlineSize: '1.125rem',
    cursor: 'col-resize',
    display: 'grid',
    placeItems: 'center',
    touchAction: 'none',
    userSelect: 'none',
    selectors: {
      '&:focus-visible': { outlineOffset: '-3px' },
      '&::after': {
        content: '""',
        width: 2,
        height: '1.125em',
        borderRadius: 2,
        background: ink(22),
        '@media': { [allowed]: { transition: feedback } },
      },
      '&:is(:hover,:active,:focus-visible)::after': { background: vars.color.focus },
    },
  },
]);
export const cell = style({
  display: 'grid',
  alignItems: 'center',
  paddingInline: '.75rem',
  borderBlockEnd: rule,
  borderInlineEnd: rule,
  fontSize: '.925em',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  selectors: {
    '&:last-child': { borderInlineEnd: 'none' },
    '&:is(:focus,:focus-within)': {
      outline: `2px solid ${vars.color.focus}`,
      outlineOffset: -2,
      backgroundColor: selection,
    },
    '&:has(input)': { paddingInline: '.25em', backgroundColor: frost },
    '&[data-numeric]': { textAlign: 'end' },
    '&:hover:not(:focus-within)': { backgroundColor: hover },
  },
  '@media': { [allowed]: { transition: `background-color ${quick}` } },
});
globalStyle(`${cell} > span`, {
  display: 'block',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
globalStyle(`${cell} > input:focus`, {
  boxShadow: 'none',
  outline: 'none',
  borderColor: 'transparent',
  background: 'transparent',
});

// One interpolated zero position and one signed length per series, including when a value crosses zero.
const zero = createGlobalVar('iu-chart-zero', { syntax: '<percentage>', inherits: true, initialValue: '0%' });
const delta = createGlobalVar('iu-chart-delta', {
  syntax: '<percentage>',
  inherits: false,
  initialValue: '0%',
});
export const chart = style({
  display: 'grid',
  gridTemplateColumns: 'fit-content(32%) minmax(0,1fr) fit-content(30%)',
  gap: '.875em 1em',
  fontVariantNumeric: 'tabular-nums',
  overflowWrap: 'anywhere',
  fontSize: '.925em',
  '@media': { [allowed]: { transition: `--iu-chart-zero ${standard}` } },
});
globalStyle(`${chart} > div, ${chart} > div > dd`, {
  display: 'grid',
  gridTemplateColumns: 'subgrid',
  gridColumn: '1 / -1',
  alignItems: 'center',
});
globalStyle(`${chart} dt`, { color: quiet });
globalStyle(`${chart} > div > dd`, { gridColumnStart: 2, textAlign: 'end', fontWeight: 550 });
globalStyle(`${chart} > div > dd > span`, { position: 'relative' });
globalStyle(`${chart} > div > dd > span::before`, {
  content: '""',
  position: 'absolute',
  insetBlock: '-1.25em',
  insetInlineStart: zero,
  borderInlineStart: `1px solid ${ink(36)}`,
});
globalStyle(`${chart} > div:first-child > dd > span::before`, { insetBlockStart: '-.375em' });
globalStyle(`${chart} > div:last-child > dd > span::before`, { insetBlockEnd: '-.375em' });
export const bar = style({
  display: 'block',
  blockSize: '.875em',
  backgroundColor: vars.color.focus,
  borderRadius: '.25em',
  boxShadow: lift,
  vars: { [delta]: 'var(--iu-chart-value)' },
  marginInlineStart: `calc(${zero} + min(0%, ${delta}))`,
  inlineSize: `max(${delta}, -1 * ${delta})`,
  selectors: { '&[data-negative]': { backgroundColor: ink(56) } },
  '@media': {
    '(forced-colors: active)': { backgroundColor: 'CanvasText', forcedColorAdjust: 'none' },
    [allowed]: {
      transition: `--iu-chart-delta ${standard}, background-color ${standard}`,
      '@starting-style': { vars: { [delta]: '0%' } },
    },
  },
});

globalStyle(`${header}[data-numeric]`, { justifyContent: 'flex-end' });
globalStyle(`${list}:lang(ko)`, { wordBreak: 'keep-all' });

compactStyle(`${list}:not([data-navigation]) > li + li`, { marginBlockStart: '.125em' });
compactStyle(`${list}[data-navigation] > li > a`, { ...compactRow, gap: '.5em' });
compactStyle(`${timeline} > li:not(:last-child)`, { paddingBlockEnd: '.625em' });
compactStyle(header, { paddingInline: '.5rem 1rem' });
compactStyle([cell, `${viewport} [role=listitem]`], { paddingInline: '.5rem' });
compactStyle(chart, { rowGap: '.375em' });

compactStyle(statistic, { gap: '.125em' });
