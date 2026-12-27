import { compactStyle } from './density.js';
import { style, styleVariants } from '@vanilla-extract/css';
import { quiet } from './material.js';

export const typographyElement = style({
  margin: 0,
  overflowWrap: 'anywhere',
  minInlineSize: 0,
  selectors: { '&:lang(ko)': { wordBreak: 'keep-all' } },
});
export const subtle = style({ color: quiet });
export const numbers = style({ fontVariantNumeric: 'tabular-nums' });
export const title = style({ textWrap: 'balance' });
export const paragraph = style({ maxInlineSize: '70ch', textWrap: 'pretty' });

export const headingMargins = { marginBlockStart: '1em', marginBlockEnd: '0.5em' };
export const paragraphMargins = { marginBlockStart: 0, marginBlockEnd: '0.5em' };
export const headingSpacing = style({
  ...headingMargins,
  selectors: {
    '&:first-child': { marginBlockStart: 0 },
    '&:last-child': { marginBlockEnd: 0 },
  },
});
export const paragraphSpacing = style({
  ...paragraphMargins,
  selectors: { '&:last-child': { marginBlockEnd: 0 } },
});

export const headingPresets = {
  xs: { fontSize: '1rem', lineHeight: 1.4, letterSpacing: 'normal', fontWeight: 600 },
  sm: { fontSize: '1.25rem', lineHeight: 1.35, letterSpacing: '-0.01em', fontWeight: 600 },
  md: { fontSize: '1.5rem', lineHeight: 1.3, letterSpacing: '-0.02em', fontWeight: 625 },
  lg: { fontSize: '2rem', lineHeight: 1.25, letterSpacing: '-0.025em', fontWeight: 640 },
  xl: { fontSize: '2.5rem', lineHeight: 1.2, letterSpacing: '-0.03em', fontWeight: 650 },
};

// Body text accommodates a fit input or button on the same baseline.
const textMetrics = { lineHeight: 1.5, letterSpacing: 'normal' };
export const textPresets = {
  xs: { ...textMetrics, fontSize: '0.75rem' },
  sm: { ...textMetrics, fontSize: '0.875rem' },
  md: { ...textMetrics, fontSize: '1rem' },
  lg: { ...textMetrics, fontSize: '1.125rem' },
  xl: { ...textMetrics, fontSize: '1.25rem' },
};

export const headingSizes = styleVariants(headingPresets);
export const textSizes = styleVariants(textPresets);

// Adjust rhythm between blocks without changing the type scale or line height.
compactStyle(headingSpacing, { marginBlockStart: '.625em', marginBlockEnd: '.375em' });
compactStyle(paragraphSpacing, { marginBlockEnd: '.375em' });
