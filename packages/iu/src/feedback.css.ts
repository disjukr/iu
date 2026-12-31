import { compactStyle } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { alpha } from './color.js';
import { colors } from './tokens.js';
import { vars } from './root.css.js';
import { caution, danger, dangerFill, frost, ink, quiet, rule, glassFilter, success } from './material.js';
import { allowed, feedback, quick, spin, standard } from './motion.css.js';
import { surfacePanel } from './primitives.css.js';

export const statusDot = style({
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'middle',
  gap: '.5em',
  flexShrink: 0,
});
export const light = style({
  display: 'block',
  inlineSize: '.57em',
  blockSize: '.57em',
  flexShrink: 0,
  borderRadius: '50%',
  backgroundColor: `light-dark(${ink(52)}, ${colors.gray[4]})`,
  boxShadow: `inset 0 0 0 1px ${ink(10)}`,
  selectors: {
    '&[data-tone=success]': { backgroundColor: `light-dark(${colors.teal[7]}, hsl(from ${colors.teal[5]} h 100% 44%))` },
    '&[data-tone=warning]': { backgroundColor: `light-dark(hsl(from ${colors.yellow[4]} h 100% 50%), hsl(from ${colors.yellow[3]} h 100% 50%))` },
    '&[data-tone=danger]': { backgroundColor: dangerFill },
    '&[data-tone=info]': { backgroundColor: `light-dark(${vars.color.focus}, hsl(from ${colors.blue[5]} h 100% 57%))` },
  },
  '@media': {
    [allowed]: { transition: feedback },
    '(forced-colors: active)': { backgroundColor: 'CanvasText' },
  },
});

export const badge = style({
  display: 'inline-flex',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '.375em',
  maxInlineSize: '100%',
  minBlockSize: '1.625em',
  minInlineSize: '1.625em',
  padding: '.125em .5625em',
  fontSize: '.8125em',
  fontWeight: 575,
  lineHeight: 1.375,
  fontVariantNumeric: 'tabular-nums',
  verticalAlign: 'middle',
  color: vars.color.text,
  backgroundColor: `color-mix(in srgb, currentColor 10%, light-dark(${alpha(colors.white, .25)}, ${alpha(colors.black, .3)}))`,
  borderRadius: '1em',
  overflowWrap: 'anywhere',
  selectors: {
    '&[data-tone=success]': { color: success },
    '&[data-tone=danger]': {
      color: danger,
      backgroundColor: `light-dark(${alpha(colors.red[1], .78)}, color-mix(in srgb, ${dangerFill} 17%, ${alpha(colors.black, .4)}))`,
    },
    '&[data-tone=warning]': { color: caution },
  },
  '@media': {
    [allowed]: { transition: feedback },
    '(forced-colors: active)': { border: '1px solid CanvasText' },
  },
});
export const indicator = style({
  position: 'relative',
  display: 'inline-flex',
  verticalAlign: 'middle',
  flexShrink: 0,
});
export const dot = style({
  display: 'block',
  inlineSize: '.625em',
  blockSize: '.625em',
  borderRadius: '50%',
  backgroundColor: vars.color.focus,
  boxShadow: `0 0 0 2px light-dark(${colors.white}, ${colors.gray[9]})`,
  selectors: {
    '&[data-position]': { position: 'absolute', insetInlineEnd: 0 },
    '&[data-position=top]': { insetBlockStart: 0 },
    '&[data-position=bottom]': { insetBlockEnd: 0 },
  },
  '@media': {
    [allowed]: {
      transition: `background-color ${quick}, opacity ${quick}, scale ${standard}`,
      '@starting-style': { opacity: 0, scale: '.65' },
    },
    '(forced-colors: active)': { background: 'Highlight', outline: '2px solid Canvas' },
  },
});
export const alert = style({
  display: 'flex',
  alignItems: 'flex-start',
  gap: '.75em',
  padding: '1em',
  minInlineSize: 0,
  overflowWrap: 'anywhere',
  backgroundColor: frost,
  border: rule,
  borderRadius: vars.glass.radius,
  backdropFilter: glassFilter,
  WebkitBackdropFilter: glassFilter,
});
export const sign = style({
  display: 'inline-flex',
  alignItems: 'center',
  minBlockSize: '1.375em',
  flexShrink: 0,
  color: vars.color.focus,
});
globalStyle(`${alert}[role=alert] > ${sign}`, { color: danger });
export const detail = style({
  display: 'grid',
  gap: '.25em',
  flex: 1,
  alignContent: 'start',
  fontSize: '.925em',
});
export const copy = style({ color: quiet, lineHeight: 1.55, overflowWrap: 'anywhere' });
export const dismiss = style({ margin: '-.5625em', alignSelf: 'start' });
export const status = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  padding: '1.25em .5em',
  gap: '.375em',
  textAlign: 'center',
  overflowWrap: 'anywhere',
});
globalStyle(`${status} h2`, {
  fontSize: '1.125em',
  fontWeight: 625,
  lineHeight: 1.4,
  letterSpacing: '-.01em',
});
globalStyle(`${status} > ${copy}`, { fontSize: '.925em', maxInlineSize: '36em', textWrap: 'pretty' });
export const actions = style({
  display: 'flex',
  justifyContent: 'center',
  flexWrap: 'wrap',
  gap: '.5em',
  marginBlockStart: '.625em',
});
export const symbol = style({
  display: 'inline-flex',
  color: quiet,
  marginBlockEnd: '.25em',
  selectors: {
    '&[data-status=success]': { color: success },
    '&[data-status=error]': { color: danger },
    '&[data-status=info]': { color: vars.color.focus },
  },
});
export const placeholder = style({
  display: 'block',
  maxInlineSize: '100%',
  backgroundColor: ink(12),
  flexShrink: 0,
  '@media': { '(forced-colors: active)': { outline: '1px solid GrayText' } },
});
export const spinner = style({
  display: 'inline-block',
  boxSizing: 'border-box',
  verticalAlign: 'middle',
  flexShrink: 0,
  inlineSize: '1.25em',
  blockSize: '1.25em',
  border: `max(2px,.14em) solid ${ink(16)}`,
  borderBlockStartColor: vars.color.focus,
  borderInlineEndColor: vars.color.focus,
  borderRadius: '50%',
  '@media': {
    [allowed]: { animation: `${spin} .75s linear infinite` },
    '(forced-colors: active)': { borderColor: 'GrayText', borderTopColor: 'Highlight' },
  },
});
export const busyArea = style({
  borderRadius: '.75em',
  position: 'relative',
});
globalStyle(`${busyArea} > [aria-busy]`, {
  '@media': { [allowed]: { transition: `opacity ${quick}, filter ${quick}` } },
});
globalStyle(`${busyArea} > [aria-busy=true]`, { opacity: 0.5, filter: 'blur(2px)' });
export const cover = style({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  borderRadius: 'inherit',
  backgroundColor: vars.color.surface,
  backdropFilter: 'blur(4px)',
  WebkitBackdropFilter: 'blur(4px)',
  zIndex: 1,
});
export const task = style({
  display: 'inline-flex',
  gap: '.625em',
  alignItems: 'center',
  fontWeight: 550,
  fontSize: '.875em',
});
export const toast = style([
  surfacePanel,
  {
    display: 'flex',
    alignItems: 'center',
    gap: '.625em',
    inlineSize: 'max-content',
    maxWidth: 'min(26em,calc(100vw - 2em))',
    padding: '.625em .5em .625em 1em',
    borderRadius: '.875em',
    insetInlineEnd: 'max(1em,env(safe-area-inset-right))',
    insetBlockEnd: 'calc(max(1em,env(safe-area-inset-bottom)) + var(--iu-toast-offset,0px))',
    selectors: { '&:not(:popover-open)': { display: 'none' } },
  },
]);
export const content = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.625em',
  alignItems: 'center',
  overflowWrap: 'anywhere',
  fontSize: '.925em',
  fontWeight: 500,
});

compactStyle(badge, { minBlockSize: '1.5em', minInlineSize: '1.5em', padding: '.0625em .5em' });
compactStyle(alert, { padding: '.625em .75em', gap: '.5em' });
compactStyle(detail, { gap: '.125em' });
compactStyle(dismiss, { margin: '-.375em' });
compactStyle(status, { paddingBlock: '.75em', gap: '.25em' });
compactStyle(actions, { marginBlockStart: '.375em' });
compactStyle(toast, { padding: '.375em .375em .375em .75em', gap: '.375em' });
