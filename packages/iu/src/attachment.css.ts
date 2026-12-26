import { compactStyle, compactRow } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from './root.css.js';
import {
  frost,
  glassFilter,
  hover,
  ink,
  labelText,
  pressed,
  quiet,
  rule,
  selection,
  well,
} from './material.js';
import { allowed, feedback, quick } from './motion.css.js';

const { focus, text } = vars.color;

export const drop = style({
  display: 'grid',
  justifyItems: 'center',
  textAlign: 'center',
  minInlineSize: 0,
  overflowWrap: 'anywhere',
  position: 'relative',
  gap: '.25em',
  minBlockSize: '6em',
  alignContent: 'center',
  padding: '1.25em .875em',
  backgroundColor: frost,
  border: `1px dashed ${ink(36)}`,
  borderRadius: '.75em',
  cursor: 'pointer',
  selectors: {
    '&:where(:hover):has(input:enabled)': { backgroundColor: hover, borderColor: ink(60) },
    '&:has(input:disabled)': { opacity: 0.55, cursor: 'not-allowed' },
    '&:has(input:focus-visible)': { outline: `2px solid ${focus}`, outlineOffset: 2 },
    '&[data-over=true]': { borderColor: focus, backgroundColor: selection },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${drop} > svg`, { color: quiet, '@media': { [allowed]: { transition: `translate ${quick}` } } });
globalStyle(`${drop}[data-over=true] > svg`, {
  color: focus,
  '@media': { [allowed]: { translate: '0 -.25em' } },
});
export const file = style({
  display: 'flex',
  alignItems: 'center',
  gap: '.625em',
  minInlineSize: 0,
  selectors: { '& + &': { borderBlockStart: rule, paddingBlockStart: '.625em' } },
});
export const info = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  flex: '1 1 auto',
  gap: '.125em',
  overflowWrap: 'anywhere',
});
export const fileName = style({ ...labelText, fontWeight: 575 });
export const fileSize = style({
  ...labelText,
  color: quiet,
  fontWeight: 400,
  fontVariantNumeric: 'tabular-nums',
});
export const discard = style({ flexShrink: 0, padding: 0, inlineSize: '2.25em', blockSize: '2.25em' });

export const editor = style({
  borderRadius: '.75em',
  backgroundColor: well,
  border: `1px solid ${ink(28)}`,
  overflowWrap: 'anywhere',
  selectors: {
    '&:has([inert])': { opacity: 0.6 },
    '&:focus-within': { borderColor: focus, boxShadow: `0 0 0 3px ${selection}` },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${editor} > [role=toolbar]`, {
  inlineSize: '100%',
  border: 0,
  borderBlockEnd: rule,
  borderRadius: '.75em .75em 0 0',
  padding: '.375em',
  boxShadow: 'none',
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
  backgroundColor: frost,
});
globalStyle(`${editor} > [role=toolbar] button`, {
  minInlineSize: '2.25em',
  minBlockSize: '2.25em',
  padding: '.375em .5em',
  borderRadius: '.375em',
});
globalStyle(`${editor} > [role=toolbar] button[aria-pressed=true]`, {
  backgroundColor: pressed,
  color: text,
});
export const draft = style({ minBlockSize: '6em', padding: '.75em .875em' });
globalStyle(`${draft} > textarea:only-child`, {
  display: 'block',
  font: 'inherit',
  background: 'transparent',
  inlineSize: '100%',
  minBlockSize: '6em',
  border: 0,
  resize: 'vertical',
  lineHeight: 1.55,
  outlineOffset: '.25em',
  caretColor: focus,
});
globalStyle(`${draft} > textarea:only-child:focus`, {
  outline: 'none',
  '@media': { '(forced-colors: active)': { outline: '2px solid Highlight' } },
});

export const pad = style({
  position: 'relative',
  backgroundColor: well,
  borderRadius: '.625em',
  boxShadow: `inset 0 0 0 1px ${ink(26)}`,
  selectors: {
    '&::before': {
      content: '""',
      pointerEvents: 'none',
      position: 'absolute',
      insetInline: '7%',
      insetBlockEnd: '25%',
      borderBlockEnd: `1px solid ${ink(22)}`,
    },
    '&[aria-disabled=true]': { opacity: 0.55 },
    '&:has(canvas:active)': { boxShadow: `inset 0 0 0 1px ${focus}, 0 0 0 3px ${selection}` },
  },
  '@media': { [allowed]: { transition: feedback } },
});
globalStyle(`${pad} > canvas`, {
  position: 'relative',
  display: 'block',
  inlineSize: '100%',
  aspectRatio: '8/3',
  height: 'auto',
  touchAction: 'none',
  cursor: 'crosshair',
  borderRadius: 'inherit',
});
globalStyle(`${pad}[aria-disabled=true] > canvas`, { cursor: 'not-allowed', touchAction: 'auto' });
export const padActions = style({
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '.375em',
});
globalStyle(`${padActions} button`, { padding: '.5em .75em', fontSize: '.875em', minBlockSize: '2.5em' });
globalStyle(`${padActions} button:nth-child(3)`, { marginInlineStart: 'auto' });

export const compact = style({
  selectors: { '&[data-over=true]': { outline: `2px dashed ${focus}`, backgroundColor: selection } },
  borderRadius: '1em',
});
export const queue = style({
  margin: '.25em .375em .5em',
  paddingBlockEnd: '.5em',
  borderBlockEnd: rule,
  maxBlockSize: 'min(12em,24dvh)',
  overscrollBehavior: 'contain',
  overflow: 'auto',
  scrollbarWidth: 'thin',
});
export const attach = style({
  display: 'grid',
  placeItems: 'center',
  position: 'relative',
  flex: 'none',
  inlineSize: '2.5em',
  blockSize: '2.5em',
  borderRadius: '50%',
  cursor: 'pointer',
  color: quiet,
  selectors: {
    '&:hover': { color: text, backgroundColor: hover },
    '&:active': { backgroundColor: pressed },
    '&:has(:disabled)': { opacity: 0.5, cursor: 'not-allowed' },
    '&:has(:focus-visible)': { outline: `2px solid ${focus}`, outlineOffset: 1 },
  },
  '@media': { [allowed]: { transition: feedback } },
});

compactStyle(drop, { padding: '.625em .75em', minBlockSize: '4.5em' });
compactStyle(file, { gap: '.375em' });
compactStyle(`${file} + ${file}`, { paddingBlockStart: '.375em' });
compactStyle(`${editor} > [role=toolbar]`, { padding: '.1875em' });
compactStyle(`${editor} > [role=toolbar] button, ${padActions} button`, {
  ...compactRow,
  minInlineSize: 'max(28px, 1.75em)',
  '@media': { '(pointer: coarse)': { minInlineSize: '36px', minBlockSize: '36px' } },
});
compactStyle(draft, { minBlockSize: '4.5em', padding: '.5em .625em' });
compactStyle(`${attach}, ${discard}`, {
  '@media': { '(pointer: fine)': { inlineSize: '2em', blockSize: '2em' } },
});
compactStyle(queue, { margin: '.125em .25em .375em', paddingBlockEnd: '.375em' });
