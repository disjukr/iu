import { globalStyle, type GlobalStyleRule } from '@vanilla-extract/css';

// Some CSS bundlers rewrite :dir(rtl) as a list of languages. Scope physical
// transforms to the nearest explicit direction, including the component itself.
export function rtlStyle(selector: string, rule: GlobalStyleRule) {
  globalStyle(`${selector}, :scope${selector}`, {
    '@scope': { '([dir=rtl]) to ([dir=ltr])': rule },
  });
}
