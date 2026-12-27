import { compactStyle, compactRow, rowHeight } from './density.js';
import { globalStyle, style } from '@vanilla-extract/css';
import { rtlStyle } from './direction.js';
import { focusRing, vars } from './root.css.js';
import { colors } from './tokens.js';
import { anchorSupport, item, row } from './primitives.css.js';
import { allowed, ease, feedback, quick, standard } from './motion.css.js';
import { frost, glassFilter, hover, ink, lift, pressed, quiet, raisedGlass, rule, well } from './material.js';

const { text } = vars.color;
const contrast = `light-dark(${colors.white}, ${colors.gray[9]})`;
const blur = { WebkitBackdropFilter: glassFilter, backdropFilter: glassFilter };
const small = '(max-width: 33em)';
const compact = '(max-width: 25em)';
const link = {
  display: 'flex',
  alignItems: 'center',
  gap: '.625em',
  padding: '.5em .75em',
  textDecoration: 'none',
  minBlockSize: rowHeight,
  lineHeight: 1.375,
  fontWeight: 475,
  textAlign: 'start',
  fontSize: '.9375em',
  color: quiet,
  borderRadius: '.5em',
  '@media': { [allowed]: { transition: feedback } },
} as const;

export const shell = style({
  display: 'grid',
  gridTemplateColumns: 'fit-content(38%) minmax(0, 1fr)',
  minInlineSize: 0,
  border: rule,
  borderRadius: vars.glass.radius,
  containerType: 'inline-size',
  overflowWrap: 'anywhere',
  backgroundColor: vars.color.surface,
  boxShadow: lift,
});
globalStyle(`${shell} > :is(header,footer)`, {
  ...blur,
  display: 'grid',
  alignItems: 'center',
  minBlockSize: rowHeight,
  paddingInline: '1em',
  backgroundColor: frost,
  gridColumn: '1 / -1',
});
globalStyle(`${shell} > header`, {
  boxShadow: `inset 0 -1px ${ink(12)}`,
  borderRadius: 'inherit',
  borderEndStartRadius: 0,
  borderEndEndRadius: 0,
});
globalStyle(`${shell} > footer`, {
  boxShadow: `inset 0 1px ${ink(12)}`,
  borderRadius: 'inherit',
  borderStartStartRadius: 0,
  borderStartEndRadius: 0,
});
globalStyle(`${shell} > aside`, {
  ...blur,
  padding: '.625em',
  borderInlineEnd: rule,
  '@container': { [small]: { gridColumn: '1 / -1', borderInlineEnd: 0, borderBlockEnd: rule } },
});
globalStyle(`${shell} > [data-content]`, {
  padding: '1.125em',
  minInlineSize: 0,
  backgroundColor: well,
  borderEndEndRadius: 'inherit',
  '@container': { [small]: { gridColumn: '1 / -1', padding: '.875em', borderEndStartRadius: 'inherit' } },
});
globalStyle(`${shell} > aside > nav`, {
  display: 'flex',
  gap: '.125em',
  flexDirection: 'column',
  '@container': { [small]: { flexDirection: 'row', flexWrap: 'wrap' } },
});

export const menu = style([row, { gap: '.1875em', containerType: 'inline-size' }]);
export const panel = style({
  minInlineSize: 'min(14em, calc(100vw - 1em))',
  padding: '.375em',
  borderRadius: '.8125em',
});
export const section = style({ display: 'grid', gap: '.125em' });
export const extra = style({ padding: '.75em', borderBlockEnd: rule, marginBlockEnd: '.25em' });
export const toc = style({ display: 'grid', gap: '.125em', alignContent: 'start', minInlineSize: 0 });
export const menuTrigger = style([
  item,
  {
    fontSize: '.9375em',
    fontWeight: 500,
    minBlockSize: rowHeight,
    gap: '.375em',
    selectors: { '&[aria-expanded=true]': { backgroundColor: pressed } },
  },
]);
for (const parent of [section, toc, menu, `${shell} > aside`]) {
  globalStyle(`${parent} a`, link);
  compactStyle(`${parent} a`, { ...compactRow, gap: '.375em' });
  globalStyle(`${parent} a:hover:not([aria-disabled=true])`, { color: text, backgroundColor: hover });
  globalStyle(`${parent} a[aria-current]:not([aria-current=false])`, {
    color: text,
    backgroundColor: pressed,
    fontWeight: 575,
  });
  globalStyle(`${parent} a:focus-visible`, { outlineOffset: -2 });
}

export const breadcrumbs = style({
  display: 'flex',
  flex: '1 1 auto',
  alignItems: 'center',
  minInlineSize: 0,
  gap: '.5em',
  // In a toolbar, measure the pane, not the space left after its actions.
  containerType: 'inline-size',
  selectors: { '[role="toolbar"] > &': { gap: 'inherit', containerType: 'normal' } },
});
globalStyle(`${breadcrumbs} > button`, { flex: 'none' });
export const trail = style({
  display: 'flex',
  alignItems: 'center',
  minInlineSize: 0,
  gap: 'inherit',
  listStyle: 'none',
});
export const trailAction = style([
  focusRing,
  {
    background: 'transparent',
    cursor: 'pointer',
    selectors: { '&:disabled': { cursor: 'not-allowed', opacity: .55 } },
  },
]);
globalStyle(`${section} > ${trailAction}`, link);
compactStyle(`${section} > ${trailAction}`, compactRow);
globalStyle(`${section} > ${trailAction}:enabled:hover`, { backgroundColor: hover });
globalStyle(`${trail} > li`, {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  color: quiet,
  minInlineSize: 0,
});
globalStyle(`${trail} > li:has(> button[aria-expanded])`, { flex: 'none' });
globalStyle(`${trail} > li:last-child`, { minInlineSize: 'min(3em, 100%)' });
globalStyle(`${trail} > [data-context]`, {
  '@container': { '(max-width: 420px)': { display: 'none' } },
  '@media': { '(max-width: 420px)': { display: 'none' } },
});
globalStyle(`${trail} > li > svg`, { flex: 'none' });
rtlStyle(`${trail} > li > svg`, { transform: 'scaleX(-1)' });
rtlStyle(`${breadcrumbs} > button > svg`, { transform: 'scaleX(-1)' });
globalStyle(`${trail} > li > :is(a, span, h2, ${trailAction})`, {
  display: 'block',
  minInlineSize: 0,
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
  overflow: 'hidden',
  color: 'inherit',
  textDecoration: 'none',
});
globalStyle(`${trail} > li > :is(a, ${trailAction})`, {
  minBlockSize: rowHeight,
  lineHeight: rowHeight,
  paddingInline: '.25em',
  borderRadius: '.25em',
});
globalStyle(`${trail} > li > :is(a[href], ${trailAction}:enabled):hover`, { color: text, textDecoration: 'underline' });
globalStyle(`${trail} > li > [aria-current=page]`, {
  color: text,
  fontSize: vars.font.fontSize,
  fontWeight: 625,
  letterSpacing: '-.014em',
});
globalStyle(`${trail} > li > h2`, { lineHeight: 1.4 });

export const more = style([item, { justifyContent: 'center', minInlineSize: '2.25em', padding: '.25em' }]);

export const bottom = style({
  ...raisedGlass,
  display: 'flex',
  position: 'sticky',
  insetBlockEnd: 0,
  gap: '.1875em',
  padding: '.3125em',
  paddingBlockEnd: 'max(.3125em, env(safe-area-inset-bottom))',
  borderRadius: '1.0625em',
  zIndex: 1,
});
globalStyle(`${bottom} > a`, {
  flex: '1 1 0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '.375em',
  paddingBlock: '.625em',
  textDecoration: 'none',
  lineHeight: 1.25,
  color: quiet,
  fontSize: '.8125em',
  fontWeight: 550,
  borderRadius: '.875em',
  minBlockSize: '4.25em',
});
globalStyle(`${bottom} > a[aria-current]`, { color: text, backgroundColor: pressed });
globalStyle(`${bottom} > a:hover:not([aria-current],[aria-disabled])`, { backgroundColor: hover });
globalStyle(`${bottom} > a:focus-visible`, { outlineOffset: -1 });
globalStyle(`${bottom} > a > svg`, {
  '@media': { [allowed]: { transition: `scale ${standard}` } },
});
globalStyle(`${bottom} > a[aria-current] > svg`, { '@media': { [allowed]: { scale: '1.08' } } });
globalStyle(`${bottom}::after`, {
  '@supports': { [anchorSupport]: { backgroundColor: pressed, borderRadius: '.75em', boxShadow: 'none' } },
});

export const paging = style({
  display: 'grid',
  gridAutoFlow: 'column',
  gridAutoColumns: 'minmax(0, 2.375em)',
  inlineSize: 'min(100%, 22em)',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '.125em',
  fontVariantNumeric: 'tabular-nums',
});
export const page = style([
  item,
  {
    justifyContent: 'center',
    inlineSize: '100%',
    fontSize: '.875em',
    padding: 0,
    minBlockSize: rowHeight,
    fontWeight: 525,
    whiteSpace: 'nowrap',
    borderRadius: '.625em',
    selectors: {
      '&:focus-visible': { outlineOffset: -1 },
      '&[aria-current=page]': { color: contrast, backgroundColor: text },
    },
  },
]);
globalStyle(`${paging}::after`, {
  '@supports': { [anchorSupport]: { backgroundColor: text, borderRadius: '.55em', boxShadow: 'none' } },
});
rtlStyle(`${paging} > button > svg`, { transform: 'scaleX(-1)' });
export const ellipsis = style({
  textAlign: 'center',
  color: quiet,
  fontSize: '.875em',
  inlineSize: '100%',
});

export const steps = style({
  display: 'flex',
  listStyle: 'none',
  containerType: 'inline-size',
  gap: '.25em',
  minInlineSize: 0,
});
export const step = style({
  flex: '1 1 0',
  position: 'relative',
  minInlineSize: 0,
  selectors: {
    '&:not(:first-child)::before, &:not(:first-child)::after': {
      content: '""',
      position: 'absolute',
      insetInlineEnd: 'calc(50% + 1.25em)',
      inlineSize: 'calc(100% - 2.25em)',
      insetBlockStart: '1.1875em',
      blockSize: '2px',
      backgroundColor: ink(14),
      borderRadius: '1em',
      pointerEvents: 'none',
    },
  },
});
globalStyle(`${step}:not(:first-child)::after`, {
  transformOrigin: 'left',
  transform: 'scaleX(0)',
  backgroundColor: text,
  '@media': { [allowed]: { transition: `transform 200ms ${ease}` } },
});
rtlStyle(`${step}:not(:first-child)::after`, { transformOrigin: 'right' });
globalStyle(`${step}[data-reached=true]:not(:first-child)::after`, { transform: 'scaleX(1)' });
export const stepButton = style([
  focusRing,
  {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '.5em',
    inlineSize: '100%',
    color: quiet,
    backgroundColor: 'transparent',
    paddingBlock: '.25em',
    minBlockSize: rowHeight,
    borderRadius: '.5em',
    cursor: 'pointer',
    lineHeight: 1.375,
    overflowWrap: 'anywhere',
    selectors: {
      '&[aria-current=step]': { color: text, fontWeight: 600 },
      '&:disabled': { cursor: 'not-allowed' },
      '&:hover:enabled': { backgroundColor: hover },
    },
    '@media': { [allowed]: { transition: feedback } },
  },
]);
export const number = style({
  display: 'inline-grid',
  placeItems: 'center',
  blockSize: '2em',
  inlineSize: '2em',
  borderRadius: '50%',
  border: `1px solid ${ink(27)}`,
  fontWeight: 575,
  backgroundColor: frost,
  selectors: {
    '[aria-current=step] > &': { color: contrast, backgroundColor: text, borderColor: text },
    '[data-complete=true] > &': { color: text, backgroundColor: pressed, borderColor: 'transparent' },
  },
  '@media': { [allowed]: { transition: feedback } },
});
export const name = style({ fontSize: '.875em', '@container': { [compact]: { display: 'none' } } });
export const compactLabel = style({
  display: 'none',
  textAlign: 'center',
  fontSize: '.875em',
  fontWeight: 550,
  marginBlockStart: '.375em',
  '@container': { [compact]: { display: 'block' } },
});
export const stepContainer = style({ containerType: 'inline-size' });

export const overflow = style([row, { position: 'relative', gap: '.5em' }]);
export const overflowItem = style({ flexShrink: 0, maxInlineSize: '100%', overflowWrap: 'anywhere' });
globalStyle(`${overflowItem} > a:only-child`, {
  display: 'inline-flex',
  alignItems: 'center',
  minBlockSize: rowHeight,
  verticalAlign: 'middle',
});
globalStyle(`${overflow} > button`, { minBlockSize: rowHeight });
export const measured = style({
  position: 'absolute',
  visibility: 'hidden',
  insetBlockStart: 0,
  insetInlineStart: 0,
  pointerEvents: 'none',
});

// The moving marker provides the fill in anchor-capable browsers.
globalStyle(`${bottom} > a[aria-current], ${paging} > button[aria-current]`, {
  '@supports': { [anchorSupport]: { backgroundColor: 'transparent' } },
  '@media': { '(forced-colors: active)': { outline: '2px solid Highlight', outlineOffset: -2 } },
});
globalStyle(`${menu} > :is(a,button)`, {
  '@container': { [small]: { fontSize: '.875em', paddingInline: '.375em', gap: '.25em' } },
});
globalStyle(`${overflow} > ${overflowItem}`, {
  '@media': { [allowed]: { transition: `opacity ${quick}, translate ${standard}` } },
});
globalStyle(`${overflow} > ${overflowItem}${measured}`, {
  '@media': { [allowed]: { opacity: 0, translate: '0 -.25em' } },
});

compactStyle(`${shell} > :is(header,footer)`, { paddingInline: '.75em' });
compactStyle(`${shell} > aside`, { padding: '.25em' });
compactStyle([`${shell} > [data-content]`, extra], { padding: '.75em' });
compactStyle([section, toc], { gap: 0 });
compactStyle(menuTrigger, { ...compactRow, gap: '.375em' });
compactStyle(menu, { gap: '.125em' });
compactStyle(panel, { padding: '.1875em', borderRadius: '.625em' });

compactStyle(overflow, { gap: '.375em' });
compactStyle(more, { ...compactRow, minInlineSize: '1.75em', paddingInline: '.25em' });
compactStyle(`${bottom} > a`, { minBlockSize: 'max(44px, 3.5em)', paddingBlock: '.25em', gap: '.125em' });
compactStyle(paging, { '@media': { '(pointer: fine)': { gridAutoColumns: 'minmax(0, 1.875em)' } } });
compactStyle(stepButton, { gap: '.25em', paddingBlock: '.125em' });
compactStyle(number, { inlineSize: '1.75em', blockSize: '1.75em' });
compactStyle([`${step}:not(:first-child)::before`, `${step}:not(:first-child)::after`], {
  insetBlockStart: 'calc(1em - 1px)',
});
