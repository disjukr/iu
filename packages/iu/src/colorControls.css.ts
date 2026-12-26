import { compactStyle } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { alpha } from './color.js';
import { rtlStyle } from './direction.js';
import { focusRing, vars } from './root.css.js';
import { quiet, hover } from './material.js';
import { allowed, feedback, quick, standard } from './motion.css.js';
import { colors } from './tokens.js';
import { rail, thumb } from './slider.css.js';

// Checkerboard and gradients are opaque so samples never inherit the color of a glass surface.
const checker = {
  backgroundColor: colors.white,
  backgroundImage: `conic-gradient(${colors.gray[3]} 25%,transparent 25% 50%,${colors.gray[3]} 50% 75%,transparent 75%)`,
  backgroundSize: '.75em .75em',
};
export const swatch = style({
  ...checker,
  display: 'inline-grid',
  flexShrink: 0,
  position: 'relative',
  verticalAlign: 'middle',
  borderRadius: '.4375em',
  selectors: {
    '&::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      borderRadius: 'inherit',
      boxShadow: `inset 0 0 0 1px ${alpha(colors.black, 0.16)}, inset 0 0 0 2px ${alpha(colors.white, 0.14)}`,
    },
  },
  '@media': { '(forced-colors: active)': { forcedColorAdjust: 'none' } },
});
globalStyle(`${swatch} > span`, {
  borderRadius: 'inherit',
  gridArea: '1 / 1',
  blockSize: '100%',
  inlineSize: '100%',
});
export const picker = style({
  display: 'grid',
  gap: '.875em',
  gridTemplateColumns: 'minmax(0,1fr)',
  inlineSize: '100%',
  maxInlineSize: '21em',
});
export const samples = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.125em',
  alignItems: 'center',
  justifyContent: 'space-between',
});
export const sample = style([
  focusRing,
  {
    display: 'inline-grid',
    placeItems: 'center',
    cursor: 'pointer',
    borderRadius: '.625em',
    padding: '.1875em',
    background: 'transparent',
    border: '2px solid transparent',
    minBlockSize: '2.5em',
    minInlineSize: '2.375em',
    selectors: {
      '&:hover:enabled': { backgroundColor: hover },
      '&[aria-pressed=true]': { borderColor: vars.color.text },
      '&:disabled': { opacity: 0.5, cursor: 'not-allowed' },
      '&:active:enabled': { scale: '.95' },
    },
    '@media': { [allowed]: { transition: `${feedback}, scale ${quick}` } },
  },
]);
export const channels = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,7.25em),1fr))',
  gap: '.75em',
});
globalStyle(`${channels} input`, { width: '100%', fontVariantNumeric: 'tabular-nums' });
export const plane = style([
  focusRing,
  {
    display: 'grid',
    placeItems: 'center',
    isolation: 'isolate',
    position: 'relative',
    cursor: 'crosshair',
    touchAction: 'none',
    userSelect: 'none',
    aspectRatio: '1.65',
    borderRadius: '.625em',
    inlineSize: '100%',
    maxInlineSize: '21em',
    boxShadow: `inset 0 0 0 1px ${alpha(colors.black, 0.14)}, inset 0 0 0 2px ${alpha(colors.white, 0.15)}`,
    selectors: {
      '&[aria-disabled=true]': { cursor: 'default', opacity: 0.5 },
      '&[data-wheel]': { borderRadius: '50%', aspectRatio: '1', maxInlineSize: '15em', boxShadow: 'none' },
      '&[data-wheel]::before': {
        content: '""',
        position: 'absolute',
        inset: 0,
        borderRadius: '50%',
        background: 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)',
        maskImage: 'radial-gradient(closest-side,transparent calc(73% - 1px),black 73%)',
      },
    },
    '@media': { '(forced-colors: active)': { forcedColorAdjust: 'none' } },
  },
]);
export const hue = style({
  display: 'grid',
  alignItems: 'center',
  justifyItems: 'center',
  position: 'relative',
  pointerEvents: 'none',
  gap: '.25em',
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
  fontSize: '1.25em',
});
export const handle = style({
  position: 'absolute',
  pointerEvents: 'none',
  inlineSize: '1.125em',
  blockSize: '1.125em',
  borderRadius: '50%',
  translate: '-50% -50%',
  border: `2px solid ${colors.white}`,
  boxShadow: `inset 0 0 0 1px ${alpha(colors.black, 0.25)},0 0 0 1px ${alpha(colors.black, 0.62)},0 1px 4px ${alpha(colors.black, 0.3)}`,
  '@media': {
    [allowed]: {
      transition: `scale ${standard}`,
      selectors: { [`${plane}:is(:active,:focus-visible):not([aria-disabled=true]) &`]: { scale: '1.22' } },
    },
  },
});
export const channel = style({
  display: 'grid',
  minInlineSize: 0,
  gridTemplateColumns: 'minmax(0,1fr)',
  gap: 0,
});
export const channelRail = style([rail, { blockSize: '2.25em' }]);
export const track = style({
  ...checker,
  position: 'relative',
  marginInline: '-.375em',
  borderRadius: '1em',
  blockSize: '.8125em',
  pointerEvents: 'none',
  vars: { '--iu-channel-end': 'right' },
  '@media': { '(forced-colors: active)': { forcedColorAdjust: 'none' } },
});
rtlStyle(track, { vars: { '--iu-channel-end': 'left' } });
globalStyle(`${track} > span`, {
  position: 'absolute',
  inset: 0,
  borderRadius: 'inherit',
  boxShadow: `inset 0 0 0 1px ${alpha(colors.black, 0.14)}`,
});
export const knob = style([
  thumb,
  {
    border: `3px solid ${colors.white}`,
    boxShadow: `0 0 0 1px ${alpha(colors.black, 0.27)},0 1px 4px ${alpha(colors.black, 0.27)}`,
  },
]);

export const hex = style({ fontVariantNumeric: 'tabular-nums', letterSpacing: '.0125em', direction: 'ltr' });
export const number = style({ color: quiet, fontVariantNumeric: 'tabular-nums', fontWeight: 500 });

compactStyle([picker, channels], { gap: '.5em' });
compactStyle(`${plane}[data-wheel]`, { '@media': { '(pointer: fine)': { maxInlineSize: '12.5em' } } });
compactStyle(sample, {
  '@media': { '(pointer: fine)': { minBlockSize: '2em', minInlineSize: '2em', padding: '.125em' } },
});
compactStyle(channelRail, { '@media': { '(pointer: fine)': { blockSize: '1.75em' } } });
