import { compactStyle } from './density.js';
import { style, globalStyle } from '@vanilla-extract/css';
import { focusRing, vars } from './root.css.js';
import { ink, rule } from './material.js';
import { allowed, feedback, quick } from './motion.css.js';
import { scroller } from './primitives.css.js';

export const group = style({ minInlineSize: 0, overflowWrap: 'anywhere' });
export const masonry = style([group, { vars: { '--iu-column-gap': '1em' }, columnGap: 'var(--iu-column-gap)' }]);
globalStyle(`${masonry} > *`, { breakInside: 'avoid', marginBlockEnd: 'var(--iu-column-gap)' });
export const ratio = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  gridTemplateRows: 'minmax(0,1fr)',
  inlineSize: '100%',
  minBlockSize: 0,
  position: 'relative',
  overflow: 'hidden',
});
globalStyle(`:where(${ratio}) > :where(img,video,iframe,svg)`, {
  inlineSize: '100%',
  blockSize: '100%',
  objectFit: 'cover',
});
export const scroll = style([
  scroller,
  {
    scrollbarGutter: 'stable',
    scrollbarColor: `${ink(32)} transparent`,
    scrollPaddingBlock: '.625em',
    borderRadius: '.5em',
    overscrollBehavior: 'contain',
    outlineOffset: '2px',
    vars: { '--iu-shadow-start': 'transparent', '--iu-shadow-end': 'transparent' },
    boxShadow:
      'inset 0 .875em .75em -.875em var(--iu-shadow-start), inset 0 -.875em .75em -.875em var(--iu-shadow-end)',
    selectors: {
      '&[data-above]': { vars: { '--iu-shadow-start': ink(28) } },
      '&[data-below]': { vars: { '--iu-shadow-end': ink(28) } },
    },
    '@media': { [allowed]: { transition: `box-shadow ${quick}` } },
  },
]);
export const boundary = style({
  alignSelf: 'stretch',
  border: 0,
  borderBlockStart: rule,
  marginInlineStart: 'var(--iu-indent)',
  flexShrink: 0,
  selectors: {
    '&[data-vertical]': {
      minBlockSize: '1em',
      borderBlockStart: 0,
      borderInlineStart: rule,
      marginInlineStart: 0,
      marginBlockStart: 'var(--iu-indent)',
    },
  },
});
export const split = style({
  display: 'flex',
  minInlineSize: 0,
  overflow: 'hidden',
  border: rule,
  borderRadius: vars.glass.radius,
});
export const pane = style([group, scroller, { padding: '.875em', scrollbarColor: `${ink(24)} transparent` }]);
export const handle = style([
  focusRing,
  {
    display: 'grid',
    placeItems: 'center',
    position: 'relative',
    flex: '0 0 1.25em',
    touchAction: 'none',
    userSelect: 'none',
    selectors: {
      '&:focus-visible': { outlineOffset: '-3px' },
      '&::before': {
        content: '""',
        position: 'absolute',
        blockSize: '100%',
        inlineSize: 1,
        backgroundColor: ink(18),
      },
      '&::after': {
        content: '""',
        position: 'absolute',
        borderRadius: '.25em',
        blockSize: '1.875em',
        inlineSize: '.25em',
        backgroundColor: ink(40),
        '@media': { [allowed]: { transition: feedback } },
      },
      '&[aria-orientation=horizontal]::before': { blockSize: 1, inlineSize: '100%' },
      '&[aria-orientation=horizontal]::after': { blockSize: '.25em', inlineSize: '1.875em' },
      '&:is(:hover,:focus-visible,:active):not([aria-disabled=true])::after': {
        backgroundColor: vars.color.focus,
      },
      '&[aria-disabled=true]': { opacity: 0.6 },
    },
    '@media': {
      '(pointer:coarse)': { flexBasis: '1.75em' },
      '(forced-colors: active)': { selectors: { '&::after': { backgroundColor: 'CanvasText' } } },
    },
  },
]);

globalStyle(`${split}[data-flush]`, { border: 0, borderRadius: 0 });
globalStyle(`${split}[data-flush] > ${pane}`, { padding: 0 });
globalStyle(`${split}[data-flush] > ${handle}`, {
  flexBasis: '.75em',
  '@media': { '(pointer:coarse)': { flexBasis: '1.375em' } },
});
compactStyle(pane, { padding: '.5em' });
compactStyle(masonry, { vars: { '--iu-column-gap': '.625em' } });
