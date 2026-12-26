import { typography } from './tokens.js';

// CSS and the virtual window must agree even before the first row is mounted.
export const rowHeights = { normal: 40, compact: 28 } as const;
export const touchHeights = { normal: 44, compact: 40 } as const;
export const coarsePointer = '(pointer: coarse)';
const fontSize = parseFloat(typography.fontSize);
export const rowEm = { normal: rowHeights.normal / fontSize, compact: rowHeights.compact / fontSize };

export function rowVariables(heights: typeof rowHeights | typeof touchHeights) {
  // Keep the same baseline when an item uses smaller type. Let enlarged text scale up.
  return {
    '--iu-normal-height': `max(${heights.normal}px, ${rowEm.normal}em)`,
    '--iu-compact-height': `max(${heights.compact}px, ${rowEm.compact}em)`,
  };
}

export const rowHeight = `var(--iu-row-height, ${rowVariables(rowHeights)['--iu-normal-height']})`;
