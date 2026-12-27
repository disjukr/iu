import { globalStyle, type GlobalStyleRule } from '@vanilla-extract/css';
import { rowHeight } from './rowHeight.js';
import { root, unroot } from './root.css.js';

export { rowHeight };

// Follow DOM ancestry even for top-layer menus. A new iu root or an explicit
// normal region starts fresh. @scope keeps the component's selector specificity.
const compactScope = `(.${root}:not([data-density="normal"]), [data-density="compact"]) to (.${root}, .${unroot}, [data-density="normal"])`;

export function compactStyle(selector: string | string[], rule: GlobalStyleRule) {
  // An unqualified selector in @scope matches descendants only. Include the
  // component itself when it owns data-density, without raising specificity.
  const selectors = Array.isArray(selector) ? selector : [selector];
  const targets = selectors.map((s) => `:where(:scope, :scope *)${s}`).join(', ');
  globalStyle(targets, { '@scope': { [compactScope]: rule } });
}

// Compact controls and collection items share their height. Only the insets differ.
export const compactControl = {
  minBlockSize: rowHeight,
  padding: '.125em .625em',
  borderRadius: '.375em',
} satisfies GlobalStyleRule;
export const compactRow = {
  minBlockSize: rowHeight,
  padding: '.125em .5em',
} satisfies GlobalStyleRule;
