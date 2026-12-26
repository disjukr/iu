import { For, createSignal, createEffect, createUniqueId } from 'solid-js';
import { Input } from './Input.js';
import { colors } from './tokens.js';
import * as f from './colorControls.css.js';
import * as slider from './slider.css.js';
import * as input from './input.css.js';
import { aria, clamp, reconcileInput, state, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
export type HSV = { h: number; s: number; v: number; a?: number };
const initial: HSV = { h: 210, s: 80, v: 90, a: 1 };
export function colorHex(c: HSV) {
  const h = (((c.h % 360) + 360) % 360) / 60,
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
  if (/^#[\da-f]{3,4}$/i.test(text)) text = '#' + Array.from(text.slice(1), (char) => char + char).join('');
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
      class={f.swatch}
      style={{ width: p.size ?? '1.75em', height: p.size ?? '1.75em' }}
    >
      <span style={{ 'background-color': p.color }} />
    </span>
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
  const value = () => clamp(v(), 0, max());
  const color = () => parseColor(p.color ?? '') ?? initial;
  const swatch = () => {
    const c = color(),
      n = value();
    if (p.channel === 'hue') return `hsl(${n} 100% 50%)`;
    if (p.channel === 'alpha') return colorHex({ ...c, a: n });
    return colorHex({ ...c, a: 1, [p.channel === 'saturation' ? 's' : 'v']: n });
  };
  const gradient = () => {
    const c = { ...color(), a: 1 };
    const stops = {
      hue: 'red,yellow,lime,cyan,blue,magenta,red',
      saturation: colorHex({ ...c, s: 0 }) + ',' + colorHex({ ...c, s: 100 }),
      brightness: colors.black + ',' + colorHex({ ...c, v: 100 }),
      alpha: 'transparent,' + (p.color && !parseColor(p.color) ? p.color : colorHex(c)),
    };
    return `linear-gradient(to var(--iu-channel-end), ${stops[p.channel]})`;
  };
  const labels = { hue: 'Hue', alpha: 'Opacity', brightness: 'Brightness', saturation: 'Saturation' };
  const pretty = () =>
    p.channel === 'hue' ? Math.round(value()) + '°' : Math.round((value() / max()) * 100) + '%';
  return (
    <label class={f.channel}>
      <span class={slider.label}>
        {p.label ?? labels[p.channel]}{' '}
        <span class={f.number} aria-hidden="true">
          {pretty()}
        </span>
      </span>
      <span class={f.channelRail}>
        <span class={f.track} aria-hidden="true">
          <span style={{ background: gradient() }} />
        </span>
        <input
          type="range"
          class={slider.input}
          min={0}
          max={max()}
          step={p.channel === 'alpha' ? 0.01 : 1}
          value={value()}
          disabled={p.disabled}
          aria-valuetext={pretty()}
          onInput={(e) => {
            set(e.currentTarget.valueAsNumber);
            if (p.value !== undefined) reconcileInput(e.currentTarget, value);
          }}
        />
        <span
          aria-hidden="true"
          class={f.knob}
          style={{ 'inset-inline-start': (value() / max()) * 100 + '%', background: swatch() }}
        />
      </span>
    </label>
  );
}
export type ColorFieldProps = ValueProps<HSV> & { label?: string; channels?: boolean; name?: string };
export function ColorField(p: ColorFieldProps) {
  const [v, set] = state(p, initial),
    [draft, write] = createSignal<string>();
  const id = 'iu-color-' + createUniqueId();
  const [checked, check] = createSignal(false);
  const invalid = () => checked() && draft() != null && !parseColor(draft()!);
  const reset = () => {
    check(false);
    write(undefined);
  };
  createEffect(
    () => colorHex(v()),
    (hex) => {
      const pending = parseColor(draft() ?? '');
      if (!pending || colorHex(pending) !== hex) reset();
    },
    { defer: true },
  );
  function commit() {
    const t = draft();
    if (t == null) return;
    const parsed = parseColor(t);
    if (!parsed) {
      check(true);
      return;
    }
    set(parsed);
    reset();
  }
  return (
    <div class={s.stack}>
      <div class={input.inputLabel}>
        <label for={id} class={input.label}>
          {p.label ?? 'Hex color'}
        </label>
        <div class={input.compound}>
          <ColorSwatch color={colorHex(v())} label={colorHex(v())} size="1.375em" />
          <input
            id={id}
            class={[input.inner, f.hex]}
            name={p.name}
            disabled={p.disabled}
            spellcheck={false}
            autocomplete="off"
            autocapitalize="off"
            aria-invalid={aria(invalid())}
            aria-describedby={invalid() ? id + '-hint' : undefined}
            pattern="#(?:[a-fA-F0-9]{3,4}|[a-fA-F0-9]{6}|[a-fA-F0-9]{8})"
            value={draft() ?? colorHex(v())}
            onInput={(e) => {
              const t = e.currentTarget.value;
              write(t);
              check(false);
              const parsed = parseColor(t);
              // Keep a three/four-digit prefix editable until explicit confirmation.
              if (parsed && t.length >= 7) set(parsed);
            }}
            onBlur={commit}
            onInvalid={() => check(true)}
            onKeyDown={(e) => {
              if (e.isComposing) return;
              if (e.key === 'Escape' && draft() != null) {
                e.preventDefault();
                e.stopPropagation();
                reset();
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                commit();
              }
            }}
          />
        </div>
        {invalid() && (
          <span id={id + '-hint'} role="alert" class={s.error}>
            Use a hex color like #1971c2. Escape restores the previous color.
          </span>
        )}
      </div>
      {p.channels && (
        <div class={f.channels}>
          {(['h', 's', 'v', 'a'] as const).map((k) => {
            const limit = k === 'h' ? 360 : k === 'a' ? 1 : 100;
            return (
              <Input
                type="number"
                label={{ h: 'Hue', s: 'Saturation', v: 'Brightness', a: 'Alpha' }[k]}
                min={0}
                max={limit}
                step={0.01}
                disabled={p.disabled}
                value={Number((v()[k] ?? 1).toFixed(2))}
                onBlur={(e) => {
                  e.currentTarget.value = String(Number((v()[k] ?? 1).toFixed(2)));
                }}
                onInput={(e) => {
                  if (e.currentTarget.value && e.currentTarget.validity.valid)
                    set({ ...v(), [k]: e.currentTarget.valueAsNumber });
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
    if (p.wheel && Math.hypot(x - 0.5, y - 0.5) < 0.15) return;
    if (p.wheel) set({ ...v(), h: ((Math.atan2(x - 0.5, 0.5 - y) * 180) / Math.PI + 360) % 360 });
    else set({ ...v(), s: clamp(x * 100, 0, 100), v: clamp((1 - y) * 100, 0, 100) });
  }
  return (
    <div class={s.stack}>
      <div
        role="slider"
        class={f.plane}
        data-wheel={p.wheel ? '' : undefined}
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
          background: p.wheel
            ? undefined
            : `linear-gradient(transparent,${colors.black}),linear-gradient(to right,${colors.white},hsl(${v().h} 100% 50%))`,
        }}
        onPointerDown={(e) => {
          if (!p.disabled) {
            e.currentTarget.focus({ preventScroll: true });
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
            [k]:
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? max
                  : p.wheel
                    ? (v().h + dir * inc + 360) % 360
                    : clamp(v()[k] + dir * inc, 0, max),
          });
        }}
      >
        {p.wheel && (
          <span class={f.hue} aria-hidden="true">
            <ColorSwatch label={colorHex(v())} color={colorHex({ ...v(), s: 100, v: 100 })} size="1.5em" />
            {Math.round(v().h)}°
          </span>
        )}
        <span
          class={f.handle}
          aria-hidden="true"
          style={{
            background: colorHex({ ...v(), a: 1 }),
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
      value={{ ...initial, s: 100, v: 100, h: v() }}
      onValueChange={(c) => set(c.h)}
    />
  );
}
export type ColorPickerProps = ColorFieldProps & { swatches?: readonly string[]; alpha?: boolean };
export function ColorPicker(p: ColorPickerProps) {
  const [v, set] = state(p, initial);
  return (
    <div class={f.picker}>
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
          color={colorHex(v())}
          value={v().a ?? 1}
          onValueChange={(a) => set({ ...v(), a })}
        />
      )}
      <ColorField {...p} value={v()} onValueChange={set} />
      {!!p.swatches?.length && (
        <div class={f.samples}>
          <For each={p.swatches}>
            {(color) => (
              <button
                type="button"
                class={f.sample}
                aria-label={color}
                disabled={p.disabled || !parseColor(color)}
                aria-pressed={aria(parseColor(color) && colorHex(v()) === colorHex(parseColor(color)!))}
                onClick={() => set(parseColor(color)!)}
              >
                <ColorSwatch label={color} color={color} />
              </button>
            )}
          </For>
        </div>
      )}
    </div>
  );
}
