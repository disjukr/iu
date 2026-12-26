import { globalStyle, style } from '@vanilla-extract/css';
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
