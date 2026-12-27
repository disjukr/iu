import { createGlobalVar, globalStyle, style } from '@vanilla-extract/css';
import { rowHeight } from './rowHeight.js';
import { vars } from './root.css.js';
import { colors } from './tokens.js';
import { alpha } from './color.js';
import { hover, ink, quiet } from './material.js';
import { allowed } from './motion.css.js';

const phone = '(max-width: 680px)';
const desktop = '(min-width: 681px)';
const coarse = '(pointer: coarse)';
const snap = { scrollSnapAlign: 'start', scrollSnapStop: 'always' } as const;
const lineStyle = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '.5em' };
const soft = '0 1px 2px ' + ink(5);
const feedback = {
  '@media': { [allowed]: { transition: 'background-color .15s, box-shadow .15s, border-color .15s' } },
};
const expanded = createGlobalVar('iu-sidebar-expanded', {
  syntax: '<number>',
  inherits: false,
  initialValue: '1',
});
const width = createGlobalVar('iu-sidebar-width', {
  syntax: '<length>',
  inherits: true,
  initialValue: '216px',
});
export const shell = style({
  position: 'relative',
  height: '100%',
  display: 'grid',
  minHeight: 0,
  vars: {
    [expanded]: '1',
    [width]: 'calc(76px + (var(--iu-sidebar-size, 204px) - 64px) * var(--iu-sidebar-expanded))',
    '--iu-workbench-edge': '6px',
    '--iu-workbench-radius': '14px',
  },
  gridTemplateColumns: width + ' minmax(0,1fr)',
  gridTemplateRows: 'minmax(0,1fr)',
  padding: 'var(--iu-workbench-edge) var(--iu-workbench-edge) var(--iu-workbench-edge) 0',
  '@media': {
    [desktop]: { selectors: { '&[data-mini]': { vars: { [expanded]: '0' } } } },
    [allowed]: { transition: '--iu-sidebar-expanded .18s ease' },
    [phone]: {
      vars: { '--iu-workbench-edge': '10px' },
      gridTemplateColumns: '100% 100%',
      padding: 0,
      overflow: 'auto hidden',
      overscrollBehaviorX: 'contain',
      scrollSnapType: 'x mandatory',
      scrollbarWidth: 'none',
      selectors: { '&:has([data-dragging])': { scrollSnapType: 'none', overflowX: 'hidden' } },
    },
  },
});
export const stage = style({
  gridArea: '1 / 2',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  minHeight: 0,
  overflow: 'hidden',
  border: '1px solid transparent',
  borderRadius: 'var(--iu-workbench-radius, 14px)',
  selectors: {
    [`${shell}:not([data-opening]) &`]: {
      background: `light-dark(${alpha(colors.gray[1], 0.69)}, ${alpha(colors.gray[9], 0.74)})`,
      borderColor: vars.color.border,
      boxShadow: `${soft}, 0 14px 44px ${ink(15)}, 0 4px 12px ${ink(7)}`,
      WebkitBackdropFilter: 'blur(29px) saturate(142%)',
      backdropFilter: 'blur(29px) saturate(142%)',
    },
  },
  '@media': {
    [allowed]: {
      transition: 'background-color .18s, border-color .18s, box-shadow .18s, backdrop-filter .18s',
    },
    [phone]: {
      ...snap,
      borderRadius: 0,
      border: 0,
      paddingBlock: 'env(safe-area-inset-top) env(safe-area-inset-bottom)',
    },
  },
});
const resize = `${shell} > [role=separator]`;
globalStyle(resize, {
  position: 'absolute',
  gridArea: '1 / 2 / 2 / 3',
  inset: '0 100% 0 auto',
  width: 12,
  zIndex: 20,
  cursor: 'col-resize',
  touchAction: 'none',
  userSelect: 'none',
  '@media': { [phone]: { display: 'none' } },
});
globalStyle(`${resize}::before, ${resize}::after`, {
  content: '""',
  position: 'absolute',
  inset: 0,
  margin: 'auto',
  borderRadius: 999,
  width: 2,
  height: 'calc(100% - 36px)',
  background: ink(12),
  opacity: 0,
  '@media': { [allowed]: { transition: 'opacity .1s' } },
});
globalStyle(`${resize}::after`, { width: 4, height: '16%', background: quiet });
globalStyle(`${resize}:is(:hover,:focus-visible,:active)::before`, { opacity: 1 });
globalStyle(`${resize}:is(:hover,:focus-visible,:active)::after`, { opacity: 0.55 });
export const rail = style({
  position: 'relative',
  gridArea: '1 / 1',
  display: 'flex',
  flexDirection: 'column',
  padding: '10px 12px 0',
  fontSize: 13,
  overflow: 'hidden',
  userSelect: 'none',
  '@media': {
    [phone]: {
      ...snap,
      padding: 'max(12px,env(safe-area-inset-top)) 16px max(12px,env(safe-area-inset-bottom))',
    },
  },
});
export const top = style({
  ...lineStyle,
  flex: 'none',
  paddingInline: '10px 2px',
  height: rowHeight,
  '@media': { [phone]: { paddingLeft: 2 } },
});
export const brand = style({ ...lineStyle, fontSize: 13, fontWeight: 780, gap: 4 });
export const heading = style({
  ...lineStyle,
  flex: 'none',
  height: rowHeight,
  margin: '10px 0 6px',
  paddingInline: '10px 3px',
  '@media': { [phone]: { marginTop: 8 } },
});
globalStyle(`${heading} h2`, { fontSize: 12, fontWeight: 625, color: quiet, letterSpacing: '-.014em' });
export const list = style({
  flex: 1,
  minHeight: 0,
  overflow: 'auto',
  paddingBlock: 3,
  marginBlock: -3,
  scrollbarWidth: 'thin',
});
const group = `${rail} [data-sidebar-group]`;
globalStyle(group, {
  ...feedback,
  borderRadius: 13,
  padding: 4,
  marginBottom: 6,
  border: '1px solid transparent',
});
globalStyle(`${group}[data-expanded]`, {
  background: `light-dark(${alpha(colors.gray[0], 0.41)}, ${alpha(colors.gray[9], 0.39)})`,
  borderColor: `light-dark(${alpha(colors.white, 0.52)}, ${alpha(colors.white, 0.14)})`,
  boxShadow: `${soft}, 0 5px 14px ${ink(4)}`,
  WebkitBackdropFilter: 'blur(23px) saturate(135%)',
  backdropFilter: 'blur(23px) saturate(135%)',
});
const line = '[data-sidebar-trigger]';
globalStyle(`${rail} ${line}`, { ...lineStyle, gap: 0 });
globalStyle(`${rail} [data-sidebar-mini] > [role=img]`, {
  position: 'absolute', inset: '2px 2px auto auto', pointerEvents: 'none',
});
const mini = `${rail} [data-sidebar-mini]`;
globalStyle(mini, { position: 'relative', display: 'grid', justifyContent: 'center', marginBlock: 6 });
const actions = '[data-dock-actions]';
globalStyle(actions, { display: 'flex', gap: 2, alignItems: 'center', flex: 'none', color: quiet });
const item = '[data-sidebar-item]';
globalStyle(item, {
  ...feedback,
  display: 'flex',
  alignItems: 'center',
  borderRadius: 8,
  marginInline: 2,
  paddingInlineEnd: 3,
});
globalStyle(`${item}[data-active]`, {
  background: `light-dark(${alpha(colors.white, 0.81)}, ${alpha(colors.white, 0.145)})`,
  boxShadow: soft,
});
const trigger = `${group} > ${line} > button:first-child`;
const tool = `${item} > button:first-child`;
const link = `${list} > a`;
globalStyle(link, { textDecoration: 'none', marginInline: 2 });
globalStyle(`${link}[aria-current]:not([aria-current=false])`, {
  background: `light-dark(${alpha(colors.white, 0.81)}, ${alpha(colors.white, 0.145)})`,
  boxShadow: soft, fontWeight: 610,
});
globalStyle(`${group} ${list}`, { maxBlockSize: '70vh' });
globalStyle(
  `${top} > button, ${heading} > button, ${rail} ${line} > button:not(:first-child), ${mini} button, ${actions} > button, ${item} > button:nth-of-type(2)`,
  {
    display: 'inline-flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: rowHeight,
    height: rowHeight,
    padding: 0,
    flex: 'none',
    borderRadius: 7,
    outlineOffset: '-2px',
  },
);
globalStyle(`${trigger}, ${tool}, ${link}`, {
  ...feedback,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 9,
  flex: 1,
  height: rowHeight,
  fontSize: 13,
  lineHeight: 1.35,
  fontWeight: 500,
  paddingInline: 9,
  color: 'inherit',
  cursor: 'pointer',
  background: 'transparent',
  textAlign: 'start',
  whiteSpace: 'nowrap',
  borderRadius: 8,
  '@media': { ...feedback['@media'], [coarse]: { fontSize: 14 } },
});
globalStyle(`${trigger}:focus-visible, ${tool}:focus-visible`, {
  outline: `2px solid ${vars.color.focus}`,
  outlineOffset: '-2px',
});
globalStyle(trigger, { gap: 6, fontWeight: 630, paddingInline: '3px 5px' });
globalStyle(`${trigger} > svg:first-child`, {
  opacity: 0.68,
  '@media': { [allowed]: { transition: 'rotate .19s' } },
});
globalStyle(`${trigger}[aria-expanded=true] > svg:first-child`, { rotate: '90deg' });
globalStyle(`${tool}, ${group} ${link}`, { paddingInlineStart: 21 });
globalStyle(`${tool} svg`, { opacity: 0.85 });
globalStyle(`${tool} span`, { overflow: 'hidden', textOverflow: 'ellipsis' });
globalStyle(`${item}[data-active] > button:first-child`, { fontWeight: 610 });
globalStyle(`${trigger}:hover, ${link}:not([aria-current]):hover, ${item}:not([data-active]):hover`, {
  '@media': { '(hover: hover)': { background: hover } },
});
const collapse = `${rail} [data-sidebar-collapse]`;
globalStyle(collapse, {
  display: 'grid',
  gridTemplateRows: '1fr',
  '@media': { [allowed]: { transition: 'grid-template-rows .2s, opacity .16s, visibility .2s' } },
});
globalStyle(`${collapse}[inert]`, { gridTemplateRows: '0fr', opacity: 0, visibility: 'hidden' });
globalStyle(`${collapse} > div`, { minHeight: 0, overflow: 'hidden' });
const small = `${shell}[data-mini]`;
// Keep the collapsed controls stationary while the grid track finishes closing.
globalStyle(`${small} ${top}, ${small} ${heading}, ${small} ${list}`, {
  '@media': { [desktop]: { width: 52 } },
});
globalStyle(`${small} ${heading}`, {
  '@media': { [desktop]: { paddingInline: 0, justifyContent: 'center' } },
});
globalStyle(`${small} ${top}`, {
  '@media': {
    [desktop]: { display: 'grid', gridTemplate: '100% / 10px 32px 10px', paddingInline: 0, gap: 0 },
  },
});
globalStyle(`${small} ${brand}`, { '@media': { [desktop]: { gridColumn: 2 } } });
globalStyle(`${top} > button`, { '@media': { [allowed]: { transition: 'opacity .1s' } } });
globalStyle(`${small} ${top} > button`, {
  '@media': { [desktop]: { width: 24, minWidth: 0, maxWidth: 'none', marginLeft: -4, justifySelf: 'start' } },
});
globalStyle(`${small} ${rail}:not(:hover) ${top} > button:not(:focus-visible)`, {
  '@media': { [desktop + ' and (hover: hover)']: { opacity: 0 } },
});
