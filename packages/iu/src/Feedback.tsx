import { createEffect, createSignal, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { vars } from './root.css.js';
import { clamp, disclosure, type Box, type OpenProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import * as progress from './progress.css.js';
import { presence } from './presence.js';
export type SpinnerProps = Box & { label?: string };
export function Spinner(p: SpinnerProps) {
  return <span id={p.id} class={[s.spinner, p.class]} role="status" aria-label={p.label ?? 'Loading'} />;
}
export type SkeletonProps = Box & { width?: string; height?: string; radius?: string };
export function Skeleton(p: SkeletonProps) {
  return (
    <span
      id={p.id}
      class={[motion.skeleton, p.class]}
      aria-hidden="true"
      style={{
        display: 'block',
        background: s.tint,
        'border-radius': p.radius ?? '.4em',
        width: p.width ?? '100%',
        height: p.height ?? '1em',
      }}
    />
  );
}
export type LoadingOverlayProps = SpinnerProps & { loading: boolean };
export function LoadingOverlay(p: LoadingOverlayProps) {
  let cover: HTMLDivElement | undefined;
  const present = presence(
    () => p.loading,
    () => cover,
  );
  return (
    <div id={p.id} dir={p.dir} class={p.class} style={{ position: 'relative' }}>
      <div inert={p.loading} aria-busy={p.loading ? 'true' : 'false'}>
        {p.children}
      </div>
      {present() && (
        <div
          class={[s.cover, motion.overlay]}
          inert={!p.loading}
          ref={(el) => {
            cover = el;
          }}
        >
          <Spinner label={p.label} />
        </div>
      )}
    </div>
  );
}
export type ProgressProps = Box & { label: string; value?: number; max?: number; circular?: boolean };
export function Progress(p: ProgressProps) {
  const max = () => Math.max(1, p.max ?? 100),
    value = () => (p.value === undefined ? undefined : clamp(p.value, 0, max())),
    percent = () => ((value() ?? 0) / max()) * 100;
  return (
    <>
      {p.circular ? (
        <span
          id={p.id}
          class={p.class}
          dir={p.dir}
          role="progressbar"
          aria-label={p.label}
          aria-valuemin={0}
          aria-valuemax={max()}
          aria-valuenow={value()}
        >
          {p.value === undefined ? (
            <span aria-hidden="true" class={s.spinner} />
          ) : (
            <svg width="2em" height="2em" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke={s.tint} stroke-width="4" />
              <circle
                class={progress.ring}
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke={vars.color.focus}
                stroke-width="4"
                pathLength="100"
                stroke-dasharray={`${percent()} 100`}
                transform="rotate(-90 18 18)"
              />
            </svg>
          )}
        </span>
      ) : (
        <progress
          id={p.id}
          class={[progress.line, p.class]}
          dir={p.dir}
          aria-label={p.label}
          max={max()}
          value={value()}
          style={{ [progress.fill.slice(4, -1)]: percent() + '%' }}
        />
      )}
    </>
  );
}
export type MeterProps = JSX.IntrinsicElements['meter'] & { label: string; value: number };
export function Meter(p: MeterProps) {
  return (
    <meter
      {...omit(p, 'label', 'class', 'min', 'max', 'value')}
      class={[progress.meter, p.class]}
      aria-label={p.label}
      min={p.min ?? 0}
      max={p.max ?? 100}
      value={p.value}
    />
  );
}
export type ToastProps = Box & OpenProps & { duration?: number; urgent?: boolean };
export function Toast(p: ToastProps) {
  const [open, set] = disclosure({
    get open() {
      return p.open;
    },
    defaultOpen: p.defaultOpen ?? true,
    onOpenChange: (v) => p.onOpenChange?.(v),
  });
  const [hover, setHover] = createSignal(false),
    [focus, setFocus] = createSignal(false);
  let toast: HTMLDivElement | undefined;
  const present = presence(open, () => toast);
  createEffect(open, (show) => {
    if (!show) {
      setHover(false);
      setFocus(false);
    }
  });
  createEffect(
    () => (open() && !hover() && !focus() && !p.disabled ? (p.duration ?? 5000) : 0),
    (ms) => {
      if (ms <= 0) return;
      const timer = setTimeout(() => set(false), ms);
      return () => clearTimeout(timer);
    },
  );
  return (
    <div role={p.urgent ? 'alert' : 'status'} id={p.id} dir={p.dir}>
      {present() && (
        <div
          ref={(el) => {
            toast = el;
          }}
          inert={!open()}
          class={[s.surfacePanel, s.row, motion.notice, p.class]}
          style={{ 'inset-block-end': '1em', 'inset-inline-end': '1em' }}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocusIn={() => setFocus(true)}
          onFocusOut={() => setFocus(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') set(false);
          }}
        >
          {p.children}
          <button type="button" class={s.item} onClick={() => set(false)}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
