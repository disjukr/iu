import { createVar, globalStyle, keyframes, style } from '@vanilla-extract/css';
import { rtlStyle } from './direction.js';
import { allowed, standard } from './motion.css.js';
import { tint } from './primitives.css.js';
import { vars } from './root.css.js';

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

export const meter = style({ maxInlineSize: '100%', appearance: 'auto' });
for (const part of [
  '-webkit-meter-optimum-value',
  '-webkit-meter-suboptimum-value',
  '-webkit-meter-even-less-good-value',
  '-moz-meter-bar',
]) {
  globalStyle(`${meter}::${part}`, {
    '@media': { [allowed]: { transition: `width ${standard}, background-color ${standard}` } },
  });
}
