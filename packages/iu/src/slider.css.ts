import { compactStyle } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { rtlStyle } from './direction.js';
import { alpha } from './color.js';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { ink, labelText, lift, selection } from './material.js';
import { allowed, quick } from './motion.css.js';

const { focus, text } = vars.color;
export const label = style({
  ...labelText,
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'space-between',
  gap: '.375em',
});
export const value = style({ fontVariantNumeric: 'tabular-nums', fontWeight: 500, whiteSpace: 'nowrap' });
export const rail = style({
  display: 'grid',
  alignItems: 'center',
  blockSize: '2.75em',
  position: 'relative',
  marginInline: '.6875em',
  selectors: { '&:has(input:disabled)': { opacity: 0.5 } },
});
export const track = style({
  position: 'relative',
  blockSize: '.375em',
  borderRadius: '1em',
  backgroundColor: ink(16),
  boxShadow: `inset 0 1px 1px ${ink(10)}`,
  pointerEvents: 'none',
  '@media': { '(forced-colors: active)': { backgroundColor: 'GrayText', forcedColorAdjust: 'none' } },
});
export const fill = style({
  position: 'absolute',
  insetBlock: 0,
  borderRadius: 'inherit',
  backgroundColor: focus,
  '@media': { '(forced-colors: active)': { backgroundColor: 'Highlight' } },
});
export const thumb = style({
  pointerEvents: 'none',
  position: 'absolute',
  display: 'grid',
  placeItems: 'center',
  marginInlineStart: '-.6875em',
  inlineSize: '1.375em',
  blockSize: '1.375em',
  border: `1px solid ${ink(22)}`,
  borderRadius: '50%',
  backgroundColor: `light-dark(${colors.white}, ${colors.gray[1]})`,
  boxShadow: `${lift}, 0 2px 4px ${alpha(colors.black, 0.11)}`,
  '@media': { [allowed]: { transition: `box-shadow ${quick}, scale ${quick}` } },
  selectors: {
    'input:focus-visible + &': { zIndex: 1, outline: `2px solid ${focus}`, outlineOffset: 3 },
    'input:where(:hover:enabled,:active:enabled) + &': { boxShadow: `${lift}, 0 0 0 .375em ${selection}` },
    'input:active:enabled + &': { zIndex: 1, '@media': { [allowed]: { scale: '1.08' } } },
  },
});

// Keep native pointer capture, step rounding, keyboard commands and form values.
// Split only the invisible hit areas. When the two handles meet each keeps half.
export const input = style({
  position: 'absolute',
  appearance: 'none',
  opacity: 0,
  cursor: 'pointer',
  color: text,
  font: 'inherit',
  margin: 0,
  padding: 0,
  insetInlineStart: '-.6875em',
  blockSize: '100%',
  inlineSize: 'calc(100% + 1.375em)',
  touchAction: 'pan-y',
  selectors: { '&:disabled': { cursor: 'not-allowed' } },
});
for (const pseudo of ['::-webkit-slider-thumb', '::-moz-range-thumb']) {
  globalStyle(`${input}${pseudo}`, {
    appearance: 'none',
    border: 'none',
    width: '1.375em',
    height: '1.375em',
  });
}
const before = 'inset(0 calc(100% - var(--iu-split)) 0 0)';
const after = 'inset(0 0 0 var(--iu-split))';
export const lower = style({ clipPath: before });
export const upper = style({ clipPath: after });
rtlStyle(lower, { clipPath: 'inset(0 0 0 calc(100% - var(--iu-split)))' });
rtlStyle(upper, { clipPath: 'inset(0 var(--iu-split) 0 0)' });

compactStyle(rail, { '@media': { '(pointer: fine)': { blockSize: '2em' } } });
