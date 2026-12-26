import { compactStyle, compactControl } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from './root.css.js';
import { input, inputLabel, label } from './input.css.js';
import { stack } from './primitives.css.js';
import { danger, dangerStroke, hover, ink, labelText, quiet, selection, well } from './material.js';
import { allowed, feedback, quick } from './motion.css.js';

const { focus, text } = vars.color;
export const form = style([stack, { gap: '1.125em' }]);
export const field = style([stack, { gap: '.375em', overflowWrap: 'anywhere' }]);
export const set = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '.25em',
  minInlineSize: 0,
  border: 0,
  padding: 0,
});
globalStyle(`${set} > legend`, { marginBlockEnd: '.375em', fontWeight: 600, overflowWrap: 'anywhere' });
globalStyle(`${set} > label + label`, { marginBlockStart: '.125em' });
export const area = style({ display: 'block', inlineSize: '100%', resize: 'vertical', lineHeight: 1.5 });
export const expanding = style({ maxBlockSize: 'min(45vh, 16em)', resize: 'none', overflow: 'auto' });
export const areaLabel = style([label, { display: 'block', marginBlockEnd: '.375em' }]);
globalStyle(`${areaLabel} + ${area}`, { marginBlockStart: 0 });

// The first row contains the label. Prefix, editable value and suffix share a
// second row and its focus ring, without pulling actions into the input label.
export const group = style({
  display: 'grid',
  gridTemplateColumns: 'fit-content(38%) minmax(0,1fr) fit-content(42%)',
  gridTemplateRows: 'auto auto',
  alignItems: 'center',
  minInlineSize: 0,
  maxInlineSize: '100%',
  selectors: {
    '&::before': {
      content: '""',
      gridArea: '2 / 1 / 3 / -1',
      alignSelf: 'stretch',
      pointerEvents: 'none',
      backgroundColor: well,
      border: `1px solid ${ink(32)}`,
      borderRadius: '.5em',
      boxShadow: `inset 0 1px 2px ${ink(5)}`,
      '@media': { [allowed]: { transition: feedback } },
    },
    '&:where(:hover):has(input:enabled)::before': { borderColor: ink(50) },
    '&:has(input:focus)::before': {
      borderColor: focus,
      boxShadow: `0 0 0 3px ${selection}`,
      '@media': { '(forced-colors: active)': { outline: '2px solid Highlight' } },
    },
    '&:has(input[aria-invalid=true])::before': { borderColor: dangerStroke },
    '&:has(input[aria-invalid=true]:focus)::before': {
      boxShadow: `0 0 0 3px color-mix(in srgb, ${dangerStroke} 14%, transparent)`,
    },
    '&:has(input:disabled)::before': { opacity: 0.55 },
    '&:has(input[readonly]:not(:focus))::before': { backgroundColor: ink(4), boxShadow: 'none' },
  },
});
globalStyle(`${group} > ${inputLabel}`, { display: 'contents' });
globalStyle(`${group} > ${inputLabel} > ${label}`, { gridArea: '1 / 1 / 2 / -1', marginBlockEnd: '.375em' });
globalStyle(`${group} > ${input}, ${group} > ${inputLabel} > ${input}`, {
  gridArea: '2 / 2',
  inlineSize: '100%',
  minInlineSize: 0,
  backgroundColor: 'transparent',
  borderColor: 'transparent',
  boxShadow: 'none',
  outline: 'none',
  paddingInline: '.625em',
});
export const addon = style({
  gridRow: 2,
  display: 'inline-flex',
  alignItems: 'center',
  gap: '.125em',
  justifyContent: 'center',
  minInlineSize: 0,
  padding: '.1875em',
  overflowWrap: 'anywhere',
  color: quiet,
  selectors: {
    '&:not(:has(button))': { paddingInline: '.75em', fontSize: '.875em', whiteSpace: 'normal' },
    '&:has(svg):not(:has(button))': { fontSize: '1em', paddingInline: '.625em' },
  },
});
export const leading = style([addon, { gridColumn: 1 }]);
export const trailing = style([addon, { gridColumn: 3 }]);
globalStyle(`${group}:has(> ${leading}) ${input}`, { paddingInlineStart: '.1875em' });
globalStyle(`${group}:has(> ${trailing}) ${input}`, { paddingInlineEnd: '.1875em' });
export const action = style({
  flexShrink: 0,
  padding: 0,
  blockSize: '2em',
  inlineSize: '2em',
  borderRadius: '.375em',
  selectors: {
    '&:focus-visible': { outlineOffset: -2 },
    '&[aria-hidden=true]': { visibility: 'hidden' },
  },
});
export const search = style({});
globalStyle(`${search}::-webkit-search-cancel-button`, { appearance: 'none' });
globalStyle(`${search}::-webkit-search-decoration`, { appearance: 'none' });
export const number = style({
  appearance: 'textfield',
  textAlign: 'center',
  fontVariantNumeric: 'tabular-nums',
});
for (const direction of ['inner', 'outer']) {
  globalStyle(`${number}::-webkit-${direction}-spin-button`, { margin: 0, appearance: 'none' });
}
export const pin = style({
  display: 'flex',
  alignItems: 'center',
  gap: '.375em',
  border: 0,
  padding: 0,
  minInlineSize: 0,
  maxInlineSize: '100%',
  inlineSize: 'fit-content',
});
globalStyle(`${pin} > legend`, { ...labelText, marginBlockEnd: '.5em' });
export const digit = style({
  flex: '1 1 2.25em',
  minInlineSize: 0,
  maxInlineSize: '2.25em',
  inlineSize: '2.25em',
  fontSize: '1.25em',
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 550,
  textAlign: 'center',
  padding: '.25em 0',
  selectors: {
    '&:not(:placeholder-shown)': { borderColor: ink(46) },
    '&:focus': { borderColor: focus },
    '&::selection': { backgroundColor: selection },
  },
});
globalStyle(`${pin}[data-split] > input:nth-of-type(5)`, { marginInlineStart: '.375em' });

export const title = style({
  display: 'flex',
  alignItems: 'center',
  gap: '.625em',
  maxInlineSize: '100%',
  padding: '.5em .75em',
  minBlockSize: '2.5em',
  lineHeight: 1.25,
  background: 'transparent',
  border: '1px solid transparent',
  borderRadius: '.5em',
  color: text,
  cursor: 'pointer',
  fontWeight: 550,
  overflowWrap: 'anywhere',
  textAlign: 'start',
  selectors: {
    '&:hover:enabled': { backgroundColor: hover },
    '&:disabled': { opacity: 0.55, cursor: 'not-allowed' },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${title} > svg`, {
  color: quiet,
  '@media': { [allowed]: { transition: `opacity ${quick}` } },
});
export const edit = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr) auto auto',
  alignItems: 'center',
  gap: '.25em',
});
globalStyle(`${edit} > label`, { display: 'flex', fontWeight: 550 });
globalStyle(`${edit} input`, { inlineSize: '100%' });
export const issue = style({ color: danger, fontSize: '.875em', gridColumn: '1 / -1' });
export const matches = style({
  minInlineSize: 'min(16em, calc(100vw - 1.5em))',
  padding: '.375em',
  borderRadius: '.75em',
});
globalStyle(`${matches} [role=option]`, { justifyContent: 'space-between' });

compactStyle(form, { gap: '.75em' });
compactStyle(field, { gap: '.25em' });
compactStyle(set, { gap: '.125em' });
compactStyle(`${set} > label + label`, { marginBlockStart: 0 });
compactStyle([`${set} > legend`, areaLabel, `${group} > ${inputLabel} > ${label}`], {
  marginBlockEnd: '.25em',
});
compactStyle(`${group}::before`, { borderRadius: '.375em' });
compactStyle(addon, { padding: '.125em' });
compactStyle(action, {
  inlineSize: 'max(24px, 1.75em)',
  blockSize: 'max(24px, 1.75em)',
  '@media': { '(pointer: coarse)': { inlineSize: '36px', blockSize: '36px' } },
});
compactStyle(pin, { gap: '.25em' });
compactStyle(`${pin} > ${digit}`, { fontSize: '1em', maxInlineSize: '2em', padding: '.25em 0' });
compactStyle(title, compactControl);
