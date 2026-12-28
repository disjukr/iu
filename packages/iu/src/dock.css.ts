import { globalStyle, keyframes, style } from '@vanilla-extract/css';
import { colors } from './tokens.js';
import { alpha } from './color.js';
import { rowHeight } from './density.js';
import { focusRing, vars } from './root.css.js';
import { glassFilter, frost, hover, ink, lift, pressed, quiet, rule, selection } from './material.js';
import { allowed, feedback, quick, standard } from './motion.css.js';

const touch = '(pointer: coarse)';
export const dock = style({
  position: 'relative',
  isolation: 'isolate',
  fontSize: 14,
  minInlineSize: 0,
  minBlockSize: 0,
  overflow: 'auto',
  overscrollBehavior: 'contain',
  scrollbarWidth: 'thin',
  vars: { '--iu-dock-header': rowHeight, '--iu-dock-gap': '5px' },
  '@media': { [touch]: { vars: { '--iu-dock-gap': '9px' } } },
});
export const canvas = style({
  position: 'relative',
  height: '100%',
  selectors: { '&[data-dragging]': { cursor: 'grabbing', userSelect: 'none' } },
});
export const pane = style({
  position: 'absolute',
  overflow: 'hidden',
  container: 'pane / inline-size',
  backgroundColor: `light-dark(${alpha(colors.gray[2], 0.48)}, ${alpha(colors.gray[9], 0.5)})`,
  selectors: { '&[data-focused]:not([data-floating])': { backgroundColor: 'transparent' } },
  '@media': { [allowed]: { transition: feedback } },
});
export const bar = style({
  display: 'flex',
  alignItems: 'center',
  gap: '.2em',
  paddingInline: '.25em',
  blockSize: 'var(--iu-dock-header)',
  boxShadow: `inset 0 -1px ${ink(14)}`,
  overflow: 'hidden',
});
export const grip = style({
  flex: 'none',
  display: 'flex',
  touchAction: 'none',
  userSelect: 'none',
});
globalStyle(`${grip} > button`, {
  cursor: 'grab',
  blockSize: rowHeight,
  outlineOffset: '-2px',
  color: quiet,
  inlineSize: '1.875em',
  paddingInline: 0,
  '@media': { [touch]: { inlineSize: '2.25em' } },
});
globalStyle(`${grip} > button:active`, { cursor: 'grabbing' });
globalStyle(`${grip} [role=menu] > div`, {
  maxBlockSize: 'min(38em, calc(100dvh - 2.5em))',
});
export const tabs = style({
  display: 'flex',
  alignItems: 'center',
  minInlineSize: 0,
  height: '100%',
  flex: 1,
});
globalStyle(`${tabs} > button`, {
  flex: 'none',
  color: quiet,
  inlineSize: '1.75em',
  paddingInline: 0,
  '@media': { [touch]: { inlineSize: '2.25em' } },
});
export const strip = style({
  minInlineSize: 0,
  display: 'flex',
  alignItems: 'center',
  gap: '.125em',
  flex: 1,
  height: '100%',
  overflowX: 'auto',
  overscrollBehaviorX: 'contain',
  cursor: 'grab',
  touchAction: 'pan-x',
  scrollbarWidth: 'none',
  userSelect: 'none',
});
export const item = style({
  position: 'relative',
  display: 'flex',
  flex: '0 0 auto',
  alignItems: 'center',
  blockSize: '100%',
  maxInlineSize: 'min(15em, 100%)',
  borderRadius: '999px',
  isolation: 'isolate',
  color: quiet,
  selectors: {
    // Leave room around the glass without shrinking the tab's hit area.
    '&::after': {
      content: '""',
      position: 'absolute',
      zIndex: -1,
      inset: '2px 0',
      pointerEvents: 'none',
      borderRadius: 'inherit',
    },
    '&:hover::after': { backgroundColor: hover },
    '&[data-selected]': { color: vars.color.text },
    '&[data-selected]::after': { backgroundColor: frost, boxShadow: lift },
    '&[data-dragging]': { opacity: 0.5 },
    '&:has(:disabled)': { opacity: 0.55, pointerEvents: 'none' },
    '&[data-insert]::before': {
      content: '""',
      position: 'absolute',
      insetBlock: 2,
      insetInlineStart: '-1px',
      borderInlineStart: `2px solid ${vars.color.focus}`,
    },
    '&[data-insert=end]::before': { insetInlineStart: 'auto', insetInlineEnd: '-1px' },
  },
  '@media': {
    [allowed]: { transition: feedback, selectors: { '&::after': { transition: feedback } } },
    '(forced-colors: active)': {
      selectors: { '&[data-selected]': { outline: '2px solid Highlight', outlineOffset: '-2px' } },
    },
  },
});
globalStyle(`${pane}[data-focused] ${item}[data-selected]::after`, {
  backgroundColor: `color-mix(in srgb, ${frost} 55%, ${vars.color.surface})`,
});
const control = style([
  focusRing,
  {
    flex: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    color: 'inherit',
    borderRadius: 'inherit',
    cursor: 'pointer',
    selectors: { '&:focus-visible': { outlineOffset: '-2px' } },
  },
]);
export const tab = style([
  control,
  {
    flex: '1 1 auto',
    minInlineSize: 0,
    blockSize: '100%',
    gap: '.475em',
    paddingInline: '.875em',
    fontSize: 12.5,
    lineHeight: 1.35,
    fontWeight: 525,
    touchAction: 'pan-x',
    WebkitTouchCallout: 'none',
    selectors: {
      '&:not(:last-child)': { paddingInlineEnd: '.375em' },
      '&:active': { cursor: 'grabbing' },
      '&[data-dirty]::after': {
        content: '""',
        backgroundColor: 'currentColor',
        width: '.45em',
        height: '.45em',
        borderRadius: '50%',
        flex: 'none',
      },
    },
  },
]);
globalStyle(`${tab} > svg`, { flexShrink: 0 });
export const caption = style({ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
export const close = style([
  control,
  {
    inlineSize: 'max(22px, 1.5em)',
    blockSize: 'min(100%, max(22px, 1.5em))',
    touchAction: 'manipulation',
    marginInlineEnd: '.2em',
    opacity: 0.64,
    selectors: {
      '&:is(:hover,:focus-visible)': { backgroundColor: pressed, opacity: 1 },
      '&:active': { backgroundColor: ink(15) },
    },
    '@media': { [allowed]: { transition: feedback }, [touch]: { inlineSize: '32px', blockSize: '100%' } },
  },
]);
globalStyle(`${item}:not([data-selected]) > ${close}`, {
  '@media': { [touch]: { display: 'none' } },
});
export const content = style([
  focusRing,
  {
    position: 'absolute',
    overflow: 'auto',
    scrollbarWidth: 'thin',
    backgroundColor: `light-dark(${alpha(colors.white, 0.76)}, ${alpha(colors.gray[9], 0.85)})`,
    selectors: { '&:focus-visible': { outlineOffset: '-2px' }, '&[hidden]': { display: 'none' } },
    '@media': { [allowed]: { transition: `opacity ${quick}`, '@starting-style': { opacity: 0.5 } } },
  },
]);
export const divider = style({ position: 'absolute', zIndex: 1 });
const windowRadius = '.75em';
export const windowHandles = style({
  position: 'absolute',
  inset: 0,
  pointerEvents: 'none',
  vars: { '--iu-radius': windowRadius, '--iu-resize-outset': '6px' },
  '@media': { [touch]: { vars: { '--iu-resize-outset': '12px' } } },
});
export const windowHandle = style([
  control,
  {
    position: 'absolute',
    borderRadius: 0,
    touchAction: 'none',
    userSelect: 'none',
    selectors: { [`${windowHandles}:not([data-disabled]) > &`]: { pointerEvents: 'auto' } },
  },
]);
globalStyle(`${pane}[data-floating]`, {
  backgroundColor: 'transparent',
  border: `1px solid ${vars.color.border}`,
  borderRadius: windowRadius,
  boxShadow: `${vars.glass.shadow}, 0 6px 28px ${ink(21)}`,
});
globalStyle(`${pane}[data-floating] > ${bar}`, {
  // Keep descendants out of the rounded cutouts during browser hit testing.
  clipPath: `inset(0 round calc(${windowRadius} - 1px) calc(${windowRadius} - 1px) 0 0)`,
  backgroundColor: vars.color.surface,
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
  touchAction: 'none',
  cursor: 'grab',
  userSelect: 'none',
});
globalStyle(`${pane}[data-floating] > ${bar}:focus-visible`, {
  outline: `2px solid ${vars.color.focus}`,
  outlineOffset: '-2px',
});
// Keep a draggable area even when the strip overflows.
globalStyle(`${pane}[data-floating] ${tabs}`, {
  marginInlineEnd: '1.5em',
  maxInlineSize: 'calc(100% - 1.5em)',
});
// Only an overflowing strip needs horizontal touch panning.
globalStyle(`${pane}[data-floating] ${strip}:only-child`, { touchAction: 'none' });
globalStyle(`${content}[data-floating]`, {
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
  borderRadius: `0 0 ${windowRadius} ${windowRadius}`,
  clipPath: `inset(0 round 0 0 ${windowRadius} ${windowRadius})`,
  border: `1px solid ${vars.color.border}`,
  borderBlockStart: 'none',
});
// Enter as one window. Coordinates always follow the pointer immediately.
const detach = keyframes({ from: { opacity: 0.6, translate: '0 .25em' } });
globalStyle(`${pane}[data-floating], ${content}[data-floating]`, {
  '@media': { [allowed]: { animation: `${detach} ${quick}` } },
});
export const dropLayer = style({ position: 'absolute', pointerEvents: 'none' });
export const preview = style({
  pointerEvents: 'none',
  position: 'absolute',
  zIndex: 2,
  backgroundColor: selection,
  boxShadow: `inset 0 0 0 2px ${vars.color.focus}`,
  borderRadius: '.5em',
  inset: 3,
  selectors: {
    '&[data-edge=left]': { right: '50%' },
    '&[data-edge=right]': { left: '50%' },
    '&[data-edge=top]': { bottom: '50%' },
    '&[data-edge=bottom]': { top: '50%' },
  },
  '@media': {
    [allowed]: { transition: `inset ${standard}, opacity ${quick}`, '@starting-style': { opacity: 0 } },
  },
});
export const marker = style({
  position: 'absolute',
  zIndex: 10001,
  pointerEvents: 'none',
  maxInlineSize: '8em',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  padding: '.35em .625em',
  borderRadius: '.5em',
  border: rule,
  backgroundColor: vars.color.surface,
  backdropFilter: 'blur(14px)',
  boxShadow: vars.glass.shadow,
  fontSize: '.875em',
  fontWeight: 550,
});

globalStyle(`${dock}, ${strip}`, { '@media': { '(max-width: 680px)': { overscrollBehaviorX: 'auto' } } });
