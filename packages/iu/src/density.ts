import { globalStyle, type GlobalStyleRule } from '@vanilla-extract/css';
import { root, unroot } from './root.css.js';

// Follow DOM ancestry even for top-layer menus. A new iu root or an explicit
// normal region starts fresh. @scope keeps the component's selector specificity.
const compactScope = `([data-density="compact"]) to (.${root}, .${unroot}, [data-density="normal"])`;

export function compactStyle(selector: string, rule: GlobalStyleRule) {
  globalStyle(selector, { '@scope': { [compactScope]: rule } });
}
