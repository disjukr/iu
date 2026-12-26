import { alpha } from './color.js';
import { vars } from './root.css.js';
import { colors } from './tokens.js';

// Translucent ink follows both the theme and the application's foreground color.
export const ink = (amount: number) => `color-mix(in srgb, ${vars.color.text} ${amount}%, transparent)`;
export const rule = `1px solid ${ink(14)}`;
// Dark glass can sit over white content. Give secondary labels enough
// contrast after the surface, the control and the text are composited.
export const quiet = `light-dark(${ink(72)}, ${ink(81)})`;
export const hover = ink(6);
export const pressed = ink(10);
export const selection = `color-mix(in srgb, ${vars.color.focus} 11%, transparent)`;
export const linkInk = `light-dark(${colors.blue[9]}, ${colors.blue[2]})`;
export const danger = `light-dark(color-mix(in srgb, ${colors.red[9]} 85%, ${colors.gray[9]}), ${colors.red[2]})`;
export const caution = `light-dark(color-mix(in srgb, ${colors.orange[9]} 66%, ${colors.gray[9]}), ${colors.orange[2]})`;
export const well = `light-dark(${alpha(colors.white, .65)}, ${alpha(colors.black, .17)})`;
export const frost = `light-dark(${alpha(colors.white, .56)}, ${alpha(colors.white, .085)})`;
export const glint = `inset 0 1px 0 light-dark(${alpha(colors.white, .86)}, ${alpha(colors.white, .12)})`;
export const lift = `${glint}, 0 1px 2px ${alpha(colors.black, .08)}`;
export const glassFilter = `blur(${vars.glass.blur}) saturate(130%)`;
export const raisedGlass = {
  backgroundColor: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.glass.shadow,
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
};
export const labelText = { fontSize: '.875em', lineHeight: 1.45, fontWeight: 550 };
