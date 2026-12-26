import { compactStyle, compactRow, rowHeight } from './density.js';
import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { ink, labelText, lift, quiet, well } from './material.js';
import { vars } from './root.css.js';
import { allowed, feedback, quick } from './motion.css.js';

// The label supplies the hit area. Center the mark on the first line, including
// when a long description takes a second line or the user increases line height.
export const selectionLabel = style({
  display: 'inline-grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignContent: 'center',
  alignItems: 'center',
  columnGap: '.5em',
  verticalAlign: 'middle',
  maxInlineSize: '100%',
  overflowWrap: 'anywhere',
  selectors: {
    '&:has(> input:enabled)': { cursor: 'pointer' },
    '&:has(> input:disabled)': { cursor: 'not-allowed', color: quiet },
  },
});
export const roomyLabel = style({ paddingBlock: '.375em', minBlockSize: rowHeight });
export const group = style({ display: 'grid', gap: '.125em', minInlineSize: 0 });
globalStyle(`${group} > legend`, { ...labelText, marginBlockEnd: '.375em' });

export const mark = style({
  appearance: 'none',
  position: 'relative',
  boxSizing: 'border-box',
  inlineSize: '1.25em',
  blockSize: '1.25em',
  flexShrink: 0,
  verticalAlign: 'middle',
  font: 'inherit',
  border: `1px solid ${ink(46)}`,
  backgroundColor: well,
  boxShadow: lift,
  selectors: {
    '&:enabled': { cursor: 'pointer' },
    '&:enabled:hover, label:hover > &:enabled, &:checked': { borderColor: vars.color.text },
    '&::before': {
      content: '""', position: 'absolute', backgroundColor: vars.color.text,
      transform: 'scale(.5)', opacity: 0,
    },
    '&:checked::before': { transform: 'scale(1)', opacity: 1 },
    '&:disabled': { opacity: .55 },
    [`${selectionLabel} > &`]: { alignSelf: 'start', marginBlockStart: 'max(0px, (1lh - 1.25em) / 2)' },
  },
  '@media': {
    [allowed]: {
      transition: feedback,
      selectors: { '&::before': { transition: `opacity ${quick}, transform ${quick}` } },
    },
    '(forced-colors: active)': { appearance: 'auto', selectors: { '&::before': { display: 'none' } } },
  },
});

// Custom padding can make the mark taller than one line.
export const customMark = {
  boxSizing: 'content-box',
  inlineSize: '1em',
  blockSize: '1em',
  selectors: { [`${selectionLabel} > &`]: { alignSelf: 'center', marginBlockStart: 0 } },
} as const;

export const markPaddings = styleVariants({
  fit: {
    inlineSize: '1em', blockSize: '1em',
    selectors: { [`${selectionLabel} > &`]: { marginBlockStart: 'max(0px, (1lh - 1em) / 2)' } },
  },
  normal: {},
  custom: customMark,
});

compactStyle(roomyLabel, { ...compactRow, padding: 0, columnGap: '.375em' });
compactStyle(group, { gap: 0 });
compactStyle(`${group} > legend`, { marginBlockEnd: '.25em' });
compactStyle(markPaddings.normal, { inlineSize: '1.125em', blockSize: '1.125em' });
compactStyle(`${selectionLabel} > ${markPaddings.normal}`, {
  marginBlockStart: 'max(0px, (1lh - 1.125em) / 2)',
});
