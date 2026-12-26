import { createEffect, createSignal, onSettled } from 'solid-js';
import undo from '@iconify-icons/material-symbols/undo';
import { Icon } from './Icon.js';
import { label } from './input.css.js';
import * as a from './attachment.css.js';
import { Button } from './Button.js';
import { clamp, state, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
export type SignaturePoint = { x: number; y: number };
export type Signature = readonly (readonly SignaturePoint[])[];
export type SignaturePadProps = ValueProps<Signature> & {
  label: string;
  name?: string;
  onSave?: (dataUrl: string) => void;
};
export function SignaturePad(p: SignaturePadProps) {
  const [v, set] = state(p, []);
  const [target, attach] = createSignal<HTMLCanvasElement>();
  let canvas: HTMLCanvasElement;
  let pointer: number | undefined;
  let stroke: SignaturePoint[] = [];
  function draw(paths: Signature) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(canvas.width / 800, 0, 0, canvas.height / 300, 0, 0);
    ctx.clearRect(0, 0, 800, 300);
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const path of paths) {
      if (!path.length) continue;
      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      for (const pt of path) ctx.lineTo(pt.x, pt.y);
      // A tap should leave one round dot.
      ctx.lineTo(path.at(-1)!.x + 0.01, path.at(-1)!.y);
      ctx.stroke();
    }
  }
  const repaint = () => draw(stroke.length ? [...v(), stroke] : v());
  createEffect(v, repaint);
  createEffect(
    () => p.disabled,
    (disabled) => {
      if (disabled) {
        pointer = undefined;
        stroke = [];
        repaint();
      }
    },
  );
  // Public path coordinates stay on an 800 × 300 plane regardless of density.
  createEffect(target, (node) => {
    if (!node) return;
    const resize = new ResizeObserver(() => {
      const width = Math.min(3200, Math.max(800, Math.round(node.clientWidth * devicePixelRatio)));
      if (width === node.width) return;
      node.width = width;
      node.height = Math.round((width * 3) / 8);
      repaint();
    });
    resize.observe(node);
    const theme = new MutationObserver(repaint);
    for (let parent = node.parentElement; parent; parent = parent.parentElement) {
      theme.observe(parent, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    }
    return () => {
      resize.disconnect();
      theme.disconnect();
    };
  });
  function add(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    const points = e.getCoalescedEvents?.();
    for (const pt of points?.length ? points : [e]) {
      stroke.push({
        x: clamp(((pt.clientX - r.left) * 800) / r.width, 0, 800),
        y: clamp(((pt.clientY - r.top) * 300) / r.height, 0, 300),
      });
    }
    repaint();
  }
  function cancel(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    pointer = undefined;
    stroke = [];
    repaint();
  }
  return (
    <div class={s.stack}>
      <span class={label}>{p.label}</span>
      <div class={a.pad} aria-disabled={p.disabled ? 'true' : undefined}>
        <canvas
          ref={(el) => {
            canvas = el;
            attach(el);
          }}
          aria-label={p.label}
          role="img"
          width={800}
          height={300}
          onPointerDown={(e) => {
            if (p.disabled || pointer != null || e.button !== 0) return;
            pointer = e.pointerId;
            canvas.setPointerCapture(pointer);
            stroke = [];
            add(e);
          }}
          onPointerMove={(e) => {
            if (pointer === e.pointerId) add(e);
          }}
          onPointerUp={(e) => {
            if (pointer !== e.pointerId) return;
            add(e);
            pointer = undefined;
            const next = [...v(), stroke];
            stroke = [];
            set(next);
            if (p.value !== undefined) onSettled(repaint);
          }}
          onPointerCancel={cancel}
          onLostPointerCapture={cancel}
        >
          {p.label}
        </canvas>
      </div>
      <div class={a.padActions}>
        <Button variant="ghost" disabled={p.disabled || !v().length} onClick={() => set(v().slice(0, -1))}>
          <Icon icon={undo} size="1.125em" /> Undo
        </Button>
        <Button variant="ghost" disabled={p.disabled || !v().length} onClick={() => set([])}>
          Clear
        </Button>
        {p.onSave && (
          <Button
            variant="primary"
            disabled={p.disabled || !v().length}
            onClick={() => p.onSave?.(canvas.toDataURL())}
          >
            Save
          </Button>
        )}
      </div>
      {p.name && <input type="hidden" name={p.name} value={JSON.stringify(v())} disabled={p.disabled} />}
    </div>
  );
}
