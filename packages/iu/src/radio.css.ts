import { style } from '@vanilla-extract/css';
import { mark, markPaddings } from './selection.css.js';

export const radio = style([mark, {
  borderRadius: '50%',
  selectors: { '&::before': { inset: '19%', borderRadius: '50%' } },
}]);

export const paddings = markPaddings;
