import { compactStyle, rowHeight } from './density.js';
import { fallbackVar, style, styleVariants } from '@vanilla-extract/css';
import { vars } from './root.css.js';
import { alpha } from './color.js';
import { glassFilter, rule, quiet } from './material.js';
import { codeFontFamily, colors } from './tokens.js';

const surface = style({
  border: `1px solid light-dark(${colors.gray[3]}, ${colors.gray[8]})`,
  borderRadius: '0.625em',
  backgroundColor: `light-dark(${alpha(colors.white, 0.94)}, ${alpha(colors.gray[9], 0.92)})`,
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
});

export const block = style([
  surface,
  {
    display: 'block',
    boxSizing: 'border-box',
    maxWidth: '100%',
    minWidth: 0,
    margin: 0,
    color: fallbackVar(vars.color.text, `light-dark(${colors.gray[9]}, ${colors.gray[0]})`),
    fontFamily: codeFontFamily,
    fontSize: 'inherit',
    fontWeight: 'inherit',
    fontStyle: 'inherit',
    lineHeight: 'inherit',
    letterSpacing: 'inherit',
    textAlign: 'start',
    textTransform: 'none',
    whiteSpace: 'pre',
    overflowWrap: 'normal',
    wordBreak: 'normal',
    tabSize: 2,
    overflowX: 'auto',
    direction: 'ltr',
    selectors: {
      '&:focus-visible': {
        outline: `2px solid ${fallbackVar(vars.color.focus, `light-dark(${colors.blue[7]}, ${colors.blue[3]})`)}`,
        outlineOffset: '2px',
      },
    },
  },
]);
export const code = style({
  display: 'block',
  padding: 0,
  margin: 0,
  border: 0,
  background: 'transparent',
  font: 'inherit',
  color: 'inherit',
  whiteSpace: 'inherit',
  textAlign: 'inherit',
  direction: 'ltr',
});
export const themes = styleVariants({
  auto: {},
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },
});

export const paddings = styleVariants({
  fit: {
    minHeight: '1.5em',
    lineHeight: 1,
    padding: 'calc(0.25em - 1px) 0.5em',
  },
  normal: {
    minHeight: rowHeight,
    // Preserve inherited line spacing while matching a normal Button.
    padding: `max(0px, calc((${rowHeight} - 1lh) / 2 - 1px)) 1em`,
  },
  custom: {},
});

export const wrapped = style({ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' });
export const copyRow = style([
  surface,
  {
    boxSizing: 'border-box',
    display: 'grid',
    gridTemplateColumns: 'minmax(0,1fr) auto',
    alignItems: 'center',
    minInlineSize: 0,
    maxInlineSize: '100%',
  },
]);

export const embedded = style({
  gridColumn: 1,
  gridRow: 1,
  border: 0,
  backgroundColor: 'transparent',
  boxShadow: 'none',
  backdropFilter: 'none',
  WebkitBackdropFilter: 'none',
  borderRadius: 'inherit',
  minHeight: 0,
  selectors: { [`${copyRow} > &`]: { margin: 0 } },
});
export const singleCopy = style({ paddingInlineEnd: '.25em' });
export const withHeader = style({
  selectors: {
    [`${copyRow} > &`]: {
      gridColumn: '1 / -1',
      gridRow: 2,
      borderTop: rule,
      borderStartStartRadius: 0,
      borderStartEndRadius: 0,
    },
  },
});
export const sourcePadding = style({ padding: '.875em 1em' });
export const caption = style({
  gridColumn: 1,
  gridRow: 1,
  fontSize: '.8125em',
  fontWeight: 550,
  color: quiet,
  minBlockSize: rowHeight,
  // Align the filename with the copy action without wrapping long filenames.
  lineHeight: rowHeight,
  paddingInline: '1.125em',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
});
export const copyButton = style({
  selectors: {
    [`${copyRow} > &`]: {
      gridColumn: 2,
      gridRow: 1,
      marginInlineEnd: '.25em',
      minBlockSize: `calc(${rowHeight} - 2px)`,
      minInlineSize: rowHeight,
      padding: 0,
    },
  },
});
export const compactCopyButton = style({
  selectors: {
    [`${copyRow} > &`]: {
      minHeight: 0,
      minBlockSize: '1.375em',
      minInlineSize: '1.375em',
      padding: 0,
      marginInlineEnd: '.125em',
    },
  },
});

compactStyle(paddings.normal, { paddingInline: '.75em' });
compactStyle(sourcePadding, { padding: '.5em .75em' });
compactStyle(caption, { paddingInline: '.875em' });
