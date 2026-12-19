import { For, createSignal, createEffect } from 'solid-js';
import { Input } from './Input.js';
import { colors } from './tokens.js';
import { focusRing, vars } from './root.css.js';
import { aria, clamp, reconcileInput, state, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
export type HSV = { h: number; s: number; v: number; a?: number };
const initial: HSV = { h: 210, s: 80, v: 90, a: 1 };
export function colorHex(c: HSV) {
  const h = c.h / 60,
    s = c.s / 100,
    v = c.v / 100;
  function channel(n: number) {
    const k = (n + h) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  }
  const values = [channel(5), channel(3), channel(1)];
  if (c.a != null && c.a < 1) values.push(c.a);
  return (
    '#' +
    values
      .map((x) =>
        Math.round(clamp(x, 0, 1) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
export function parseColor(text: string): HSV | undefined {
  if (!/^#[\da-f]{6}([\da-f]{2})?$/i.test(text)) return;
  const [r, g, b, a] = text
    .slice(1)
    .match(/../g)!
    .map((x) => parseInt(x, 16) / 255);
  const max = Math.max(r, g, b),
    d = max - Math.min(r, g, b);
  const sector = !d ? 0 : max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
  return { h: (sector * 60 + 360) % 360, s: max ? (100 * d) / max : 0, v: 100 * max, a: a ?? 1 };
}
export type ColorSwatchProps = { color: string; label: string; size?: string };
export function ColorSwatch(p: ColorSwatchProps) {
  return (
    <span
      role="img"
      aria-label={p.label}
      title={p.label}
      style={{
        display: 'inline-block',
        width: p.size ?? '1.75em',
        height: p.size ?? '1.75em',
        background: p.color,
        border: s.line,
        'border-radius': '.4em',
      }}
    />
  );
}
export type ColorSliderProps = ValueProps<number> & {
  channel: 'hue' | 'alpha' | 'saturation' | 'brightness';
  label?: string;
  color?: string;
};
export function ColorSlider(p: ColorSliderProps) {
  const [v, set] = state(p, 0);
  const max = () => (p.channel === 'hue' ? 360 : p.channel === 'alpha' ? 1 : 100);
  return (
    <label class={s.stack}>
      {p.label ?? p.channel}
      <input
        type="range"
        class={s.range}
        style={{ 'accent-color': p.color ?? vars.color.focus }}
        min={0}
        max={max()}
        step={p.channel === 'alpha' ? 0.01 : 1}
        value={v()}
        disabled={p.disabled}
        onInput={(e) => {
          set(e.currentTarget.valueAsNumber);
          if (p.value !== undefined) reconcileInput(e.currentTarget, v);
        }}
      />
    </label>
  );
}
export type ColorFieldProps = ValueProps<HSV> & { label?: string; channels?: boolean; name?: string };
export function ColorField(p: ColorFieldProps) {
  const [v, set] = state(p, initial),
    [draft, write] = createSignal<string>();
  createEffect(
    () => colorHex(v()),
    () => {
      write(undefined);
    },
    { defer: true },
  );
  const invalid = () => draft() != null && !parseColor(draft()!);
  return (
    <div class={s.stack}>
      <div class={s.row}>
        <ColorSwatch color={colorHex(v())} label={colorHex(v())} />
        <Input
          name={p.name}
          disabled={p.disabled}
          label={p.label ?? 'Hex color'}
          aria-invalid={aria(invalid())}
          pattern="#[a-fA-F0-9]{6}([a-fA-F0-9]{2})?"
          value={draft() ?? colorHex(v())}
          onInput={(e) => {
            const t = e.currentTarget.value;
            write(t);
            const next = parseColor(t);
            if (next) set(next);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') write(undefined);
          }}
        />
      </div>
      {invalid() && (
        <span role="alert" class={s.error}>
          Use #RRGGBB or #RRGGBBAA
        </span>
      )}
      {p.channels && (
        <div class={s.row}>
          {(['h', 's', 'v', 'a'] as const).map((k) => {
            const limit = k === 'h' ? 360 : k === 'a' ? 1 : 100;
            return (
              <Input
                type="number"
                style={{ width: '6em' }}
                label={{ h: 'Hue', s: 'Saturation', v: 'Brightness', a: 'Alpha' }[k]}
                min={0}
                max={limit}
                step={k === 'a' ? 0.01 : 1}
                disabled={p.disabled}
                value={Number((v()[k] ?? 1).toFixed(2))}
                onInput={(e) => {
                  if (e.currentTarget.value)
                    set({ ...v(), [k]: clamp(e.currentTarget.valueAsNumber, 0, limit) });
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
export type ColorAreaProps = ValueProps<HSV> & { label?: string };
export type ColorWheelProps = ValueProps<number> & { label?: string };
function ColorPlane(p: ColorAreaProps & { wheel?: boolean }) {
  const [v, set] = state(p, initial);
  const angle = () => (v().h * Math.PI) / 180;
  function adjust(e: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (p.disabled) return;
    const box = e.currentTarget.getBoundingClientRect(),
      x = (e.clientX - box.left) / box.width,
      y = (e.clientY - box.top) / box.height;
    if (p.wheel) set({ ...v(), h: ((Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI + 360) % 360 });
    else set({ ...v(), s: clamp(x * 100, 0, 100), v: clamp((1 - y) * 100, 0, 100) });
  }
  return (
    <div class={s.stack}>
      <div
        role="slider"
        class={focusRing}
        aria-label={p.label ?? (p.wheel ? 'Hue' : 'Saturation and brightness')}
        aria-disabled={aria(p.disabled)}
        aria-valuemin={0}
        aria-valuemax={p.wheel ? 360 : 100}
        aria-valuenow={p.wheel ? v().h : v().s}
        aria-valuetext={
          p.wheel
            ? Math.round(v().h) + '°'
            : `Saturation ${Math.round(v().s)}%, brightness ${Math.round(v().v)}%`
        }
        tabindex={p.disabled ? -1 : 0}
        style={{
          position: 'relative',
          'touch-action': 'none',
          cursor: 'crosshair',
          width: 'min(100%,15em)',
          'aspect-ratio': p.wheel ? '1' : '1.5',
          'border-radius': p.wheel ? '50%' : '.5em',
          background: p.wheel
            ? 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'
            : `linear-gradient(transparent,${colors.black}),linear-gradient(to right,${colors.white},hsl(${v().h} 100% 50%))`,
        }}
        onPointerDown={(e) => {
          if (!p.disabled) {
            e.currentTarget.setPointerCapture(e.pointerId);
            adjust(e);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) adjust(e);
        }}
        onKeyDown={(e) => {
          if (p.disabled) return;
          const inc = e.shiftKey ? 10 : 1,
            dir = ['ArrowUp', 'ArrowRight'].includes(e.key) ? 1 : -1;
          if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
          e.preventDefault();
          const k = p.wheel ? 'h' : ['ArrowUp', 'ArrowDown'].includes(e.key) ? 'v' : 's',
            max = p.wheel ? 360 : 100;
          set({
            ...v(),
            [k]: e.key === 'Home' ? 0 : e.key === 'End' ? max : clamp(v()[k] + dir * inc, 0, max),
          });
        }}
      >
        <span
          style={{
            position: 'absolute',
            width: '1em',
            height: '1em',
            'border-radius': '50%',
            border: '2px solid ' + colors.white,
            'box-shadow': '0 0 0 1px ' + colors.black,
            transform: 'translate(-50%,-50%)',
            left: (p.wheel ? 50 + 43 * Math.sin(angle()) : v().s) + '%',
            top: (p.wheel ? 50 - 43 * Math.cos(angle()) : 100 - v().v) + '%',
          }}
        />
      </div>
    </div>
  );
}
export function ColorArea(p: ColorAreaProps) {
  return <ColorPlane {...p} />;
}
export function ColorWheel(p: ColorWheelProps) {
  const [v, set] = state(p, 0);
  return (
    <ColorPlane
      wheel
      disabled={p.disabled}
      label={p.label}
      value={{ ...initial, h: v() }}
      onValueChange={(c) => set(c.h)}
    />
  );
}
export type ColorPickerProps = ColorFieldProps & { swatches?: readonly string[]; alpha?: boolean };
export function ColorPicker(p: ColorPickerProps) {
  const [v, set] = state(p, initial);
  return (
    <div class={s.stack} style={{ 'max-width': '20em' }}>
      <ColorArea disabled={p.disabled} value={v()} onValueChange={set} />
      <ColorSlider
        disabled={p.disabled}
        channel="hue"
        value={v().h}
        color={colorHex(v())}
        onValueChange={(h) => set({ ...v(), h })}
      />
      {p.alpha && (
        <ColorSlider
          disabled={p.disabled}
          channel="alpha"
          value={v().a ?? 1}
          onValueChange={(a) => set({ ...v(), a })}
        />
      )}
      <ColorField {...p} value={v()} onValueChange={set} />
      <div class={s.row}>
        <For each={p.swatches}>
          {(color) => (
            <button
              type="button"
              class={s.item}
              disabled={p.disabled || !parseColor(color)}
              aria-pressed={aria(colorHex(v()) === color.toLowerCase())}
              onClick={() => set(parseColor(color)!)}
            >
              <ColorSwatch label={color} color={color} />
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
