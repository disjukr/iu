import { rtlStyle } from './direction.js';
import { createVar, globalStyle, keyframes, style } from '@vanilla-extract/css';

// Components stay in their final state unless motion is enabled.
export const allowed = '(prefers-reduced-motion: no-preference)';
export const ease = 'cubic-bezier(.2, 0, 0, 1)';
export const quick = `140ms ${ease}`;
export const standard = `200ms ${ease}`;
export const feedback = `background-color ${quick}, border-color ${quick}, color ${quick}, box-shadow ${quick}`;
export const spin = keyframes({ to: { transform: 'rotate(360deg)' } });

export const fade = style({
  '@media': { [allowed]: { transition: `opacity ${quick}`, '@starting-style': { opacity: 0 } } },
});

export const enter = style({
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, translate ${standard}`,
      '@starting-style': { opacity: 0, translate: '0 .25em' },
    },
  },
});

// Keep the hit target and surrounding text still when a choice is confirmed.
const tick = keyframes({
  from: { opacity: 0.45, scale: '.75' },
  '60%': { opacity: 1, scale: '1.12' },
  to: { scale: '1' },
});
export const confirmedIcon = style({});
globalStyle(`${confirmedIcon} > svg:first-child`, {
  '@media': { [allowed]: { animation: `${tick} ${standard}` } },
});

// Only zoom is interpolated. Panning must stay attached to the pointer.
export const zoomable = style({
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, scale ${standard}`,
      '@starting-style': { opacity: 0 },
    },
  },
});

// A grid track follows the content's natural height, including wrapped or async content.
// Inert removes descendant controls from focus as soon as the disclosure closes.
export const fold = style({
  '@media': {
    [allowed]: {
      display: 'grid',
      gridTemplateRows: '1fr',
      transition: `grid-template-rows ${standard}, opacity ${quick}, visibility 200ms`,
      selectors: {
        '&[hidden]': {
          gridTemplateRows: '0fr',
          opacity: 0,
          visibility: 'hidden',
          pointerEvents: 'none',
        },
      },
    },
  },
});
export const foldBody = style({
  '@media': { [allowed]: { minBlockSize: 0, overflow: 'clip', overflowClipMargin: '4px' } },
});

const travel = createVar();
export const deck = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  overflow: 'clip',
  overflowClipMargin: '4px',
  vars: { [travel]: '1.5em' },
  selectors: {
    '&[data-backward=true]': { vars: { [travel]: '-1.5em' } },
  },
});
rtlStyle(`${deck}[data-backward=false]`, { vars: { [travel]: '-1.5em' } });
rtlStyle(`${deck}[data-backward=true]`, { vars: { [travel]: '1.5em' } });
const arrive = keyframes({
  from: { opacity: 0, translate: `${travel} 0` },
  to: { opacity: 1, translate: '0 0' },
});
// Share one grid cell so different slide heights never move the controls.
// Inactive slides are inert and invisible, including during rapid reversals.
export const slide = style({
  display: 'block',
  gridArea: '1 / 1',
  selectors: {
    '&[hidden]': { opacity: 0, pointerEvents: 'none', visibility: 'hidden' },
  },
  '@media': {
    [allowed]: {
      selectors: {
        '&:not([hidden])': { animation: `${arrive} ${standard}` },
        '&[hidden][data-leaving]': {
          translate: `calc(-1 * ${travel}) 0`,
          transition: `opacity ${quick}, translate ${standard}, visibility 200ms`,
        },
      },
    },
  },
});

// Keep native top-layer geometry and focus management. Browsers without discrete
// transitions still show/hide the surface using the native open state.
const offset = createVar();
const zoom = createVar();
function layer(closed: string, duration: string) {
  const from = { opacity: 0, translate: offset, scale: zoom };
  return style({
    vars: { [offset]: '0 0', [zoom]: '1' },
    '@media': {
      [allowed]: {
        transition: `opacity ${quick}, translate ${duration}, scale ${duration}, display ${duration} allow-discrete, overlay ${duration} allow-discrete`,
        selectors: { [closed]: { ...from, pointerEvents: 'none' } },
        '@starting-style': from,
      },
    },
  });
}

export const panel = layer('&:not(:popover-open)', standard);
globalStyle(panel, { vars: { [offset]: '0 .25em' } });
export const tooltip = layer('&:not(:popover-open)', quick);
export const popover = layer('&:not(:popover-open)', quick);
globalStyle(`${popover}[data-side=bottom]`, { vars: { [offset]: '0 -.25em' } });
globalStyle(`${popover}[data-side=top]`, { vars: { [offset]: '0 .25em' } });
globalStyle(`${popover}[data-side=left]`, { vars: { [offset]: '.25em 0' } });
globalStyle(`${popover}[data-side=right]`, { vars: { [offset]: '-.25em 0' } });

// Start with the shortcuts nearest the trigger. Cap the stagger even for long lists.
const reveal = keyframes({ from: { translate: offset, opacity: 0.5 }, to: { translate: '0 0', opacity: 1 } });
export const shortcuts = style({});
globalStyle(`${shortcuts} > button`, {
  '@media': { [allowed]: { animation: `${reveal} ${quick} 40ms backwards` } },
});
for (const [side, edge] of [
  ['top', 'nth-last-child'],
  ['bottom', 'nth-child'],
]) {
  const items = `${popover}[data-side=${side}] ${shortcuts} > button`;
  globalStyle(`${items}:${edge}(1)`, { animationDelay: '0ms' });
  globalStyle(`${items}:${edge}(2)`, { animationDelay: '20ms' });
}

export const dialog = layer('&:not([open])', standard);
globalStyle(`${dialog}:not([data-edge])`, { vars: { [offset]: '0 .5em', [zoom]: '.98' } });
globalStyle(`${dialog}[data-edge=top]`, { vars: { [offset]: '0 -100%' } });
globalStyle(`${dialog}[data-edge=bottom]`, { vars: { [offset]: '0 100%' } });
globalStyle(`${dialog}[data-edge=start]`, { vars: { [offset]: '-100% 0' } });
globalStyle(`${dialog}[data-edge=end]`, { vars: { [offset]: '100% 0' } });
rtlStyle(`${dialog}[data-edge=start]`, { vars: { [offset]: '100% 0' } });
rtlStyle(`${dialog}[data-edge=end]`, { vars: { [offset]: '-100% 0' } });
globalStyle(`${dialog}::backdrop`, {
  '@media': {
    [allowed]: {
      transition: `opacity ${standard}, display ${standard} allow-discrete, overlay ${standard} allow-discrete`,
      '@starting-style': { opacity: 0 },
    },
  },
});
globalStyle(`${dialog}:not([open])::backdrop`, { opacity: 0, pointerEvents: 'none' });

export const notice = style({
  '@media': {
    [allowed]: {
      transition: `opacity ${quick}, translate ${standard}`,
      '@starting-style': { opacity: 0, translate: '0 .75em' },
      selectors: { '&[inert]': { opacity: 0, translate: '0 .5em', pointerEvents: 'none' } },
    },
  },
});
export const overlay = style([fade, { selectors: { '&[inert]': { opacity: 0, pointerEvents: 'none' } } }]);

const pulse = keyframes({ '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.55 } });
export const skeleton = style({
  '@media': { [allowed]: { animation: `${pulse} 1.6s ease-in-out infinite` } },
});
