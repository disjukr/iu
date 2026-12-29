import { compactStyle, compactControl, compactRow, rowHeight } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { alpha } from './color.js';
import { paddings as buttonPaddings } from './button.css.js';
import { colors } from './tokens.js';
import { compound } from './input.css.js';
import { focusRing, vars } from './root.css.js';
import { anchorSupport, disclosure, item, row } from './primitives.css.js';
import { frost, glassFilter, hover, ink, lift, pressed, quiet, rule, selection } from './material.js';
import { allowed, feedback, quick } from './motion.css.js';

const { text, focus } = vars.color;
const hc = '(forced-colors: active)';

export const accordion = style({});
globalStyle(`${accordion} > div + div`, { boxShadow: `inset 0 1px ${ink(14)}` });
// Round only the outer corners. The fill meets adjacent rows and content flush.
export const accordionTrigger = style([
  disclosure,
  {
    selectors: {
      [`${accordion} > :not(:first-child) > * > &`]: { borderStartStartRadius: 0, borderStartEndRadius: 0 },
      [`${accordion} > :not(:last-child) > * > &, &[aria-expanded=true]`]: {
        borderEndStartRadius: 0,
        borderEndEndRadius: 0,
      },
    },
  },
]);
export const details = style([
  disclosure,
  {
    paddingBlock: '.375em',
    fontWeight: 525,
  },
]);

// A tab identifies the visible panel. Leave the rest of the row clear.
export const tabs = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '.25em',
  minInlineSize: 0,
  maxInlineSize: '100%',
  boxShadow: `inset 0 -1px ${ink(14)}`,
  selectors: {
    '&[aria-orientation=vertical]': {
      flexDirection: 'column',
      flexWrap: 'nowrap',
      boxShadow: 'none',
      borderInlineEnd: rule,
    },
  },
});
export const vertical = style({
  display: 'flex',
  gap: '1em',
  alignItems: 'start',
});
export const tabPanel = style([
  focusRing,
  {
    flex: '1 1 auto',
    minInlineSize: 0,
    overflowWrap: 'anywhere',
  },
]);
export const tab = style([
  item,
  {
    fontWeight: 550,
    justifyContent: 'center',
    color: quiet,
    padding: '.375em .875em',
    border: 'none',
    borderRadius: '.375em .375em 0 0',
    selectors: {
      '&[aria-selected=true]': { color: text, backgroundColor: 'transparent', boxShadow: 'inset 0 -2px' },
      '[aria-orientation=vertical] > &': { justifyContent: 'start', borderRadius: '.375em' },
      '[aria-orientation=vertical] > &[aria-selected=true]': { boxShadow: 'none', backgroundColor: pressed },
      '&:hover:enabled:not([aria-selected=true])': { color: text, backgroundColor: hover },
      '&:focus-visible': { outlineOffset: -3 },
    },
  },
]);
globalStyle(`${tabs}::after`, {
  '@supports': {
    [anchorSupport]: {
      borderRadius: 0,
      backgroundColor: 'transparent',
      boxShadow: 'none',
      borderBlockEnd: `2px solid ${text}`,
    },
  },
});
globalStyle(`${tabs}[aria-orientation=vertical]::after`, {
  '@supports': { [anchorSupport]: { borderBlockEnd: 0, borderInlineEnd: `2px solid ${text}` } },
});
globalStyle(`${tabs} > ${tab}[aria-selected=true]`, {
  '@supports': { [anchorSupport]: { backgroundColor: 'transparent', boxShadow: 'none' } },
  '@media': { [hc]: { outline: '2px solid Highlight', outlineOffset: -2 } },
});

// Mutually exclusive values share one recessed track and one moving lens.
const lens = {
  backgroundColor: `light-dark(${alpha(colors.white, 0.9)}, ${alpha(colors.gray[6], 0.48)})`,
  borderRadius: '.4375em',
  boxShadow: `${lift}, 0 0 0 1px ${ink(6)}`,
};
export const segments = style([
  row,
  {
    inlineSize: 'fit-content',
    maxInlineSize: '100%',
    gap: '.125em',
    padding: '0 .1875em',
    borderRadius: '.625em',
    backgroundColor: `light-dark(${ink(6)}, ${alpha(colors.black, .18)})`,
    WebkitBackdropFilter: glassFilter,
    backdropFilter: glassFilter,
    boxShadow: `inset 0 1px 2px ${ink(8)}`,
  },
]);
globalStyle(`${segments}::after`, { '@supports': { [anchorSupport]: lens } });
export const segment = style([
  item,
  {
    flex: '1 0 auto',
    minInlineSize: '4.75em',
    justifyContent: 'center',
    padding: '.375em .75em',
    color: ink(86),
    border: 'none',
    fontWeight: 550,
    selectors: {
      '&[aria-checked=true]': { ...lens, color: text },
      '&:focus-visible': { outlineOffset: 0 },
    },
  },
]);
globalStyle(`${segments} > ${segment}[aria-checked=true]`, {
  '@supports': { [anchorSupport]: { backgroundColor: 'transparent', boxShadow: 'none' } },
  '@media': { [hc]: { outline: '2px solid Highlight', outlineOffset: -2 } },
});

export const toggles = style([
  row,
  {
    inlineSize: 'fit-content',
    maxInlineSize: '100%',
    gap: '.125em',
    borderRadius: '.625em',
    padding: '0 .1875em',
    boxShadow: `inset 0 0 0 1px ${ink(14)}`,
  },
]);
export const toggle = style([
  item,
  {
    minInlineSize: rowHeight,
    justifyContent: 'center',
    fontWeight: 525,
    selectors: {
      '&[aria-pressed=true]': { color: text, backgroundColor: pressed },
      '&:focus-visible': { outlineOffset: -1 },
    },
  },
]);
globalStyle(`${toggles}::after`, {
  '@supports': { [anchorSupport]: { backgroundColor: pressed, boxShadow: 'none' } },
});
export const toolbar = style([
  row,
  {
    inlineSize: 'fit-content',
    maxInlineSize: '100%',
    gap: '.25em',
    backgroundColor: frost,
    boxShadow: `inset 0 0 0 1px ${ink(14)}, ${lift}`,
    border: 0,
    borderRadius: '.8125em',
    WebkitBackdropFilter: glassFilter,
    backdropFilter: glassFilter,
    paddingInline: '.25em',
    selectors: { '&[aria-orientation=vertical]': { flexDirection: 'column', alignItems: 'stretch', padding: '.25em 0' } },
  },
]);

export const rating = style([
  row,
  {
    gap: 0,
    inlineSize: 'fit-content',
    maxInlineSize: '100%',
    color: `light-dark(${colors.yellow[9]}, ${colors.yellow[4]})`,
    selectors: { '&[role=img]': { gap: '.125em' } },
  },
]);
export const score = style([
  focusRing,
  {
    display: 'inline-grid',
    placeItems: 'center',
    color: quiet,
    background: 'transparent',
    borderRadius: '.375em',
    inlineSize: rowHeight,
    blockSize: rowHeight,
    cursor: 'pointer',
    selectors: {
      '&[data-filled=true]': { color: 'inherit' },
      '&[data-preview=true]': { color: focus },
      '&:disabled': { cursor: 'not-allowed', opacity: 0.55 },
      '&:focus-visible': { outlineOffset: -2 },
    },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
globalStyle(`${score} > svg`, {
  pointerEvents: 'none', '@media': { [allowed]: { transition: `scale ${quick}` } } });
globalStyle(`${score}:hover:enabled > svg`, { '@media': { [allowed]: { scale: '1.16' } } });

export const tag = style({
  display: 'inline-flex',
  alignItems: 'center',
  verticalAlign: 'middle',
  maxInlineSize: '100%',
  color: text,
  backgroundColor: ink(7),
  borderRadius: '.5em',
  gap: '.125em',
  fontSize: '.875em',
  fontWeight: 500,
  lineHeight: 1.375,
  overflowWrap: 'anywhere',
  selectors: {
    '&:has([aria-pressed])': { backgroundColor: frost, boxShadow: `inset 0 0 0 1px ${ink(18)}` },
    '&:has([aria-pressed=true])': { backgroundColor: selection, boxShadow: `inset 0 0 0 1px ${focus}` },
    '&:has(:disabled)': { opacity: 0.55 },
  },
  '@media': { [allowed]: { transition: feedback } },
});
export const tagText = style({
  padding: '.25em .625em',
  minInlineSize: 0,
  selectors: { '&:not(:last-child)': { paddingInlineEnd: '.125em' } },
});
export const tagAction = style([
  focusRing,
  {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '.375em',
    flexShrink: 0,
    backgroundColor: 'transparent',
    color: 'inherit',
    minInlineSize: '2em',
    minBlockSize: rowHeight,
    borderRadius: 'inherit',
    cursor: 'pointer',
    selectors: {
      '&[aria-pressed]': { minInlineSize: 0, flexShrink: 1, padding: '.4em .75em' },
      '&:hover:enabled': { backgroundColor: hover },
      '&:active:enabled': { backgroundColor: pressed },
      '&:disabled': { cursor: 'not-allowed' },
    },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
export const tags = style({
  cursor: 'text',
  padding: '1px .5em',
  flexWrap: 'wrap',
  gap: '.3125em',
});
globalStyle(`${tags} > input[type=text]`, {
  flex: '1 1 7em',
  inlineSize: 'auto',
  padding: '0 .25em',
  minBlockSize: `calc(${rowHeight} - 4px)`,
});

compactStyle(toolbar, { gap: '.125em', paddingInline: '.125em', borderRadius: '.5625em' });
const horizontal = `${toolbar}[aria-orientation=horizontal]`;
globalStyle(`${horizontal}`, {
  inlineSize: '100%',
  flex: 'none',
  flexWrap: 'nowrap',
  blockSize: rowHeight,
  paddingInline: 'var(--iu-toolbar-inset, 11px)',
  gap: 'var(--iu-toolbar-gap, 7px)',
  '@container': {
    '(max-width: 420px)': {
      paddingInline: 'var(--iu-toolbar-inset, 7px)',
      gap: 'var(--iu-toolbar-gap, 4px)',
    },
  },
  backgroundColor: `light-dark(${alpha(colors.white, .38)}, ${alpha(colors.blue[1], .06)})`,
  boxShadow: `inset 0 -1px ${ink(12)}`, borderRadius: 0, WebkitBackdropFilter: 'none', backdropFilter: 'none',
});
globalStyle(`${horizontal} > :is(button,a[href]):not(:where(${buttonPaddings.fit}, ${buttonPaddings.custom}))`, {
  flex: 'none', minBlockSize: rowHeight, whiteSpace: 'nowrap',
});
globalStyle(`${horizontal} > button[aria-haspopup=menu]${buttonPaddings.fit}:has(> svg:only-child)`, {
  inlineSize: rowHeight, blockSize: rowHeight, flex: 'none', paddingInline: 0,
});
// Keep the padding chosen by callers, including icon-only actions.
const toolbarAction = `${toolbar}[aria-orientation=vertical] > :is(button, a[href]):not(:where(${buttonPaddings.fit}, ${buttonPaddings.custom}))`;
compactStyle(toolbarAction, {
  minBlockSize: rowHeight,
  padding: '0 .5em',
  borderRadius: '.375em',
});
compactStyle(`${toolbarAction}[aria-label]:has(> svg:only-child)`, {
  minInlineSize: rowHeight,
  paddingInline: '.1875em',
});

compactStyle(tab, { ...compactControl, padding: '.125em .625em', borderRadius: 0 });
compactStyle([segments, toggles], { gap: '.0625em', paddingInline: '.125em', borderRadius: '.5em' });
compactStyle(segment, { ...compactRow, minInlineSize: '3.625em' });
compactStyle(toggle, { ...compactRow, minInlineSize: rowHeight });
compactStyle(tagText, { paddingBlock: '.125em' });
compactStyle([tagAction, `${tagAction}[aria-pressed]`], {
  ...compactRow,
  minInlineSize: '24px',
  paddingInline: '.25em',
});
compactStyle(`${tagAction}[aria-pressed]`, { paddingInline: '.5em' });
compactStyle(tags, { padding: '1px .375em', gap: '.25em' });
globalStyle(`${compound} ${tagAction}`, { minBlockSize: `calc(${rowHeight} - 4px)`, paddingBlock: 0 });
