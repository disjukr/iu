import { createEffect, createSignal } from 'solid-js';
import zoomIn from '@iconify-icons/material-symbols/zoom-in';
import zoomOut from '@iconify-icons/material-symbols/zoom-out';
import reset from '@iconify-icons/material-symbols/restart-alt';
import { Button } from './Button.js';
import { Slider } from './Choices.js';
import type { ImageProps } from './Content.js';
import { Collapsible } from './Disclosure.js';
import { Icon } from './Icon.js';
import { state, type ValueProps } from './state.js';
import {
  defaultCrop,
  dragCorner,
  moveCrop,
  resizeCrop,
  sourcePixels,
  type Corner,
  type Crop,
} from './crop.js';
import * as m from './media.css.js';

export type { Crop } from './crop.js';
export type ImageCropperProps = ValueProps<Crop> &
  Pick<ImageProps, 'src' | 'alt' | 'width' | 'height'> & {
    /** Lock the result to a width / height ratio in original pixels. */
    aspectRatio?: number;
    onCrop?: (pixels: Crop) => void;
  };
export function ImageCropper(p: ImageCropperProps) {
  const [value, set] = state(p, defaultCrop);
  const [image, attach] = createSignal<HTMLImageElement>();
  const [size, measure] = createSignal([0, 0]);
  const [error, fail] = createSignal(false);
  const ready = () => size()[0] > 0 && size()[1] > 0;
  const disabled = () => Boolean(p.disabled || !ready());
  function update() {
    const el = image();
    measure(el?.complete ? [el.naturalWidth, el.naturalHeight] : [0, 0]);
    fail(Boolean(el?.complete && !el.naturalWidth));
  }
  // A cached image may finish before hydration attaches its load handler.
  createEffect(() => [image(), p.src], update);
  const ratio = () => {
    const w = size()[0] || Number(p.width),
      h = size()[1] || Number(p.height);
    return p.aspectRatio && p.aspectRatio > 0 && Number.isFinite(p.aspectRatio) && w && h
      ? (p.aspectRatio * h) / w
      : undefined;
  };
  const crop = () => resizeCrop(value(), value().width, value().height, ratio());
  const pixels = () => sourcePixels(crop(), size());
  const zoom = (factor: number) =>
    set(resizeCrop(crop(), crop().width * factor, crop().height * factor, ratio()));
  const axes = { x: 'Left', y: 'Top', width: 'Width', height: 'Height' };
  function edit(key: keyof Crop, n: number) {
    const rect = crop();
    if (key === 'x') set(moveCrop(rect, n, rect.y));
    else if (key === 'y') set(moveCrop(rect, rect.x, n));
    else if (key === 'width') set(resizeCrop(rect, n, ratio() ? 100 : rect.height, ratio()));
    else set(resizeCrop(rect, ratio() ? 100 : rect.width, n, ratio()));
  }
  function limit(key: keyof Crop) {
    if (key === 'x') return 100 - crop().width;
    if (key === 'y') return 100 - crop().height;
    if (!ratio()) return 100;
    return Math.min(100, key === 'width' ? 100 * ratio()! : 100 / ratio()!);
  }
  let drag: { id: number; rect: Crop; corner?: Corner; x: number; y: number } | undefined;
  return (
    <div class={m.cropper}>
      <div
        class={m.stage}
        role="group"
        aria-label="Crop area"
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        tabindex={disabled() ? undefined : 0}
        onKeyDown={(e) => {
          if (disabled() || e.altKey || e.ctrlKey || e.metaKey) return;
          const dx = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
          const dy = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0;
          if (!dx && !dy) return;
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          set(moveCrop(crop(), crop().x + dx * step, crop().y + dy * step));
        }}
        onPointerDown={(e) => {
          if (disabled() || !e.isPrimary || e.button !== 0) return;
          drag = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            rect: crop(),
            corner: e.target.closest<HTMLElement>('[data-corner]')?.dataset.corner as Corner | undefined,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (disabled() || drag?.id !== e.pointerId) return;
          const { width, height } = e.currentTarget.getBoundingClientRect();
          const dx = (100 * (e.clientX - drag.x)) / width,
            dy = (100 * (e.clientY - drag.y)) / height;
          const { rect, corner } = drag;
          set(corner ? dragCorner(rect, corner, dx, dy, ratio()) : moveCrop(rect, rect.x + dx, rect.y + dy));
        }}
        onLostPointerCapture={() => {
          drag = undefined;
        }}
      >
        <img
          ref={attach}
          src={p.src}
          alt={p.alt}
          width={p.width}
          height={p.height}
          draggable="false"
          onLoad={update}
          onError={update}
        />
        {!error() && (
          <div
            class={m.cropSelection}
            aria-hidden="true"
            data-disabled={disabled() ? '' : undefined}
            style={{
              left: crop().x + '%',
              top: crop().y + '%',
              width: crop().width + '%',
              height: crop().height + '%',
            }}
          >
            {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => (
              <span class={m.handle} data-corner={corner} />
            ))}
          </div>
        )}
      </div>
      {error() && <span role="alert">Image unavailable</span>}
      <div class={m.cropBar}>
        <div class={m.controls}>
          <Button
            class={m.tool}
            padding="custom"
            variant="ghost"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={disabled() || Math.max(crop().width, crop().height) >= 99.999}
            onClick={() => zoom(1.25)}
          >
            <Icon icon={zoomOut} size="1.375em" />
          </Button>
          <Button
            class={m.tool}
            padding="custom"
            variant="ghost"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={disabled() || Math.max(crop().width, crop().height) <= 1}
            onClick={() => zoom(0.8)}
          >
            <Icon icon={zoomIn} size="1.375em" />
          </Button>
          <Button
            class={m.tool}
            padding="custom"
            variant="ghost"
            aria-label="Reset crop"
            title="Reset crop"
            disabled={disabled()}
            onClick={() => set(p.defaultValue ?? defaultCrop)}
          >
            <Icon icon={reset} size="1.25em" />
          </Button>
        </div>
        {p.onCrop && (
          <Button disabled={disabled()} variant="primary" onClick={() => p.onCrop?.(pixels())}>
            Apply crop
          </Button>
        )}
      </div>
      <Collapsible
        label={
          <span>
            Adjust crop{' '}
            <span class={m.dimensions} dir="ltr">
              {ready() ? `${pixels().width} × ${pixels().height} px` : ''}
            </span>
          </span>
        }
      >
        <div class={m.axes}>
          {(Object.keys(axes) as (keyof Crop)[]).map((key) => (
            <Slider
              label={axes[key]}
              value={crop()[key]}
              min={key === 'x' || key === 'y' ? 0 : 1}
              max={limit(key)}
              disabled={disabled() || limit(key) <= 0}
              formatValue={(n) => Math.round(n) + '%'}
              onValueChange={(n) => {
                if (typeof n === 'number') edit(key, n);
              }}
            />
          ))}
        </div>
      </Collapsible>
    </div>
  );
}
