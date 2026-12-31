import { compactStyle } from './density.js';
import { style } from '@vanilla-extract/css';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { allowed, feedback, quick } from './motion.css.js';
import { rule, lift, quiet, selection } from './material.js';

export const card = style({
  display: 'block',
  minInlineSize: 0,
  boxSizing: 'border-box',
  padding: '1.125em',
  font: 'inherit',
  textAlign: 'start',
  color: vars.color.text,
  textDecoration: 'none',
  overflowWrap: 'anywhere',
});
export const paper = style({
  backgroundColor: `light-dark(${colors.white}, ${colors.gray[9]})`,
  border: rule,
  borderRadius: vars.glass.radius,
  boxShadow: lift,
});
const mutedFilter = `blur(${vars.glass.blur}) saturate(45%)`;
export const muted = style({
  color: quiet,
  backgroundColor: `color-mix(in srgb, ${vars.color.surface} 68%, light-dark(${colors.gray[3]}, ${colors.gray[8]}))`,
  border: 'none',
  borderRadius: vars.glass.radius,
  boxShadow: 'none',
  WebkitBackdropFilter: mutedFilter,
  backdropFilter: mutedFilter,
});
export const interactive = style({
  '@media': {
    [allowed]: {
      transition: `${feedback}, translate ${quick}`,
      selectors: { '&:is(button:enabled,a[href],label:has(input:enabled)):active': { translate: '0 1px' } },
    },
  },
  selectors: {
    '&:is(button:enabled,a[href],label:has(input:enabled))': {
      cursor: 'pointer',
      touchAction: 'manipulation',
    },
    '&:is(button:enabled,a[href],label:has(input:enabled)):hover': {
      borderColor: `color-mix(in srgb, light-dark(${colors.gray[4]}, ${colors.gray[7]}) 92%, ${colors.indigo[3]})`,
      boxShadow: vars.glass.shadow,
    },
    '&:is(:has(input:checked),[aria-pressed=true])': {
      borderColor: vars.color.focus,
      boxShadow: `inset 0 0 0 1px ${vars.color.focus},inset 0 0 0 100vmax ${selection}`,
    },
    '&:has(input:focus-visible)': { outline: `2px solid ${vars.color.focus}`, outlineOffset: 3 },
    '&:is(:disabled,label:has(input:disabled))': { opacity: 0.55, cursor: 'not-allowed' },
  },
});

compactStyle(card, { padding: '.75em' });
