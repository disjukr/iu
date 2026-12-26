import { style } from '@vanilla-extract/css';
import check from '@iconify-icons/material-symbols/check';
import remove from '@iconify-icons/material-symbols/remove';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { mark, markPaddings } from './selection.css.js';

function iconMask(icon: typeof check) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.width ?? 24} ${icon.height ?? 24}">${icon.body}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") center / contain no-repeat`;
}

export const checkbox = style([mark, {
  borderRadius: '.3em',
  selectors: {
    '&:checked, &:indeterminate': { borderColor: vars.color.text, backgroundColor: vars.color.text },
    '&::before': {
      inset: '4%', backgroundColor: `light-dark(${colors.white}, ${colors.gray[9]})`, mask: iconMask(check),
    },
    '&:indeterminate::before': { mask: iconMask(remove), opacity: 1, transform: 'scale(1)' },
  },
}]);

export const paddings = markPaddings;
