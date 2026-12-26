import { createSignal, onCleanup } from 'solid-js';
import { rtl } from './state.js';
import type { DockAction, DockEdge, DockPane } from './dock.js';
import * as s from './dock.css.js';

type Origin = { pane: string; tab?: string };
type Drop = { target: string; index?: number; edge?: DockEdge };
type Drag = { source: Origin; x: number; y: number; drop?: Drop };

function destination(canvas: HTMLElement, panes: readonly DockPane[], source: Origin,
  x: number, y: number, stacked: boolean): Drop | undefined {
  const clip = canvas.parentElement!.getBoundingClientRect();
  if (x < clip.left || x > clip.right || y < clip.top || y > clip.bottom) return;
  for (const el of Array.from(canvas.children)) {
    if (!(el instanceof HTMLElement) || !el.classList.contains(s.pane)) continue;
    const r = el.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const target = el.dataset.pane!;
    const same = target === source.pane;
    if (same && (source.tab === undefined || panes.find((p) => p.id === target)?.tabs.length === 1)) return;
    const strip = el.querySelector<HTMLElement>('[role=tablist]')!;
    const bar = strip.getBoundingClientRect();
    if (y <= bar.bottom) {
      const reverse = rtl(strip);
      if (x < bar.left + 20) strip.scrollLeft -= 16;
      if (x > bar.right - 20) strip.scrollLeft += 16;
      const tabs = Array.from(strip.children);
      const i = tabs.findIndex((el) => {
        const box = el.getBoundingClientRect();
        return reverse ? x > box.left + box.width / 2 : x < box.left + box.width / 2;
      });
      return { target, index: i < 0 ? tabs.length : i };
    }
    const dx = (x - r.left) / r.width, dy = (y - bar.bottom) / (r.bottom - bar.bottom);
    const nearX = stacked ? 1 : Math.min(dx, 1 - dx), nearY = Math.min(dy, 1 - dy);
    if (Math.min(nearX, nearY) < .25) {
      const edge = nearX < nearY ? (dx < .5 ? 'left' : 'right') : (dy < .5 ? 'top' : 'bottom');
      return { target, edge };
    }
    return same ? undefined : { target };
  }
}

export function dockDrag(canvas: () => HTMLElement, panes: () => readonly DockPane[],
  stacked: () => boolean, dispatch: (action: DockAction) => void) {
  const [drag, set] = createSignal<Drag>();
  let release: (() => void) | undefined;
  onCleanup(() => release?.());
  function start(e: PointerEvent, source: Origin) {
    if (e.button !== 0 || !e.isPrimary || release) return;
    const owner = canvas().ownerDocument;
    const origin = (e.target as Element).closest('button');
    let moving = false;
    function cleanup() {
      owner.removeEventListener('pointermove', track, true);
      owner.removeEventListener('pointerup', finish, true);
      owner.removeEventListener('pointercancel', cancel, true);
      owner.removeEventListener('keydown', escape, true);
      owner.defaultView?.removeEventListener('blur', cancel);
      if (origin?.hasPointerCapture(e.pointerId)) origin.releasePointerCapture(e.pointerId);
      release = undefined;
    }
    function cancel() {
      cleanup();
      set(undefined);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        cancel();
      }
    }
    function track(event: PointerEvent) {
      if (event.pointerId !== e.pointerId) return;
      const { clientX: x, clientY: y } = event;
      if (!moving && Math.hypot(x - e.clientX, y - e.clientY) < 5) return;
      if (!moving && origin?.isConnected) origin.setPointerCapture(e.pointerId);
      moving = true;
      event.preventDefault();
      const r = canvas().getBoundingClientRect();
      set({ source, x: x - r.left, y: y - r.top,
        drop: destination(canvas(), panes(), source, x, y, stacked()) });
    }
    function finish(event: PointerEvent) {
      if (event.pointerId !== e.pointerId) return;
      cancel();
      if (!moving) return;
      // Don't let the synthetic click also open the pane menu or select the old tab.
      const suppress = (click: MouseEvent) => {
        if (click.detail === 0) return;
        click.preventDefault();
        click.stopImmediatePropagation();
      };
      owner.addEventListener('click', suppress, { once: true, capture: true });
      setTimeout(() => owner.removeEventListener('click', suppress, true), 0);
      const drop = destination(canvas(), panes(), source, event.clientX, event.clientY, stacked());
      if (drop) dispatch(source.tab === undefined
        ? { type: 'movePane', pane: source.pane, ...drop }
        : { type: 'move', tab: source.tab, ...drop });
    }
    release = cleanup;
    owner.addEventListener('pointermove', track, true);
    owner.addEventListener('pointerup', finish, true);
    owner.addEventListener('pointercancel', cancel, true);
    owner.addEventListener('keydown', escape, true);
    owner.defaultView?.addEventListener('blur', cancel);
  }
  return { drag, start };
}
