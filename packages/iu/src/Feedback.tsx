import { createEffect, createSignal, omit, onSettled, onCleanup } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { vars } from './root.css.js';
import { clamp, disclosure, type Box, type OpenProps } from './state.js';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import close from '@iconify-icons/material-symbols/close';
import * as f from './feedback.css.js';
import { ink } from './material.js';
import * as motion from './motion.css.js';
import * as progress from './progress.css.js';
import { presence } from './presence.js';
export type StatusDotProps = Omit<Box, 'children'> & {
  label: string;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
  showLabel?: boolean;
  pulse?: boolean;
};
export function StatusDot(p: StatusDotProps) {
  return (
    <span
      id={p.id}
      dir={p.dir}
      class={[f.statusDot, p.class]}
      role={p.showLabel ? undefined : 'img'}
      aria-label={p.showLabel ? undefined : p.label}
      title={p.showLabel ? undefined : p.label}
    >
      <span aria-hidden="true" data-tone={p.tone ?? 'neutral'} class={[f.light, p.pulse && motion.skeleton]} />
      {p.showLabel && p.label}
    </span>
  );
}

export type SpinnerProps = Box & { label?: string; delay?: number; size?: string };
export function Spinner(p: SpinnerProps) {
  const [visible, show] = createSignal(!p.delay);
  createEffect(
    () => p.delay ?? 0,
    (ms) => {
      show(ms <= 0);
      if (ms <= 0) return;
      const timer = setTimeout(() => show(true), ms);
      return () => clearTimeout(timer);
    },
  );
  return (
    <span
      id={p.id}
      dir={p.dir}
      class={[f.spinner, p.class]}
      role="status"
      aria-label={p.label ?? 'Loading'}
      style={{
        'font-size': p.size,
        visibility: visible() ? undefined : 'hidden',
        'animation-play-state': visible() ? undefined : 'paused',
      }}
    />
  );
}
export type SkeletonProps = Box & { width?: string; height?: string; radius?: string };
export function Skeleton(p: SkeletonProps) {
  return (
    <span
      id={p.id}
      class={[f.placeholder, motion.skeleton, p.class]}
      aria-hidden="true"
      style={{
        'border-radius': p.radius ?? '.4em',
        width: p.width ?? '100%',
        height: p.height ?? '1em',
      }}
    />
  );
}
export type LoadingOverlayProps = SpinnerProps & { loading: boolean; showLabel?: boolean };
export function LoadingOverlay(p: LoadingOverlayProps) {
  let cover: HTMLDivElement | undefined;
  let restore: HTMLElement | undefined;
  createEffect(
    () => p.loading,
    (loading) => {
      if (loading || !restore) return;
      const target = restore;
      restore = undefined;
      onSettled(() => {
        if (
          !p.loading &&
          target.isConnected &&
          target.ownerDocument.activeElement === target.ownerDocument.body
        )
          target.focus({ preventScroll: true });
      });
    },
  );
  const present = presence(
    () => p.loading,
    () => cover,
  );
  return (
    <div id={p.id} dir={p.dir} class={[f.busyArea, p.class]}>
      <div
        inert={p.loading}
        aria-busy={p.loading ? 'true' : 'false'}
        onFocusIn={(e) => {
          if (e.target instanceof HTMLElement) restore = e.target;
        }}
        onFocusOut={(e) => {
          if (!p.loading && e.relatedTarget) restore = undefined;
        }}
      >
        {p.children}
      </div>
      {present() && (
        <div
          class={[f.cover, motion.overlay]}
          inert={!p.loading}
          ref={(el) => {
            cover = el;
          }}
        >
          <span class={f.task}>
            <Spinner label={p.label} delay={p.delay} size={p.size} />
            {p.showLabel && <span aria-hidden="true">{p.label ?? 'Loading'}</span>}
          </span>
        </div>
      )}
    </div>
  );
}
export type ProgressProps = Box & { label: string; value?: number; max?: number; circular?: boolean };
export function Progress(p: ProgressProps) {
  const max = () => (p.max != null && Number.isFinite(p.max) && p.max > 0 ? p.max : 100),
    value = () => (p.value === undefined || !Number.isFinite(p.value) ? undefined : clamp(p.value, 0, max())),
    percent = () => ((value() ?? 0) / max()) * 100;
  return (
    <>
      {p.circular ? (
        <span
          id={p.id}
          class={[progress.circular, p.class]}
          dir={p.dir}
          role="progressbar"
          aria-label={p.label}
          aria-valuemin={0}
          aria-valuemax={max()}
          aria-valuenow={value()}
        >
          {value() === undefined ? (
            <span aria-hidden="true" class={f.spinner} />
          ) : (
            <svg width="2em" height="2em" viewBox="0 0 36 36" aria-hidden="true">
              <circle cx="18" cy="18" r="15" fill="none" stroke={ink(12)} stroke-width="4" />
              <circle
                class={progress.ring}
                cx="18"
                cy="18"
                r="15"
                fill="none"
                stroke={vars.color.focus}
                stroke-width="4"
                stroke-linecap={percent() ? 'round' : 'butt'}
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
export type ToastProps = Box &
  OpenProps & {
    duration?: number;
    urgent?: boolean;
    /** Update the key to restart the timer when the same notice is reused. */
    noticeKey?: number | string;
  };
const notices = new WeakMap<Document, Set<HTMLElement>>();
function mountNotice(node: HTMLElement) {
  const doc = node.ownerDocument;
  let stack = notices.get(doc);
  if (!stack) notices.set(doc, (stack = new Set()));
  const entries = stack;
  const arrange = () => {
    let bottom = 0;
    for (const item of entries) {
      item.style.setProperty('--iu-toast-offset', bottom + 'px');
      bottom += item.offsetHeight + 8;
    }
  };
  onSettled(() => {
    if (!node.isConnected) return;
    entries.add(node);
    node.showPopover();
    arrange();
  });
  const observer = new ResizeObserver(arrange);
  observer.observe(node);
  onCleanup(() => {
    observer.disconnect();
    entries.delete(node);
    arrange();
  });
}
export function Toast(p: ToastProps) {
  const [open, set] = disclosure({
    get open() {
      return p.open;
    },
    defaultOpen: p.defaultOpen ?? true,
    onOpenChange: (v) => p.onOpenChange?.(v),
  });
  const [hover, setHover] = createSignal(false),
    [focus, setFocus] = createSignal(false),
    [hidden, hide] = createSignal(false);
  let toast: HTMLDivElement | undefined;
  let restore: HTMLElement | undefined;
  const present = presence(open, () => toast);
  createEffect(open, (show) => {
    if (!show) {
      setHover(false);
      setFocus(false);
      return;
    }
    const visibility = () => hide(document.hidden);
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  });
  let remaining = 0;
  createEffect(
    () => ({
      open: open(),
      paused: hover() || focus() || hidden() || p.disabled,
      key: p.noticeKey,
      duration: p.duration ?? 5000,
    }),
    (next, prev) => {
      if (!next.open || next.duration <= 0) return;
      if (!prev?.open || prev.key !== next.key || prev.duration !== next.duration) remaining = next.duration;
      if (next.paused) return;
      const start = performance.now();
      const timer = setTimeout(() => set(false), Math.max(0, remaining));
      return () => {
        clearTimeout(timer);
        remaining -= performance.now() - start;
      };
    },
  );
  function dismiss() {
    set(false);
    onSettled(() => {
      if (!open() && restore?.isConnected) restore.focus({ preventScroll: true });
    });
  }
  return (
    <div role={p.urgent ? 'alert' : 'status'} id={p.id} dir={p.dir} aria-atomic="true">
      {present() && (
        <div
          popover="manual"
          ref={(el) => {
            toast = el;
            mountNotice(el);
          }}
          inert={!open()}
          class={[f.toast, motion.notice, p.class]}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocusIn={(e) => {
            if (e.relatedTarget instanceof HTMLElement && !e.currentTarget.contains(e.relatedTarget))
              restore = e.relatedTarget;
            setFocus(true);
          }}
          onFocusOut={() => setFocus(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !e.isComposing) {
              e.stopPropagation();
              dismiss();
            }
          }}
        >
          <div class={f.content}>{p.children}</div>
          <Button variant="ghost" aria-label="Dismiss" padding="fit" onClick={dismiss}>
            <Icon icon={close} size="1.125em" />
          </Button>
        </div>
      )}
    </div>
  );
}
