import { style } from '@vanilla-extract/css';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { allowed, feedback, quick } from './motion.css.js';

export const card = style({
  display: 'block',
  minInlineSize: 0,
  boxSizing: 'border-box',
  padding: '1em',
  font: 'inherit',
  textAlign: 'start',
  color: vars.color.text,
  textDecoration: 'none',
  overflowWrap: 'anywhere',
});

export const paper = style({
  backgroundColor: `light-dark(${colors.gray[0]}, ${colors.gray[9]})`,
  border: `1px solid color-mix(in srgb, ${vars.color.border}, ${vars.color.text} 12%)`,
  borderRadius: vars.glass.radius,
  boxShadow: vars.glass.shadow,
});

export const interactive = style({
  '@media': {
    [allowed]: {
      transition: `${feedback}, translate ${quick}`,
      selectors: {
        '&:is(button:enabled, a[href], label:has(input:enabled)):active': { translate: '0 1px' },
      },
    },
  },
  selectors: {
    '&:is(button:not(:disabled), a[href], label:has(input:enabled))': {
      cursor: 'pointer',
    },
    '&:is(button:not(:disabled), a[href], label:has(input:enabled)):hover': {
      borderColor: vars.color.focus,
    },
    '&:has(input:checked), &[aria-pressed="true"]': {
      borderColor: vars.color.focus,
    },
    '&:is(:disabled, label:has(input:disabled))': {
      opacity: 0.6,
    },
  },
});
