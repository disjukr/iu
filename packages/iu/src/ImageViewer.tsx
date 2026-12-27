import { createEffect, createSignal, Show } from 'solid-js';
import chevronLeft from '@iconify-icons/material-symbols/chevron-left';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import zoomIn from '@iconify-icons/material-symbols/zoom-in';
import zoomOut from '@iconify-icons/material-symbols/zoom-out';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { Image, type ImageProps } from './Content.js';
import { Dialog, type DialogProps } from './Overlays.js';
import { aria, clamp, rtl, state, type ValueProps } from './state.js';
import * as m from './media.css.js';
import { zoomable } from './motion.css.js';

export type ImageViewerProps = Omit<DialogProps, 'children'> &
  ValueProps<number> & {
    images: readonly Pick<ImageProps, 'src' | 'alt' | 'width' | 'height'>[];
  };
export function ImageViewer(p: ImageViewerProps) {
  const [value, set] = state(p, 0);
  const index = () => clamp(Math.floor(value()), 0, p.images.length - 1);
  const current = () => p.images[index()];
  const [viewport, attach] = createSignal<HTMLDivElement>();
  const [photo, ref] = createSignal<HTMLImageElement>();
  const [zoom, scale] = createSignal(1);
  const percentage = () => Math.round(zoom() * 100) + '%';
  const [offset, move] = createSignal({ x: 0, y: 0 });
  const [actual, oneToOne] = createSignal(1);
  const maximum = () => Math.max(5, actual());
  let drag: { id: number; x: number; y: number; start: { x: number; y: number } } | undefined;

  // Only the painted rectangle moves. Letterboxing never counts as picture area.
  function pan(x: number, y: number, magnification = zoom()) {
    const node = viewport(),
      image = photo();
    if (!node || !image?.naturalWidth || !node.clientWidth || !node.clientHeight) return;
    const ratio = Math.min(1, node.clientWidth / image.naturalWidth, node.clientHeight / image.naturalHeight);
    const dx = Math.max(0, (image.naturalWidth * ratio * magnification - node.clientWidth) / 2);
    const dy = Math.max(0, (image.naturalHeight * ratio * magnification - node.clientHeight) / 2);
    move({ x: clamp(x, -dx, dx), y: clamp(y, -dy, dy) });
  }
  function measure() {
    const node = viewport(),
      image = photo();
    if (!node?.clientWidth || !node.clientHeight || !image?.naturalWidth) return;
    oneToOne(Math.max(1, image.naturalWidth / node.clientWidth, image.naturalHeight / node.clientHeight));
    pan(offset().x, offset().y);
  }
  createEffect(viewport, (node) => {
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  });
  function reset() {
    drag = undefined;
    scale(1);
    move({ x: 0, y: 0 });
  }
  createEffect(
    () => current()?.src,
    () => {
      reset();
      oneToOne(1);
      measure();
    },
  );
  function go(target: number) {
    if (target !== index() && target >= 0 && target < p.images.length) set(target);
  }
  // Center double-click magnification on the point under the pointer.
  function change(next: number, x = 0, y = 0) {
    const n = clamp(next, 1, maximum());
    if (n <= 1) return reset();
    const factor = n / zoom();
    pan(x + (offset().x - x) * factor, y + (offset().y - y) * factor, n);
    scale(n);
  }
  return (
    <Dialog
      {...p}
      class={[m.viewer, p.class]}
      onExitComplete={() => {
        attach(undefined);
        ref(undefined);
        reset();
        p.onExitComplete?.();
      }}
    >
      <div class={m.viewerContent}>
        <div
          role="group"
          aria-label="Image viewport"
          tabindex={0}
          class={m.viewport}
          ref={attach}
          data-zoomed={zoom() > 1 ? '' : undefined}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: offset() };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (zoom() > 1 && drag?.id === e.pointerId)
              pan(e.clientX - drag.x + drag.start.x, e.clientY - drag.y + drag.start.y);
          }}
          onPointerUp={(e) => {
            if (!drag || drag.id !== e.pointerId) return;
            const dx = e.clientX - drag.x,
              dy = e.clientY - drag.y;
            drag = undefined;
            if (zoom() === 1 && Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5))
              go(index() + (dx < 0 ? 1 : -1) * (rtl(e.currentTarget) ? -1 : 1));
          }}
          onLostPointerCapture={() => {
            drag = undefined;
          }}
          onDblClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            change(zoom() > 1 ? 1 : 2, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
          }}
          onKeyDown={(e) => {
            if (e.metaKey || e.altKey || e.ctrlKey) return;
            if (e.key === '+' || e.key === '=') change(zoom() + 0.5);
            else if (e.key === '-') change(zoom() - 0.5);
            else if (e.key === '0') reset();
            else if (e.key === 'Home') go(0);
            else if (e.key === 'End') go(p.images.length - 1);
            else if (e.key.startsWith('Arrow')) {
              const x = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0,
                y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
              if (zoom() === 1 && x) go(index() + x * (rtl(e.currentTarget) ? -1 : 1));
              else if (zoom() > 1) pan(offset().x + x * 24, offset().y + y * 24);
              else return;
            } else return;
            e.preventDefault();
          }}
        >
          <Show when={current()} keyed fallback={<span>No images</span>}>
            {(image) => (
              <Image
                {...image}
                ref={ref}
                onLoad={measure}
                class={[m.photo, zoomable]}
                draggable="false"
                style={{ translate: `${offset().x}px ${offset().y}px`, scale: String(zoom()) }}
              />
            )}
          </Show>
        </div>
        {current() && (
          <div class={m.viewerControls}>
            {p.images.length > 1 && (
              <div class={m.controls}>
                <Button
                  padding="custom"
                  class={m.arrow}
                  aria-label="Previous"
                  aria-disabled={aria(!index())}
                  onClick={() => go(index() - 1)}
                >
                  <Icon icon={chevronLeft} size="1.375em" />
                </Button>
                <span role="status" dir="ltr" class={m.position}>
                  {index() + 1} / {p.images.length}
                </span>
                <Button
                  padding="custom"
                  class={m.arrow}
                  aria-label="Next"
                  aria-disabled={aria(index() === p.images.length - 1)}
                  onClick={() => go(index() + 1)}
                >
                  <Icon icon={chevronRight} size="1.375em" />
                </Button>
              </div>
            )}
            <div class={m.controls}>
              <Button
                variant="ghost"
                padding="custom"
                class={m.tool}
                aria-label="Zoom out"
                disabled={zoom() <= 1}
                onClick={() => change(zoom() - 0.5)}
              >
                <Icon icon={zoomOut} size="1.375em" />
              </Button>
              <Button
                variant="ghost"
                padding="custom"
                class={m.zoomLevel}
                aria-label={percentage() + ' · Fit to frame'}
                title="Fit to frame"
                onClick={reset}
              >
                <span dir="ltr" aria-live="polite">
                  {percentage()}
                </span>
              </Button>
              <Button
                variant="ghost"
                padding="custom"
                class={m.tool}
                aria-label="Zoom in"
                disabled={zoom() >= maximum()}
                onClick={() => change(zoom() + 0.5)}
              >
                <Icon icon={zoomIn} size="1.375em" />
              </Button>
              <Button
                padding="custom"
                variant="ghost"
                class={m.tool}
                aria-label="1:1 · Actual size"
                title="Actual size"
                onClick={() => change(actual())}
              >
                1:1
              </Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
