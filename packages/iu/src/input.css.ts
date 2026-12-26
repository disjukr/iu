import { style, styleVariants } from '@vanilla-extract/css';
import { normalPadding } from './button.css.js';
import { vars } from './root.css.js';
import { danger, ink, labelText, quiet, well } from './material.js';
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
  '@media': { [allowed]: { transition: feedback } },
  selectors: {
    '&::placeholder': { color: quiet, opacity: 1 },
    '&:where(:enabled:hover)': { borderColor: ink(50) },
    '&:focus': { borderColor: vars.color.focus, boxShadow: `0 0 0 3px color-mix(in srgb, ${vars.color.focus} 14%, transparent)` },
    '&[aria-invalid="true"]': { borderColor: danger },
    '&[aria-invalid="true"]:focus': { boxShadow: `0 0 0 3px color-mix(in srgb, ${danger} 14%, transparent)` },
    '&[readonly]': { backgroundColor: ink(4), boxShadow: 'none' },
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
