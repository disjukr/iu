import { alpha } from './color.js';
import { vars } from './root.css.js';
import { colors } from './tokens.js';

// Translucent ink follows both the theme and the application's foreground color.
export const ink = (amount: number) => `color-mix(in srgb, ${vars.color.text} ${amount}%, transparent)`;
export const rule = `1px solid ${ink(14)}`;
// Keep secondary text readable when a light surface crosses a very dark
// image or a dark surface is placed on white.
export const quiet = `light-dark(${ink(81)}, ${ink(85)})`;
export const hover = ink(6);
export const pressed = ink(10);
export const selection = `color-mix(in srgb, ${vars.color.focus} 11%, transparent)`;
function accent(light: string, weight: number, dark: string) {
  return `light-dark(color-mix(in srgb, ${light} ${weight}%, ${colors.black}), ${dark})`;
}
export const linkInk = accent(colors.blue[9], 62, colors.blue[1]);
// Increase chroma without washing out white button labels.
export const dangerFill = `hsl(from ${colors.red[9]} h 90% l)`;
export const dangerStroke = `light-dark(${colors.red[9]}, ${colors.red[4]})`;
// Keep the red hue at full saturation instead of darkening the button fill with black.
export const danger = `light-dark(hsl(from ${colors.red[9]} h 100% 36%), ${colors.red[3]})`;

// Limit contrast correction to glass carrying iu error text. Other alerts and
// the application's own state attributes must not change the panel surface.
export const errorGlass = {
  backgroundColor: `light-dark(color-mix(in srgb, ${vars.color.surface} 46%, ${colors.gray[0]}), ${vars.color.surface})`,
};

export const caution = accent(colors.orange[9], 50, colors.orange[2]);
export const success = accent(colors.teal[9], 56, colors.teal[2]);
export const well = `light-dark(${alpha(colors.white, .65)}, ${alpha(colors.black, .17)})`;
export const frost = `light-dark(${alpha(colors.white, .56)}, ${alpha(colors.gray[6], .14)})`;
export const lift = `0 1px 2px ${alpha(colors.black, .08)}`;
export const glassFilter = `blur(${vars.glass.blur}) saturate(130%)`;
export const raisedGlass = {
  backgroundColor: vars.color.surface,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.glass.shadow,
  WebkitBackdropFilter: glassFilter,
  backdropFilter: glassFilter,
};
export const labelText = { fontSize: '.875em', lineHeight: 1.45, fontWeight: 550 };
