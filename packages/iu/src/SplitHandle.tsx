import type { JSX } from '@solidjs/web';
import { aria, clamp, rtl } from './state.js';
import * as l from './layout.css.js';

export function SplitHandle(p: {
  label: string;
  value: number;
  min: number;
  max: number;
  horizontal: boolean;
  physical?: boolean;
  disabled?: boolean;
  defaultValue?: number;
  length: (handle: HTMLElement) => number;
  onChange: (percent: number) => void;
  class?: JSX.ClassValue;
  style?: JSX.CSSProperties;
}) {
  let origin = 0, start = 0;
  const change = (v: number) => p.onChange(clamp(v, p.min, p.max));
  const sign = (el: HTMLElement) => !p.horizontal && !p.physical && rtl(el) ? -1 : 1;
  return (
    <div
      role="separator"
      aria-label={p.label}
      aria-valuenow={p.value}
      aria-valuetext={Math.round(p.value) + '%'}
      aria-valuemin={p.min}
      aria-valuemax={p.max}
      aria-orientation={p.horizontal ? 'horizontal' : 'vertical'}
      tabindex={p.disabled ? -1 : 0}
      aria-disabled={aria(p.disabled)}
      class={[l.handle, p.class]}
      style={{ ...p.style, cursor: p.disabled ? 'default' : p.horizontal ? 'row-resize' : 'col-resize' }}
      onKeyDown={(e) => {
        if (p.disabled) return;
        const inc = (e.shiftKey ? 10 : 1) * sign(e.currentTarget);
        if (e.key === 'Home') change(p.min);
        else if (e.key === 'End') change(p.max);
        else if (e.key === (p.horizontal ? 'ArrowDown' : 'ArrowRight')) change(p.value + inc);
        else if (e.key === (p.horizontal ? 'ArrowUp' : 'ArrowLeft')) change(p.value - inc);
        else return;
        e.preventDefault();
      }}
      onDblClick={() => !p.disabled && change(p.defaultValue ?? 50)}
      onPointerDown={(e) => {
        if (p.disabled || e.button !== 0 || !e.isPrimary) return;
        start = p.value;
        origin = p.horizontal ? e.clientY : e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const handle = e.currentTarget;
        if (p.disabled || !handle.hasPointerCapture(e.pointerId)) return;
        const delta = ((p.horizontal ? e.clientY : e.clientX) - origin) * sign(handle);
        const length = p.length(handle);
        if (length > 0) change(Math.round((start + 100 * delta / length) * 10) / 10);
      }}
    />
  );
}
