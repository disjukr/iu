import { style } from '@vanilla-extract/css';
import { mark, markPaddings } from './selection.css.js';

export const radio = style([mark, {
  borderRadius: '50%',
  // Scale from the ring's center. Percentage insets round each edge separately.
  selectors: { '&::before': { inset: 0, scale: '.625', borderRadius: '50%' } },
}]);

export const paddings = markPaddings;
