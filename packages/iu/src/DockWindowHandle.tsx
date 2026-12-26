import move from '@iconify-icons/material-symbols/open-with';
import resize from '@iconify-icons/material-symbols/south-east';
import { Icon } from './Icon.js';
import { clamp } from './state.js';
import { fitWindow } from './dockGeometry.js';
import type { DockBounds } from './dock.js';
import * as s from './dock.css.js';

export function DockWindowHandle(p: {
  label: string;
  bounds: DockBounds;
  minimum: { width: number; height: number };
  size: { width: number; height: number };
  disabled?: boolean;
  resizeLevel?: number;
  onChange: (bounds: DockBounds) => void;
}) {
  let initial: DockBounds,
    x = 0,
    y = 0;
  function adjust(before: DockBounds, dx: number, dy: number) {
    if (p.disabled || !p.size.width || !p.size.height) return;
    const a = (100 * dx) / p.size.width,
      b = (100 * dy) / p.size.height;
    const bounds = p.resizeLevel
      ? {
          ...before,
          width: clamp(before.width + a, 0, 100 - before.x),
          height: clamp(before.height + b, 0, 100 - before.y),
        }
      : { ...before, x: before.x + a, y: before.y + b };
    p.onChange(fitWindow(bounds, p.minimum, p.size));
  }
  return (
    <button
      type="button"
      disabled={p.disabled}
      title={p.label}
      aria-label={p.label}
      class={s.windowHandle}
      data-resize={p.resizeLevel ? '' : undefined}
      style={
        p.resizeLevel
          ? {
              right: 100 - p.bounds.x - p.bounds.width + '%',
              bottom: 100 - p.bounds.y - p.bounds.height + '%',
              'z-index': p.resizeLevel,
            }
          : undefined
      }
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary) return;
        initial = p.bounds;
        x = e.clientX;
        y = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) adjust(initial, e.clientX - x, e.clientY - y);
      }}
      onKeyDown={(e) => {
        if (!e.key.startsWith('Arrow')) return;
        e.preventDefault();
        const step = e.shiftKey ? 32 : 8;
        adjust(
          p.bounds,
          e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0,
          e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0,
        );
      }}
    >
      <Icon icon={p.resizeLevel ? resize : move} size={p.resizeLevel ? '.875em' : '1em'} />
    </button>
  );
}
