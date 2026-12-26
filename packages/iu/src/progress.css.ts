import { createVar, globalStyle, keyframes, style } from '@vanilla-extract/css';
import { rtlStyle } from './direction.js';
import { allowed, standard } from './motion.css.js';
import { ink } from './material.js';
import { colors } from './tokens.js';
import { vars } from './root.css.js';
const tint = ink(12);
export const circular = style({
  display: 'inline-grid',
  placeItems: 'center',
  inlineSize: '2em',
  blockSize: '2em',
  flexShrink: 0,
  verticalAlign: 'middle',
});

export const ring = style({
  '@media': {
    [allowed]: {
      transition: `stroke-dasharray ${standard}`,
      '@starting-style': { strokeDasharray: '0 100' },
    },
  },
});

// Paint the fill on the native progress element. Its accessible value changes
// immediately, and forced colors can use the platform's own presentation.
const sweep = keyframes({
  from: { backgroundPosition: '-55% 0' },
  to: { backgroundPosition: '155% 0' },
});
const custom = '(forced-colors: none)';
export const fill = createVar();
export const line = style({
  maxInlineSize: '100%',
  inlineSize: '100%',
  verticalAlign: 'middle',
  flex: '0 1 auto',
  accentColor: vars.color.focus,
  '@media': {
    [custom]: {
      appearance: 'none',
      blockSize: '.5em',
      border: 0,
      borderRadius: '1em',
      overflow: 'hidden',
      backgroundColor: tint,
      backgroundImage: `linear-gradient(${vars.color.focus}, ${vars.color.focus})`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${fill} 100%`,
      selectors: { '&:indeterminate': { backgroundPosition: 'center', backgroundSize: '35% 100%' } },
    },
    [`${custom} and ${allowed}`]: {
      selectors: { '&:indeterminate': { animation: `${sweep} 1.4s ease-in-out infinite` } },
    },
  },
});
globalStyle(`${line}:not(:indeterminate)`, {
  '@media': {
    [`${custom} and ${allowed}`]: {
      transition: `background-size ${standard}`,
      '@starting-style': { backgroundSize: '0% 100%' },
    },
  },
});
rtlStyle(`${line}:not(:indeterminate)`, { backgroundPosition: 'right' });
rtlStyle(`${line}:indeterminate`, { animationDirection: 'reverse' });
for (const part of ['-webkit-progress-bar', '-webkit-progress-value', '-moz-progress-bar']) {
  globalStyle(`${line}::${part}`, { '@media': { [custom]: { background: 'transparent' } } });
}

export const meter = style({
  maxInlineSize: '100%',
  inlineSize: '100%',
  verticalAlign: 'middle',
  '@media': {
    [custom]: {
      appearance: 'none',
      blockSize: '.625em',
      border: 0,
      borderRadius: '1em',
      background: tint,
      overflow: 'hidden',
    },
  },
});
globalStyle(`${meter}::-webkit-meter-bar`, {
  '@media': { [custom]: { background: 'transparent', border: 'none', blockSize: '.625em' } },
});
for (const [part, tone] of [
  ['-webkit-meter-optimum-value', vars.color.focus],
  ['-webkit-meter-suboptimum-value', `light-dark(${colors.orange[8]}, ${colors.orange[4]})`],
  ['-webkit-meter-even-less-good-value', `light-dark(${colors.red[8]}, ${colors.red[4]})`],
  ['-moz-meter-bar', 'var(--iu-meter-ink)'],
]) {
  globalStyle(`${meter}::${part}`, {
    '@media': {
      [custom]: { background: tone, borderRadius: '1em' },
      [allowed]: { transition: `width ${standard},background-color ${standard}` },
    },
  });
}
for (const [state, color] of [
  ['optimum', vars.color.focus],
  ['sub-optimum', colors.orange[7]],
  ['sub-sub-optimum', colors.red[7]],
]) {
  globalStyle(`${meter}:-moz-meter-${state}`, { vars: { '--iu-meter-ink': color } });
}
