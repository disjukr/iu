import { compactStyle, rowHeight } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import type { GlobalStyleRule } from '@vanilla-extract/css';
import { button, buttonRules, normalPadding, secondaryRules } from './button.css.js';
import { unroot, vars } from './root.css.js';
import { linkInk, quiet, rule } from './material.js';
import {
  headingPresets,
  textPresets,
  typographyElement,
} from './typography.css.js';

export const prose = style({
  minInlineSize: 0,
  overflowWrap: 'anywhere',
  lineHeight: 1.6,
  selectors: { '&:lang(ko)': { wordBreak: 'keep-all' } },
});
// Native elements inside Prose share the component spacing of this region.
compactStyle(prose, {
  vars: {
    '--iu-prose-before': '.625em',
    '--iu-prose-after': '.375em',
    '--iu-prose-button-padding': '.125em .75em',
    '--iu-prose-button-radius': '.375em',
  },
});
const scope = `(.${prose}) to (.${unroot}, form, fieldset, [role=toolbar])`;

function scoped(selector: string, rules: GlobalStyleRule) {
  globalStyle(`:scope ${selector}`, { '@scope': { [scope]: rules } });
}

const headings = { h1: 'xl', h2: 'lg', h3: 'md', h4: 'sm', h5: 'xs', h6: 'xs' } as const;
for (const [tag, size] of Object.entries(headings)) {
  const heading = `${tag}:not(.${typographyElement})`;
  scoped(`:where(${heading})`, {
    ...headingPresets[size],
    marginBlockStart: 'var(--iu-prose-before, 1em)',
    marginBlockEnd: 'var(--iu-prose-after, .5em)',
    textWrap: 'balance',
  });
  scoped(`:where(${heading}:first-child)`, { marginBlockStart: 0 });
  scoped(`:where(${heading}:last-child)`, { marginBlockEnd: 0 });
}

scoped(`:where(p:not(.${typographyElement}))`, {
  ...textPresets.md,
  marginBlockEnd: 'var(--iu-prose-after, .5em)',
  maxInlineSize: '70ch',
  lineHeight: 1.625,
  textWrap: 'pretty',
});
scoped(`:where(p:not(.${typographyElement}):last-child)`, { marginBlockEnd: 0 });
const nativeLink = `a[href]:not(.${button})`;
scoped(`:where(${nativeLink})`, {
  color: linkInk,
  textDecoration: 'underline',
  textUnderlineOffset: '0.15em',
});

const nativeButton = `:where(button:not([class]))`;
const { selectors: buttonStates, ...buttonBase } = buttonRules;
const { selectors: secondaryStates, ...secondaryBase } = secondaryRules;
scoped(nativeButton, {
  ...buttonBase, ...secondaryBase, ...normalPadding,
  padding: 'var(--iu-prose-button-padding, .5em 1em)',
  borderRadius: 'var(--iu-prose-button-radius, .5em)',
});
for (const [selector, rules] of Object.entries({ ...buttonStates, ...secondaryStates })) {
  scoped(selector.replace('&', nativeButton), rules);
}

scoped(`:where(${nativeLink}, button:not([class])):focus-visible`, {
  outline: `2px solid ${vars.color.focus}`,
  outlineOffset: '2px',
});

scoped(':where(:is(ol,ul):not([class]))', { paddingInlineStart: '1.5em', marginBlock: '.625em 1em' });
scoped(':where(ul:not([class]))', { listStyle: 'disc' });
scoped(':where(ol:not([class]))', { listStyle: 'decimal' });
scoped(':where(li > :is(ol,ul):not([class]))', { marginBlock: '.375em' });
scoped(':where(:is(ul,ol):not([class]) > li)', { paddingInlineStart: '.125em' });
scoped(':where(:is(ul,ol):not([class]) > li + li)', { marginBlockStart: '.3125em' });
scoped(':where(li)::marker', { color: quiet });
scoped(':where(li > input[type=checkbox])', { marginInlineEnd: '.5em', accentColor: vars.color.focus });
scoped(':where(li:has(>input[type=checkbox]))', { listStyle: 'none' });
scoped(':where(pre,blockquote)', { marginBlock: '1em' });
scoped(':where(hr)', { marginBlock: '1.5em', borderBlockStart: rule, borderBlockEnd: 0 });
scoped(':where(blockquote:not([class]))', {
  margin: '1em min(1.25em,5%)',
  fontSize: '1.0625em',
  lineHeight: 1.625,
});
scoped(':where(table:not([class]))', {
  inlineSize: '100%',
  textAlign: 'start',
  borderCollapse: 'collapse',
  fontSize: '.925em',
});
scoped(':where(table:not([class]) :is(th,td))', {
  height: rowHeight,
  padding: '0 .5em',
  borderBlockEnd: rule,
  textAlign: 'start',
});
scoped(':where(table:not([class]) th)', { fontWeight: 600, color: quiet });
scoped(':where(:is(ul,ol,table,pre,blockquote):first-child)', { marginBlockStart: 0 });
scoped(':where(:is(ul,ol,table,pre,blockquote):last-child)', { marginBlockEnd: 0 });
