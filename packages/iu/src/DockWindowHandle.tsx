import { clamp } from './state.js';
import { fitWindow, windowInsets, type DockArea } from './dockGeometry.js';
import type { DockBounds } from './dock.js';
import * as s from './dock.css.js';

type WindowOptions = {
  bounds?: DockBounds;
  minimum: { width: number; height: number };
  size: DockArea;
  disabled?: boolean;
  onChange: (bounds: DockBounds) => void;
};

type Direction = 'n' | 's' | 'w' | 'e' | 'nw' | 'ne' | 'sw' | 'se';

export function windowGesture(p: WindowOptions, mode: 'move' | Direction) {
  let initial: DockBounds,
    x = 0,
    y = 0;
  function adjust(before: DockBounds, dx: number, dy: number) {
    if (p.disabled || !p.bounds || !p.size.width || !p.size.height) return;
    const a = (100 * dx) / p.size.width,
      b = (100 * dy) / p.size.height;
    if (mode === 'move') {
      p.onChange(fitWindow({ ...before, x: before.x + a, y: before.y + b }, p.minimum, p.size));
      return;
    }
    // Clamp the moving edge, keeping its opposite fixed even at minimum size.
    const inset = windowInsets(p.size);
    const right = before.x + before.width;
    const bottom = before.y + before.height;
    const minWidth = Math.min(before.width, (100 * p.minimum.width) / p.size.width);
    const minHeight = Math.min(before.height, (100 * p.minimum.height) / p.size.height);
    const x = mode.includes('w') ? clamp(before.x + a, inset.x, right - minWidth) : before.x;
    const y = mode.includes('n') ? clamp(before.y + b, inset.y, bottom - minHeight) : before.y;
    p.onChange({
      x, y,
      width: mode.includes('e') ? clamp(before.width + a, minWidth, 100 - inset.x - x) : right - x,
      height: mode.includes('s') ? clamp(before.height + b, minHeight, 100 - inset.y - y) : bottom - y,
    });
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

// Insets are measured from the canvas, so even a flush window cannot add scrollbars.
function handleInsets(direction: Direction) {
  const corner = direction.length === 2;
  function inset(side: string, opposite: string) {
    const edge = 'var(--iu-window-' + side + ')';
    if (direction.includes(side))
      return `max(0px, ${edge} - var(--iu-resize-outset))`;
    if (!direction.includes(opposite)) return `calc(${edge} + var(--iu-radius))`;
    const distance = 'var(--iu-window-' + opposite + ')';
    // The rounded pane sits above these targets and masks the curved inner edge.
    const inside = corner ? 'var(--iu-radius)' : '0px';
    return `calc(100% - ${distance} - ${inside})`;
  }
  return [inset('n', 's'), inset('e', 'w'), inset('s', 'n'), inset('w', 'e')].join(' ');
}

export function DockWindowHandle(p: WindowOptions & { label: string; bounds: DockBounds; resizeLevel: number }) {
  function handle(direction: Direction) {
    const gesture = windowGesture(p, direction);
    const cursor = direction.length === 1 ? (direction === 'n' || direction === 's' ? 'ns' : 'ew')
      : direction === 'nw' || direction === 'se' ? 'nwse' : 'nesw';
    const props = {
      class: s.windowHandle,
      'data-resize': direction,
      style: { inset: handleInsets(direction), cursor: cursor + '-resize' },
      onPointerDown: gesture.onPointerDown,
      onPointerMove: gesture.onPointerMove,
    };
    // One keyboard stop controls both dimensions.
    return direction === 'se'
      ? <button {...props} type="button" disabled={p.disabled} aria-label={p.label} onKeyDown={gesture.onKeyDown} />
      : <div {...props} aria-hidden="true" />;
  }
  return (
    <div
      class={s.windowHandles}
      data-disabled={p.disabled || undefined}
      style={{
        '--iu-resize-outset': p.size.outset + 'px',
        '--iu-window-w': p.bounds.x + '%',
        '--iu-window-n': p.bounds.y + '%',
        '--iu-window-e': 100 - p.bounds.x - p.bounds.width + '%',
        '--iu-window-s': 100 - p.bounds.y - p.bounds.height + '%',
        'z-index': p.resizeLevel,
      }}
    >
      {handle('n')}{handle('s')}{handle('w')}{handle('e')}
      {handle('nw')}{handle('ne')}{handle('sw')}{handle('se')}
    </div>
  );
}
