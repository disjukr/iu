import { createSignal, onCleanup } from 'solid-js';
import { clamp, rtl } from './state.js';
import type { DockAction, DockBounds, DockEdge, DockPane } from './dock.js';
import * as s from './dock.css.js';

type Origin = { pane: string; tab?: string };
type Drop = { target: string; index?: number; edge?: DockEdge; float?: DockBounds };
type Drag = { source: Origin; x: number; y: number; drop?: Drop };

function destination(
  canvas: HTMLElement,
  panes: readonly DockPane[],
  source: Origin,
  x: number,
  y: number,
  stacked: boolean,
  detachable: boolean,
): Drop | undefined {
  const clip = canvas.parentElement!.getBoundingClientRect();
  if (x < clip.left || x > clip.right || y < clip.top || y > clip.bottom) return;
  const zones = Array.from(canvas.children)
    .filter((el): el is HTMLElement => el instanceof HTMLElement && el.classList.contains(s.pane))
    .sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex));
  for (const el of zones) {
    const r = el.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const target = el.dataset.pane!;
    const same = target === source.pane;
    const floating = el.hasAttribute('data-floating');
    const solo = same && (source.tab === undefined || panes.find((p) => p.id === target)?.tabs.length === 1);
    const strip = el.querySelector<HTMLElement>('[role=tablist]')!;
    const bar = strip.getBoundingClientRect();
    if (y <= bar.bottom) {
      if (solo) return;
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
    if (floating) {
      if (same) continue; // The source window can dock onto the surface behind it.
      return { target };
    }
    const dx = (x - r.left) / r.width,
      dy = (y - bar.bottom) / (r.bottom - bar.bottom);
    const nearX = stacked ? 1 : Math.min(dx, 1 - dx),
      nearY = Math.min(dy, 1 - dy);
    if (!solo && Math.min(nearX, nearY) < 0.25) {
      const edge = nearX < nearY ? (dx < 0.5 ? 'left' : 'right') : dy < 0.5 ? 'top' : 'bottom';
      return { target, edge };
    }
    if (!same) return { target };
    if (!detachable) return;
    const area = canvas.getBoundingClientRect();
    return {
      target,
      float: {
        x: clamp((100 * (x - area.left)) / area.width - 29, 0, 42),
        y: clamp((100 * (y - area.top - bar.height / 2)) / area.height, 0, 35),
        width: 58,
        height: 65,
      },
    };
  }
  // An empty workspace has no strip to hit. Its whole canvas accepts a
  // floating tab or window, including the edges where a split would go.
  const root = panes[0];
  if (root.active === null) return { target: root.id };
}

export function dockDrag(
  canvas: () => HTMLElement,
  panes: () => readonly DockPane[],
  stacked: () => boolean,
  detachable: () => boolean,
  dispatch: (action: DockAction) => void,
) {
  const [drag, set] = createSignal<Drag>();
  let release: (() => void) | undefined;
  onCleanup(() => release?.());
  function start(e: PointerEvent, source: Origin) {
    if (e.button !== 0 || !e.isPrimary || release) return;
    const owner = canvas().ownerDocument;
    const origin = (e.target as Element).closest('button');
    let moving = false,
      cancelled = false;
    let frame: number | undefined;
    function stopScrolling() {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = undefined;
    }
    function cleanup() {
      stopScrolling();
      owner.removeEventListener('pointermove', track, true);
      owner.removeEventListener('pointerup', finish, true);
      owner.removeEventListener('pointercancel', cancel, true);
      owner.removeEventListener('keydown', escape, true);
      owner.defaultView?.removeEventListener('blur', cancel);
      if (origin?.hasPointerCapture(e.pointerId)) origin.releasePointerCapture(e.pointerId);
      release = undefined;
    }
    function cancel(event?: Event) {
      if (event && 'pointerId' in event && event.pointerId !== e.pointerId) return;
      cleanup();
      set(undefined);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !moving) return;
      event.preventDefault();
      event.stopPropagation();
      // Retain capture until release. Otherwise pointerup can still click
      // the old tab, or open its menu, despite the cancelled drag.
      cancelled = true;
      stopScrolling();
      set(undefined);
    }
    function update(x: number, y: number) {
      const area = canvas();
      const viewport = area.parentElement!;
      const clip = viewport.getBoundingClientRect();
      const r = area.getBoundingClientRect();
      set({
        source,
        x: x - r.left,
        y: y - r.top,
        drop: destination(area, panes(), source, x, y, stacked(), detachable()),
      });
      if (x < clip.left || x > clip.right || y < clip.top || y > clip.bottom) return;
      // Reach a pane beyond the fold without ending the gesture.
      const speed = (a: number, b: number) =>
        a < 28 ? -Math.ceil((28 - a) / 2) : b < 28 ? Math.ceil((28 - b) / 2) : 0;
      const dx = speed(x - clip.left, clip.right - x),
        dy = speed(y - clip.top, clip.bottom - y);
      if (!dx && !dy) return;
      const left = viewport.scrollLeft,
        top = viewport.scrollTop;
      frame = requestAnimationFrame(() => {
        viewport.scrollBy(dx, dy);
        if (left !== viewport.scrollLeft || top !== viewport.scrollTop) update(x, y);
      });
    }
    function track(event: PointerEvent) {
      if (cancelled || event.pointerId !== e.pointerId) return;
      const { clientX: x, clientY: y } = event;
      if (!moving && Math.hypot(x - e.clientX, y - e.clientY) < 5) return;
      if (!moving && origin?.isConnected) origin.setPointerCapture(e.pointerId);
      moving = true;
      event.preventDefault();
      stopScrolling();
      update(x, y);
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
      if (cancelled) return;
      const drop = destination(
        canvas(),
        panes(),
        source,
        event.clientX,
        event.clientY,
        stacked(),
        detachable(),
      );
      if (!drop) return;
      if (drop.float)
        dispatch(
          source.tab === undefined
            ? { type: 'floatPane', pane: source.pane, bounds: drop.float }
            : { type: 'float', tab: source.tab, bounds: drop.float },
        );
      else
        dispatch(
          source.tab === undefined
            ? { type: 'movePane', pane: source.pane, ...drop }
            : { type: 'move', tab: source.tab, ...drop },
        );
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
