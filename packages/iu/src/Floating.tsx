import { createEffect, createSignal } from 'solid-js';
import { dynamic, type JSX } from '@solidjs/web';
import { autoUpdate, computePosition, flip, offset, shift, type Placement } from '@floating-ui/dom';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { createPresence } from './presence.js';

export const focusable =
  'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]';
type FloatingProps = {
  /** Use phrasing markup for references inside a paragraph. */
  inline?: boolean;
  multiple?: boolean;
  class?: JSX.ClassValue;
  /** A moving reference inside the anchor, such as a text caret. */
  referenceRect?: () => DOMRect;
  matchWidth?: boolean;
  anchor?: HTMLElement;
  /** A context target has its own primary action, unlike a toggle button. */
  dismissOnAnchorPress?: boolean;
  open: boolean;
  close: () => void;
  children: JSX.Element;
  id: string;
  role: JSX.HTMLAttributes<HTMLDivElement>['role'];
  label: string;
  placement?: Placement;
  tabIndex?: 0 | -1;
  focus?: boolean | 'last' | (() => HTMLElement | undefined);
  point?: { x: number; y: number };
  onEnter?: () => void;
  onLeave?: () => void;
};
const layers: HTMLElement[] = [];
export function Floating(p: FloatingProps) {
  const [panel, ref] = createSignal<HTMLElement>();
  const Surface = dynamic(() => (p.inline ? 'span' : 'div'));
  const present = createPresence(() => p.open);
  createEffect(
    () => ({
      node: panel(), anchor: p.anchor, show: p.open, placement: p.placement, point: p.point, focus: p.focus,
    }),
    ({ node, anchor, show, placement, point, focus }) => {
      if (!node || !anchor || !show) return;
      const doc = node.ownerDocument;
      let live = true;
      let revision = 0;
      const target = point
        ? { contextElement: anchor, getBoundingClientRect: () => new DOMRect(point.x, point.y, 0, 0) }
        : p.referenceRect
          ? { contextElement: anchor, getBoundingClientRect: p.referenceRect }
          : anchor;
      node.dataset.side = (placement ?? 'bottom-start').split('-')[0];
      node.showPopover();
      layers.push(node);
      const position = async () => {
        const turn = ++revision;
        if (p.matchWidth) node.style.inlineSize = target.getBoundingClientRect().width + 'px';
        const {
          x,
          y,
          placement: side,
        } = await computePosition(target, node, {
          placement: placement ?? 'bottom-start',
          strategy: 'fixed',
          middleware: [offset(6), flip({ padding: 6 }), shift({ padding: 6, crossAxis: true })],
        });
        if (live && turn === revision) {
          node.dataset.side = side.split('-')[0];
          const box = target.getBoundingClientRect();
          const cx = Math.round(box.x + box.width / 2 - x);
          const cy = Math.round(box.y + box.height / 2 - y);
          node.style.transformOrigin = `clamp(0px, ${cx}px, 100%) clamp(0px, ${cy}px, 100%)`;
          node.style.left = x + 'px';
          node.style.top = y + 'px';
        }
      };
      const stop = autoUpdate(target, node, position);
      const events = p.referenceRect ? ['input', 'scroll', 'click', 'keyup'] : [];
      for (const event of events) anchor.addEventListener(event, position);
      function outside(e: Event) {
        if (layers.at(-1) !== node) return;
        const path = e.composedPath();
        // Restoring focus to the target must not request a second dismissal.
        const dismiss = p.dismissOnAnchorPress && e.type === 'pointerdown';
        if (!path.includes(node!) && (dismiss || !path.includes(anchor!))) p.close();
      }
      function key(e: KeyboardEvent) {
        if (e.key === 'Escape' && !e.isComposing && e.keyCode !== 229 && layers.at(-1) === node) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const previous = doc.activeElement;
          p.close();
          // A tour can return focus to a separate trigger, outside its anchor.
          if (doc.activeElement === previous) anchor!.focus({ preventScroll: true });
        }
      }
      doc.addEventListener('pointerdown', outside, true);
      doc.addEventListener('focusin', outside, true);
      doc.addEventListener('keydown', key, true);
      if (focus) {
        const initial =
          typeof focus === 'function'
            ? focus()
            : focus === 'last'
              ? Array.from(node.querySelectorAll<HTMLElement>(focusable)).at(-1)
              : node.querySelector<HTMLElement>(focusable);
        (initial ?? node).focus({ preventScroll: true });
        if (focus === 'last') initial?.scrollIntoView({ block: 'nearest' });
      }
      return () => {
        live = false;
        stop();
        for (const event of events) anchor.removeEventListener(event, position);
        layers.splice(layers.indexOf(node), 1);
        doc.removeEventListener('pointerdown', outside, true);
        doc.removeEventListener('focusin', outside, true);
        doc.removeEventListener('keydown', key, true);
        if (node.matches(':popover-open')) node.hidePopover();
      };
    },
  );
  return (
    <Surface
      id={p.id}
      ref={(el: HTMLElement) => {
        ref(el);
        present.ref(el);
      }}
      role={p.role}
      aria-multiselectable={p.multiple ? 'true' : undefined}
      aria-label={p.label}
      popover="manual"
      tabindex={p.tabIndex ?? -1}
      class={[s.surfacePanel, motion.popover, p.class]}
      inert={!p.open}
      onPointerEnter={() => p.onEnter?.()}
      onPointerLeave={() => p.onLeave?.()}
    >
      {present.mounted() && p.children}
    </Surface>
  );
}
