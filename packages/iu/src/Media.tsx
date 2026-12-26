import { createEffect, createSignal, onSettled, Show } from 'solid-js';
import undo from '@iconify-icons/material-symbols/undo';
import { Icon } from './Icon.js';
import { label } from './input.css.js';
import * as a from './attachment.css.js';
import { Button } from './Button.js';
import { Image, type ImageProps } from './Content.js';
import { Dialog, type DialogProps } from './Overlays.js';
import { focusRing } from './root.css.js';
import * as motion from './motion.css.js';
import { clamp, state, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
type ImageSource = Pick<ImageProps, 'src' | 'alt' | 'width' | 'height'>;
export type ImageViewerProps = Omit<DialogProps, 'children'> &
  ValueProps<number> & { images: readonly ImageSource[] };
export function ImageViewer(p: ImageViewerProps) {
  const [index, set] = state(p, 0),
    [zoom, scale] = createSignal(1),
    [pos, pan] = createSignal([0, 0]);
  let start: number[];
  function reset() {
    scale(1);
    pan([0, 0]);
  }
  function go(i: number) {
    reset();
    set(clamp(i, 0, p.images.length - 1));
  }
  function change(n: number) {
    if (n <= 1) reset();
    else scale(Math.min(n, 5));
  }
  return (
    <Dialog {...p}>
      <div class={s.stack}>
        <div
          role="group"
          aria-label="Image viewport"
          tabindex={0}
          class={focusRing}
          style={{ overflow: 'hidden', 'touch-action': 'none', cursor: 'grab' }}
          onPointerDown={(e) => {
            start = [e.clientX - pos()[0], e.clientY - pos()[1]];
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (zoom() > 1 && e.currentTarget.hasPointerCapture(e.pointerId))
              pan([e.clientX - start[0], e.clientY - start[1]]);
          }}
          onKeyDown={(e) => {
            if (e.key === '+' || e.key === '=') change(zoom() + 0.5);
            else if (e.key === '-') change(zoom() - 0.5);
            else if (e.key.startsWith('Arrow')) {
              const x = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
                y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
              if (zoom() === 1 && x) go(index() + x);
              else pan([pos()[0] + x * 20, pos()[1] + y * 20]);
            } else return;
            e.preventDefault();
          }}
        >
          <Show when={p.images[index()]} keyed>
            {(image) => (
              <Image
                {...image}
                class={motion.zoomable}
                draggable="false"
                style={{
                  display: 'block',
                  width: '100%',
                  height: 'auto',
                  'max-height': '55dvh',
                  'object-fit': 'contain',
                  translate: `${pos()[0]}px ${pos()[1]}px`,
                  scale: String(zoom()),
                }}
              />
            )}
          </Show>
        </div>
        <div class={s.row}>
          <Button disabled={!index()} onClick={() => go(index() - 1)}>
            Previous
          </Button>
          <span role="status">
            {p.images.length ? index() + 1 : 0} / {p.images.length}
          </span>
          <Button disabled={index() >= p.images.length - 1} onClick={() => go(index() + 1)}>
            Next
          </Button>
          <Button disabled={zoom() === 1} onClick={() => change(zoom() - 0.5)}>
            Zoom out
          </Button>
          <Button onClick={reset}>{zoom() * 100}%</Button>
          <Button disabled={zoom() === 5} onClick={() => change(zoom() + 0.5)}>
            Zoom in
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
export type Crop = { x: number; y: number; width: number; height: number };
export type ImageCropperProps = ValueProps<Crop> &
  ImageSource & {
    onCrop?: (pixels: Crop) => void;
  };
/** Crop coordinates are percentages of the source image. */
export function ImageCropper(p: ImageCropperProps) {
  const [v, set] = state(p, { x: 10, y: 10, width: 80, height: 80 });
  const [size, measure] = createSignal([0, 0]);
  let image: HTMLImageElement;
  function updateSize() {
    measure(image.complete ? [image.naturalWidth, image.naturalHeight] : [0, 0]);
  }
  // Hydration can follow load. A replacement source must also clear the old bounds.
  createEffect(() => p.src, updateSize);
  let start: Crop,
    x = 0,
    y = 0;
  function adjust(rect: Crop) {
    const width = clamp(rect.width, 1, 100),
      height = clamp(rect.height, 1, 100);
    set({ x: clamp(rect.x, 0, 100 - width), y: clamp(rect.y, 0, 100 - height), width, height });
  }
  return (
    <div class={s.stack}>
      <div
        style={{ position: 'relative', overflow: 'hidden', 'touch-action': 'none' }}
        onPointerDown={(e) => {
          if (p.disabled) return;
          start = v();
          x = e.clientX;
          y = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            adjust({
              ...start,
              x: start.x + (100 * (e.clientX - x)) / e.currentTarget.clientWidth,
              y: start.y + (100 * (e.clientY - y)) / e.currentTarget.clientHeight,
            });
        }}
      >
        <img
          ref={(el) => {
            image = el;
          }}
          src={p.src}
          alt={p.alt}
          width={p.width}
          height={p.height}
          draggable="false"
          style={{ display: 'block', width: '100%', height: 'auto' }}
          onLoad={updateSize}
          onError={updateSize}
        />
        <div
          class={s.cropSelection}
          data-disabled={p.disabled ? '' : undefined}
          style={{
            left: v().x + '%',
            top: v().y + '%',
            width: v().width + '%',
            height: v().height + '%',
          }}
        />
      </div>
      <div class={s.grid} style={{ 'grid-template-columns': '1fr 1fr' }}>
        {(['x', 'y', 'width', 'height'] as const).map((k) => (
          <label>
            {k} {Math.round(v()[k])}%
            <input
              class={s.range}
              type="range"
              min={k === 'x' || k === 'y' ? 0 : 1}
              max={k === 'x' ? 100 - v().width : k === 'y' ? 100 - v().height : 100}
              value={v()[k]}
              disabled={p.disabled}
              onInput={(e) => adjust({ ...v(), [k]: e.currentTarget.valueAsNumber })}
            />
          </label>
        ))}
      </div>
      {p.onCrop && (
        <Button
          disabled={p.disabled || !size()[0]}
          onClick={() =>
            p.onCrop?.({
              x: Math.round((v().x * size()[0]) / 100),
              y: Math.round((v().y * size()[1]) / 100),
              width: Math.round((v().width * size()[0]) / 100),
              height: Math.round((v().height * size()[1]) / 100),
            })
          }
        >
          Apply crop
        </Button>
      )}
    </div>
  );
}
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
