import { compactStyle } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { alpha } from './color.js';
import { colors } from './tokens.js';
import { vars, focusRing } from './root.css.js';
import { glint, hover, ink, quiet, rule } from './material.js';
import { allowed, feedback } from './motion.css.js';
import { surfacePanel } from './primitives.css.js';

const depth = `${glint}, 0 2px 4px ${alpha(colors.black, 0.08)}, 0 18px 55px ${alpha(colors.black, 0.18)}`;
export const modal = style([
  surfacePanel,
  {
    inset: 0,
    margin: 'auto',
    width: 'min(27em, calc(100vw - 1.5em))',
    maxHeight: 'calc(100dvh - 1.5em)',
    padding: 0,
    overflow: 'hidden',
    boxShadow: depth,
    borderRadius: '1.125em',
    selectors: {
      '&::backdrop': {
        background: alpha(colors.black, 0.36),
        backdropFilter: 'blur(3px)',
        WebkitBackdropFilter: 'blur(3px)',
      },
      '&[role=alertdialog]': { width: 'min(24em, calc(100vw - 1.5em))' },
      '&[data-edge]': {
        margin: 0,
        borderRadius: 0,
        maxWidth: '100vw',
        maxHeight: '100dvh',
        height: '100dvh',
        width: 'min(24em, 100vw)',
      },
      '&[data-edge=start]': { insetInlineEnd: 'auto' },
      '&[data-edge=end]': { insetInlineStart: 'auto' },
      '&:is([data-edge=top], [data-edge=bottom])': {
        height: 'fit-content',
        width: '100vw',
        maxHeight: 'min(88dvh, 48em)',
      },
      '&[data-edge=bottom]': {
        insetBlockStart: 'auto',
        borderStartStartRadius: '1.25em',
        borderStartEndRadius: '1.25em',
        paddingBlockEnd: 'env(safe-area-inset-bottom)',
      },
      '&[data-edge=top]': {
        insetBlockEnd: 'auto',
        borderEndStartRadius: '1.25em',
        borderEndEndRadius: '1.25em',
        paddingBlockStart: 'env(safe-area-inset-top)',
      },
    },
  },
]);
export const frame = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr) auto',
  gridTemplateRows: 'auto minmax(0,1fr) auto',
  maxHeight: 'inherit',
  height: 'inherit',
  selectors: {
    [`${modal}:is([data-edge=top], [data-edge=bottom]) > &`]: {
      maxHeight: 'calc(min(88dvh, 48em) - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 2px)',
    },
  },
});
export const title = style({
  gridColumn: 1,
  gridRow: 1,
  alignSelf: 'center',
  fontSize: '1.125em',
  letterSpacing: '-.015em',
  fontWeight: 650,
  lineHeight: 1.35,
  paddingBlock: '1em .625em',
  paddingInlineStart: '1.11em',
  selectors: {
    [`${modal}[role=alertdialog] &`]: { paddingInlineEnd: '1.11em', gridColumn: '1 / -1' },
  },
});
export const body = style({
  gridColumn: '1 / -1',
  gridRow: 2,
  overflow: 'auto',
  overscrollBehavior: 'contain',
  padding: '.375em 1.25em 1.25em',
  scrollPaddingBlock: '.5em',
  selectors: {
    [`${modal}[role=alertdialog] &`]: { color: quiet, fontSize: '.925em', padding: '0 1.35em 1.35em' },
  },
});
export const close = style({
  gridColumn: 2,
  gridRow: 1,
  alignSelf: 'center',
  marginInline: '.5em .75em',
  marginBlock: '.75em .25em',
});
export const actions = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.5em',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gridColumn: '1 / -1',
  gridRow: 3,
  padding: '.875em 1.25em',
  borderBlockStart: rule,
  selectors: {
    [`${modal}[role=alertdialog] &`]: { borderBlockStart: 'none', paddingBlock: '.125em 1.25em' },
  },
});
export const preview = style({
  inlineSize: 'max-content',
  maxInlineSize: 'min(21em, calc(100vw - 1em))',
  padding: '1em',
  boxShadow: depth,
  selectors: { '&:focus': { outline: 'none' } },
});
export const compactPanel = style([
  surfacePanel,
  {
    display: 'grid',
    gridTemplateRows: 'auto minmax(0,1fr)',
    padding: 0,
    overflow: 'hidden',
    boxShadow: depth,
    maxWidth: '100vw',
    maxHeight: '100dvh',
    zIndex: 101,
    selectors: { '&:not(:popover-open)': { display: 'none' } },
  },
]);
export const bar = style({
  display: 'flex',
  minBlockSize: '2.25em',
  paddingInlineEnd: '.125em',
  boxShadow: `inset 0 -1px ${ink(14)}`,
});
export const panelClose = style({
  alignSelf: 'center',
  flexShrink: 0,
  inlineSize: '2.25em',
  blockSize: '2em',
  selectors: { '&:focus-visible': { outlineOffset: '-2px' } },
  '@media': { '(pointer: coarse)': { inlineSize: '2.5em', blockSize: '2.5em' } },
});
export const handle = style([
  focusRing,
  {
    display: 'flex',
    flex: 1,
    minInlineSize: 0,
    alignItems: 'center',
    gap: '.375em',
    paddingInline: '.625em',
    font: 'inherit',
    fontWeight: 600,
    background: 'transparent',
    color: 'inherit',
    cursor: 'move',
    touchAction: 'none',
    userSelect: 'none',
    textAlign: 'start',
    '@media': { [allowed]: { transition: feedback } },
    selectors: {
      '&:hover:not(:disabled)': { background: hover },
      '&:focus-visible': { outlineOffset: '-3px' },
      '&:disabled': { cursor: 'default' },
      '&[data-resize]': {
        color: quiet,
        position: 'absolute',
        bottom: 0,
        right: 0,
        cursor: 'nwse-resize',
        padding: '.5em .25em .25em .5em',
        borderTopLeftRadius: '.5em',
      },
    },
  },
]);
globalStyle(`${handle} > span`, {
  fontSize: '.875em',
  lineHeight: 1.4,
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
export const panelBody = style({
  overflow: 'auto',
  overscrollBehavior: 'contain',
  padding: '1em 1em 1.75em',
});
export const tour = style([preview, { inlineSize: 'min(20em,calc(100vw - 1.25em))' }]);
export const progress = style({
  color: quiet,
  fontSize: '.8125em',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
});

export const citation = style({
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'middle',
  maxInlineSize: '100%',
  fontWeight: 500,
  fontSize: '.8125em',
  lineHeight: 1.5,
  blockSize: '1.6em',
  borderRadius: '.5em',
  backgroundColor: ink(8),
  color: vars.color.text,
  whiteSpace: 'nowrap',
  '@media': { [allowed]: { transition: feedback } },
  selectors: { '&:hover': { backgroundColor: ink(13) } },
});
globalStyle(`${citation} > a`, {
  display: 'block',
  minInlineSize: 0,
  color: 'inherit',
  maxInlineSize: '15em',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  paddingInline: '.5em',
  textDecoration: 'none',
  borderRadius: '.375em',
});
globalStyle(`${citation} > a:has(+button)`, { paddingInlineEnd: '.125em' });
globalStyle(`${citation} > a:hover`, { textDecoration: 'underline' });
export const peek = style([
  focusRing,
  {
    display: 'inline-grid',
    placeItems: 'center',
    inlineSize: '1.875em',
    blockSize: '1.875em',
    flexShrink: 0,
    cursor: 'pointer',
    backgroundColor: 'transparent',
    borderRadius: '.375em',
    selectors: { '&:hover,&[aria-expanded=true]': { backgroundColor: ink(9) } },
  },
]);
globalStyle(`${peek} > svg`, { '@media': { [allowed]: { transition: 'rotate 140ms ease-out' } } });
globalStyle(`${peek}[aria-expanded=true] > svg`, { rotate: '180deg' });
export const source = style([
  preview,
  {
    whiteSpace: 'normal',
    lineHeight: 1.5,
    fontSize: '1rem',
    fontWeight: 400,
    overflowWrap: 'anywhere',
    selectors: { '&:popover-open': { display: 'grid', gap: '.5em' } },
  },
]);
globalStyle(`${source} > span`, { color: quiet, fontSize: '.875em' });

compactStyle(title, { fontSize: '1em', paddingBlock: '.75em .5em', paddingInlineStart: '.875em' });
compactStyle(body, { padding: '.25em .875em .875em' });
compactStyle(`${modal}[role=alertdialog] ${body}`, { padding: '0 1em 1em' });
compactStyle(actions, { padding: '.5em .875em', gap: '.375em' });
compactStyle(`${modal}[role=alertdialog] ${actions}`, { paddingBlockEnd: '.875em' });
compactStyle(`${frame} > ${close}`, {
  minBlockSize: '2em',
  minInlineSize: '2em',
  padding: 0,
  marginBlock: '.375em .125em',
  marginInline: '.25em .375em',
});
compactStyle(preview, { padding: '.75em' });
compactStyle(bar, { minBlockSize: '2em' });
compactStyle(panelBody, { padding: '.625em .75em 1.5em' });
