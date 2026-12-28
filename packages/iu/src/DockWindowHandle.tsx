import resize from '@iconify-icons/material-symbols/south-east';
import { Icon } from './Icon.js';
import { clamp } from './state.js';
import { fitWindow } from './dockGeometry.js';
import type { DockBounds } from './dock.js';
import * as s from './dock.css.js';

type WindowOptions = {
  bounds?: DockBounds;
  minimum: { width: number; height: number };
  size: { width: number; height: number };
  disabled?: boolean;
  onChange: (bounds: DockBounds) => void;
};

export function windowGesture(p: WindowOptions, mode: 'move' | 'resize') {
  let initial: DockBounds,
    x = 0,
    y = 0;
  function adjust(before: DockBounds, dx: number, dy: number) {
    if (p.disabled || !p.bounds || !p.size.width || !p.size.height) return;
    const a = (100 * dx) / p.size.width,
      b = (100 * dy) / p.size.height;
    const bounds = mode === 'resize'
      ? {
          ...before,
          width: clamp(before.width + a, 0, 100 - before.x),
          height: clamp(before.height + b, 0, 100 - before.y),
        }
      : { ...before, x: before.x + a, y: before.y + b };
    p.onChange(fitWindow(bounds, p.minimum, p.size));
  }
  return {
    onPointerDown(e: PointerEvent & { currentTarget: HTMLElement }) {
      if (!p.bounds || p.disabled || e.button !== 0 || !e.isPrimary) return;
      initial = p.bounds;
      x = e.clientX;
      y = e.clientY;
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent & { currentTarget: HTMLElement }) {
      if (e.isPrimary && e.currentTarget.hasPointerCapture(e.pointerId))
        adjust(initial, e.clientX - x, e.clientY - y);
    },
    onKeyDown(e: KeyboardEvent) {
      if (!p.bounds || p.disabled || e.target !== e.currentTarget || !e.key.startsWith('Arrow')) return;
      e.preventDefault();
      const step = e.shiftKey ? 32 : 8;
      adjust(
        p.bounds,
        e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0,
        e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0,
      );
    },
  };
}

export function DockWindowHandle(p: WindowOptions & { label: string; bounds: DockBounds; resizeLevel: number }) {
  const gesture = windowGesture(p, 'resize');
  return (
    <button
      type="button"
      disabled={p.disabled}
      title={p.label}
      aria-label={p.label}
      class={s.windowHandle}
      data-resize=""
      style={{
        right: 100 - p.bounds.x - p.bounds.width + '%',
        bottom: 100 - p.bounds.y - p.bounds.height + '%',
        'z-index': p.resizeLevel,
      }}
      onPointerDown={gesture.onPointerDown}
      onPointerMove={gesture.onPointerMove}
      onKeyDown={gesture.onKeyDown}
    >
      <Icon icon={resize} size=".875em" />
    </button>
  );
}
