import { compactStyle } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { alpha } from './color.js';
import { colors } from './tokens.js';
import { rtlStyle } from './direction.js';
import { vars, focusRing } from './root.css.js';
import { allowed, fade, feedback, quick } from './motion.css.js';
import { glint, hover, ink, quiet } from './material.js';

export const imageFrame = style({
  display: 'inline-grid',
  verticalAlign: 'middle',
  gridTemplateColumns: 'minmax(0, 1fr)',
  inlineSize: 'fit-content',
  maxInlineSize: '100%',
  overflow: 'clip',
});
globalStyle(`${imageFrame} > *`, { gridArea: '1 / 1', maxInlineSize: '100%' });
export const image = style([
  fade,
  {
    maxInlineSize: '100%',
    blockSize: 'auto',
    verticalAlign: 'middle',
    selectors: {
      [`${imageFrame} > &:not(:last-child)`]: { opacity: 0 },
    },
  },
]);
export const imagePlaceholder = style({
  display: 'grid',
  placeItems: 'center',
  overflow: 'hidden',
  pointerEvents: 'none',
});
export const imageFallback = style([
  fade,
  {
    display: 'inline-grid',
    verticalAlign: 'middle',
    textAlign: 'center',
    backgroundColor: hover,
    color: quiet,
    overflow: 'hidden',
    maxInlineSize: '100%',
    placeItems: 'center',
    overflowWrap: 'anywhere',
  },
]);
const avatarBase = {
  display: 'inline-grid',
  flexShrink: 0,
  placeItems: 'center',
  inlineSize: '2.5em',
  blockSize: '2.5em',
  borderRadius: '50%',
  backgroundColor: `light-dark(${colors.gray[2]},${colors.gray[7]})`,
  boxShadow: `inset 0 0 0 1px ${ink(8)}, ${glint}`,
  color: vars.color.text,
  overflow: 'hidden',
  fontWeight: 600,
  verticalAlign: 'middle',
};
export const avatar = style([avatarBase, { position: 'relative', isolation: 'isolate' }]);
globalStyle(`${avatar} > span`, { gridArea: '1 / 1' });
export const initials = style({
  fontSize: '.875em',
  lineHeight: 1,
  letterSpacing: '-.02em',
  whiteSpace: 'nowrap',
});
globalStyle(`${avatar} > img`, {
  position: 'absolute',
  inset: 0,
  inlineSize: '100%',
  blockSize: '100%',
  objectFit: 'cover',
});
export const avatars = style({
  display: 'flex',
  alignItems: 'center',
  minBlockSize: '2.5em',
  isolation: 'isolate',
  paddingInline: '.125em',
});
const ring = `0 0 0 2px light-dark(${colors.gray[0]},${colors.gray[9]})`;
globalStyle(`${avatars} > :is(span,button)`, { boxShadow: ring });
globalStyle(`${avatars} > :is(span,button):not(:first-child)`, { marginInlineStart: '-.5em' });
export const peopleButton = style([
  avatarBase,
  focusRing,
  {
    position: 'relative',
    cursor: 'pointer',
    minInlineSize: '2.5em',
    width: 'max-content',
    paddingInline: '.375em',
    borderRadius: '6em',
    fontVariantNumeric: 'tabular-nums',
    backgroundColor: `light-dark(${colors.gray[1]},${colors.gray[8]})`,
    selectors: {
      '&:hover': { backgroundColor: `light-dark(${colors.gray[3]},${colors.gray[7]})` },
      '&:active': { scale: '.95' },
    },
    '@media': { [allowed]: { transition: `${feedback}, scale ${quick}` } },
  },
]);
export const people = style({
  width: 'min(18em, calc(100vw - 1.5em))',
  maxHeight: 'min(22em, 55dvh)',
  padding: '.5em',
  overscrollBehavior: 'contain',
  overflowY: 'auto',
  scrollPadding: '.5em',
});
globalStyle(`${people} li`, {
  display: 'flex',
  alignItems: 'center',
  gap: '.75em',
  padding: '.375em .5em',
  fontSize: '.875em',
  overflowWrap: 'anywhere',
});
export const qr = style({
  display: 'block',
  maxInlineSize: '100%',
  blockSize: 'auto',
  backgroundColor: colors.white,
  shapeRendering: 'crispEdges',
  forcedColorAdjust: 'none',
  borderRadius: '.375em',
  boxShadow: `0 0 0 1px ${ink(10)}`,
});

export const carousel = style({
  display: 'grid',
  gap: '.875em',
  gridTemplateColumns: 'minmax(0, 1fr)',
  minInlineSize: 0,
});
export const carouselDeck = style([focusRing, { touchAction: 'pan-y pinch-zoom' }]);
globalStyle(`${carouselDeck} img`, { userSelect: 'none' });
export const carouselNav = style({
  display: 'flex',
  gap: '.875em',
  alignItems: 'center',
  justifyContent: 'center',
  flexWrap: 'wrap',
});
export const arrow = style({
  inlineSize: '2.5em',
  blockSize: '2.5em',
  selectors: {
    'button&': { borderRadius: '50%', padding: 0 },
    '&[aria-disabled=true]': { opacity: 0.45, cursor: 'default', boxShadow: 'none' },
  },
});
rtlStyle(`${arrow} > svg`, { transform: 'scaleX(-1)' });
export const position = style({
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 500,
  color: quiet,
  fontSize: '.875em',
  minInlineSize: '3em',
  textAlign: 'center',
  whiteSpace: 'nowrap',
});
export const playback = style({
  inlineSize: '2.5em',
  blockSize: '2.5em',
  selectors: { 'button&': { borderRadius: '50%' } },
});

export const viewer = style({ selectors: { 'dialog&': { width: 'min(56em,calc(100vw - 1.5em))' } } });
export const viewerContent = style({
  containerType: 'inline-size',
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: '1em',
});
export const viewport = style([
  focusRing,
  {
    borderRadius: '.75em',
    display: 'grid',
    placeItems: 'center',
    aspectRatio: '8 / 5',
    width: '100%',
    maxBlockSize: 'max(9em, min(57dvh, calc(100dvh - 13em)))',
    gridTemplate: 'minmax(0,1fr) / minmax(0,1fr)',
    backgroundColor: ink(7),
    overflow: 'hidden',
    touchAction: 'none',
    userSelect: 'none',
    cursor: 'zoom-in',
    selectors: { '&[data-zoomed]': { cursor: 'grab' }, '&[data-zoomed]:active': { cursor: 'grabbing' } },
  },
]);
export const photo = style({
  selectors: {
    [`${viewport} > &`]: { display: 'block', width: '100%', height: '100%', objectFit: 'scale-down' },
  },
});
export const controls = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.125em',
  flexWrap: 'wrap',
  justifyContent: 'center',
});
export const viewerControls = style({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '.375em .5em',
  '@container': { '(max-width: 19.5em)': { justifyContent: 'center' } },
});
export const zoomLevel = style({
  fontVariantNumeric: 'tabular-nums',
  minInlineSize: '3.75em',
  minBlockSize: '2.75em',
  selectors: { 'button&': { fontSize: '.875em' } },
});
export const tool = style({
  inlineSize: '2.5em',
  blockSize: '2.5em',
  fontVariantNumeric: 'tabular-nums',
  selectors: { 'button&': { borderRadius: '.625em', padding: 0 } },
});

export const cropper = style({ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '.75em' });
export const stage = style([
  focusRing,
  {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: '.75em',
    touchAction: 'none',
    userSelect: 'none',
    backgroundColor: ink(7),
  },
]);
globalStyle(`${stage} img`, { display: 'block', width: '100%', height: 'auto', pointerEvents: 'none' });
const mask = (amount: number) =>
  `0 0 0 1px ${alpha(colors.black, 0.28)},0 0 0 100vmax ${alpha(colors.black, amount)}`;
export const cropSelection = style({
  position: 'absolute',
  border: `1px solid ${colors.white}`,
  boxShadow: mask(0.5),
  selectors: {
    '&:not([data-disabled])': { cursor: 'move' },
    ':active > &:not([data-disabled])': { boxShadow: mask(0.32) },
    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      borderColor: alpha(colors.white, 0.55),
      borderStyle: 'solid',
      opacity: 0.45,
      pointerEvents: 'none',
    },
    '&::before': { inset: '0 33.3333%', borderWidth: '0 1px' },
    '&::after': { inset: '33.3333% 0', borderWidth: '1px 0' },
    ':active > &::before, :active > &::after': { opacity: 1 },
  },
  '@media': { [allowed]: { transition: `box-shadow ${quick}` } },
});
export const handle = style({
  position: 'absolute',
  display: 'grid',
  placeItems: 'center',
  width: '2em',
  height: '2em',
  zIndex: 1,
  selectors: {
    '&[data-corner^=n]': { top: '-1em' },
    '&[data-corner^=s]': { bottom: '-1em' },
    '&[data-corner$=w]': { left: '-1em' },
    '&[data-corner$=e]': { right: '-1em' },
    '&:is([data-corner=se],[data-corner=nw])': { cursor: 'nwse-resize' },
    '&:is([data-corner=ne],[data-corner=sw])': { cursor: 'nesw-resize' },
    '&::before': {
      content: '""',
      height: '.875em',
      width: '.875em',
      backgroundColor: colors.white,
      borderRadius: '50%',
      boxShadow: `0 1px 5px ${alpha(colors.black, 0.35)}`,
    },
    '&:hover::before': { scale: '1.12' },
    [`${cropSelection}[data-disabled] > &`]: { display: 'none' },
  },
  '@media': { [allowed]: { selectors: { '&::before': { transition: `scale ${quick}` } } } },
});
export const cropBar = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '.375em',
  flexWrap: 'wrap',
});
export const axes = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,9em),1fr))',
  gap: '.75em 1.375em',
});
export const dimensions = style({
  display: 'inline-block',
  fontSize: '.875em',
  fontWeight: 450,
  marginInlineStart: '.375em',
  fontVariantNumeric: 'tabular-nums',
  color: quiet,
});

compactStyle(avatar, { inlineSize: '2em', blockSize: '2em' });
compactStyle(avatars, { minBlockSize: '2em' });
compactStyle(peopleButton, { minInlineSize: '2em', blockSize: '2em', paddingInline: '.25em' });
compactStyle(`${people} li`, { gap: '.5em', paddingBlock: '.25em' });
compactStyle(`${carouselNav}, ${viewerContent}, ${cropper}`, { gap: '.5em' });
compactStyle(`${arrow}, ${playback}, ${tool}`, {
  '@media': { '(pointer: fine)': { inlineSize: '2em', blockSize: '2em' } },
});
