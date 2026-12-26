import { globalStyle, type GlobalStyleRule } from '@vanilla-extract/css';
import { root, unroot } from './root.css.js';

// Follow DOM ancestry even for top-layer menus. A new iu root or an explicit
// normal region starts fresh. @scope keeps the component's selector specificity.
const compactScope = `([data-density="compact"]) to (.${root}, .${unroot}, [data-density="normal"])`;

export function compactStyle(selector: string | string[], rule: GlobalStyleRule) {
  // An unqualified selector in @scope matches descendants only. Include the
  // component itself when it owns data-density, without raising specificity.
  const selectors = Array.isArray(selector) ? selector : [selector];
  const targets = selectors.map((s) => `:where(:scope, :scope *)${s}`).join(', ');
  globalStyle(targets, { '@scope': { [compactScope]: rule } });
}

// Keep form values at their inherited size. Match a button to its adjacent
// field, then reserve a smaller step for repeated actions inside a collection.
export const compactControl = {
  minBlockSize: 'max(28px, 2em)',
  padding: 'calc(.375em - 1px) .625em',
  borderRadius: '.375em',
  '@media': { '(pointer: coarse)': { minBlockSize: '40px' } },
} satisfies GlobalStyleRule;
export const compactRow = {
  minBlockSize: 'max(24px, 1.75em)',
  padding: '.125em .5em',
  '@media': { '(pointer: coarse)': { minBlockSize: '36px' } },
} satisfies GlobalStyleRule;
