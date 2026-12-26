import { compactStyle, compactControl, rowHeight } from './density.js';
import { style, styleVariants } from '@vanilla-extract/css';
import { normalPadding } from './button.css.js';
import { vars } from './root.css.js';
import { dangerStroke, ink, labelText, quiet, well } from './material.js';
import { allowed, feedback } from './motion.css.js';

export const input = style({
  boxSizing: 'border-box',
  maxInlineSize: '100%',
  font: 'inherit',
  lineHeight: 1.25,
  color: vars.color.text,
  backgroundColor: well,
  border: `1px solid ${ink(32)}`,
  borderRadius: '0.5em',
  boxShadow: `inset 0 1px 2px ${ink(5)}`,
  caretColor: vars.color.focus,
  outline: 'none',
  '@media': {
    [allowed]: { transition: feedback },
    '(forced-colors: active)': { selectors: { '&:focus': { outline: '2px solid Highlight', outlineOffset: 1 } } },
  },
  selectors: {
    '&::placeholder': { color: quiet, opacity: 1 },
    '&:where(:enabled:hover)': { borderColor: ink(50) },
    '&:focus': { borderColor: vars.color.focus, boxShadow: `0 0 0 .5px ${vars.color.focus}, 0 0 0 3px color-mix(in srgb, ${vars.color.focus} 14%, transparent)` },
    '&[aria-invalid="true"]': { borderColor: dangerStroke },
    '&[aria-invalid="true"]:focus': { boxShadow: `0 0 0 3px color-mix(in srgb, ${dangerStroke} 14%, transparent)` },
    '&[readonly]:not(:focus)': { backgroundColor: ink(4), boxShadow: 'none' },
    '&:disabled': { opacity: .55, cursor: 'not-allowed' },
  },
});

export const paddings = styleVariants({
  fit: { blockSize: '1.5em', padding: 'calc(0.25em - 1px) 0.5em', lineHeight: 1, verticalAlign: 'baseline' },
  normal: { ...normalPadding, paddingInline: '.75em' },
  custom: {},
});

export const inputLabel = style({
  display: 'inline-grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: '0.375em',
  maxInlineSize: '100%',
});
export const label = style(labelText);

/** One focus boundary for a field with prefix, suffix or embedded actions. */
export const compound = style([input, {
  display: 'flex', alignItems: 'center', minBlockSize: rowHeight, minInlineSize: 0, gap: '.375em',
  paddingInline: '.75em',
  selectors: {
    '&:where(:hover):not(:has(:disabled))': { borderColor: ink(50) },
    '&:has(input:disabled)': { opacity: .55, cursor: 'not-allowed' },
    '&:focus-within': {
      borderColor: vars.color.focus, boxShadow: `0 0 0 3px color-mix(in srgb, ${vars.color.focus} 14%, transparent)`,
    },
    '&:has([aria-invalid=true])': { borderColor: dangerStroke },
    '&:focus-within:has([aria-invalid=true])': { boxShadow: `0 0 0 3px color-mix(in srgb, ${dangerStroke} 14%, transparent)` },
  },
  '@media': { '(forced-colors: active)': { selectors: { '&:focus-within': { outline: '2px solid Highlight' } } } },
}]);
export const inner = style({
  background: 'transparent', color: 'inherit', flex: '1 1 auto', inlineSize: '100%', minInlineSize: 0,
  border: 'none', borderRadius: 0, padding: '0.375em 0', lineHeight: 1.375, outline: 'none',
  selectors: { '&::placeholder': { color: quiet, opacity: 1 }, '&:disabled': { cursor: 'not-allowed' } },
});

compactStyle(paddings.normal, compactControl);
compactStyle(inputLabel, { gap: '.25em' });
compactStyle(compound, { ...compactControl, gap: '.25em', padding: '0 .625em' });
compactStyle(inner, { paddingBlock: '.125em' });
