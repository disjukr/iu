import { compactStyle } from './density.js';
import { style, styleVariants } from '@vanilla-extract/css';
import { rtlStyle } from './direction.js';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { alpha } from './color.js';
import { ink } from './material.js';
import { allowed, feedback, standard, quick } from './motion.css.js';
import { customMark, selectionLabel } from './selection.css.js';

export const switchInput = style({
  appearance: 'none',
  position: 'relative',
  boxSizing: 'border-box',
  inlineSize: '2.5em',
  blockSize: '1.5em',
  flexShrink: 0,
  font: 'inherit',
  verticalAlign: 'middle',
  border: `1px solid ${ink(20)}`,
  borderRadius: '999px',
  backgroundColor: ink(30),
  boxShadow: `inset 0 1px 2px ${alpha(colors.black, .12)}`,
  selectors: {
    '&:enabled': { cursor: 'pointer' },
    '&:enabled:hover, label:hover > &:enabled': { borderColor: ink(60) },
    '&:checked': { borderColor: vars.color.text, backgroundColor: vars.color.text },
    '&::before': {
      content: '""',
      position: 'absolute',
      insetBlock: '.125em',
      insetInlineStart: '.125em',
      aspectRatio: '1',
      borderRadius: '50%',
      backgroundColor: colors.white,
      boxShadow: `0 1px 3px ${alpha(colors.black, .22)}, 0 0 0 1px ${alpha(colors.black, .06)}`,
    },
    '&:checked::before': {
      insetInlineStart: 'calc(100% - .125em)',
      transform: 'translateX(-100%)',
      backgroundColor: `light-dark(${colors.white}, ${colors.gray[9]})`,
    },
    '&:disabled': { opacity: .55 },
    [`${selectionLabel} > &`]: { alignSelf: 'start', marginBlockStart: 'max(0px, (1lh - 1.5em) / 2)' },
  },
  '@media': {
    [allowed]: {
      transition: feedback,
      selectors: {
        '&::before': { transition: `inset-inline-start ${standard}, transform ${standard}, background-color ${quick}, scale ${quick}` },
        '&:active:enabled::before': { scale: '.9' },
      },
    },
    '(forced-colors: active)': {
      appearance: 'auto',
      selectors: { '&::before': { display: 'none' } },
    },
  },
});

rtlStyle(`${switchInput}:checked::before`, { transform: 'translateX(100%)' });

export const paddings = styleVariants({
  fit: {
    inlineSize: '2em', blockSize: '1.125em',
    selectors: { [`${selectionLabel} > &`]: { marginBlockStart: 'max(0px, (1lh - 1.125em) / 2)' } },
  },
  normal: {},
  custom: { ...customMark, inlineSize: '2em' },
});

compactStyle(paddings.normal, { inlineSize: '2.25em', blockSize: '1.25em' });
compactStyle(`${selectionLabel} > ${paddings.normal}`, {
  marginBlockStart: 'max(0px, (1lh - 1.25em) / 2)',
});
