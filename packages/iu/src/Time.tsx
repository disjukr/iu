import { createEffect, createSignal, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Box } from './state.js';
import * as f from './date.css.js';
import { Floating } from './Floating.js';
import * as d from './data.css.js';
import * as s from './primitives.css.js';
function duration(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export type TimerProps = Box & { running?: boolean; elapsed?: number; label?: string };
export function Timer(p: TimerProps) {
  const [read, set] = createSignal(0);
  let total = 0;
  createEffect(
    () => ({ running: p.running ?? true, elapsed: p.elapsed }),
    ({ running, elapsed }, prev) => {
      if (elapsed !== prev?.elapsed) {
        total = 0;
        set(0);
      }
      if (!running) return;
      const start = performance.now();
      let id: ReturnType<typeof setTimeout>;
      function tick() {
        clearTimeout(id);
        const ms = total + performance.now() - start;
        set(ms);
        if (!document.hidden) id = setTimeout(tick, 1000 - (((elapsed ?? 0) + ms) % 1000));
      }
      tick();
      document.addEventListener('visibilitychange', tick);
      return () => {
        clearTimeout(id);
        document.removeEventListener('visibilitychange', tick);
        total += performance.now() - start;
        set(total);
      };
    },
  );
  return (
    <span
      id={p.id}
      class={[f.clock, p.class]}
      dir={p.dir ?? 'ltr'}
      role="timer"
      aria-live="off"
      aria-label={p.label}
    >
      {duration((p.elapsed ?? 0) + read())}
    </span>
  );
}
function now(interval: () => number) {
  const [clock, set] = createSignal<number>();
  createEffect(interval, (ms) => {
    if (!ms) return;
    set(Date.now());
    const id = setInterval(() => set(Date.now()), ms);
    return () => clearInterval(id);
  });
  return clock;
}
export type StatisticProps = Box & {
  label: string;
  value?: JSX.Element;
  unit?: string;
  trend?: string;
  countdownTo?: number;
};
export function Statistic(p: StatisticProps) {
  const clock = now(() => (p.countdownTo == null ? 0 : 1000));
  return (
    <div id={p.id} dir={p.dir} class={[d.statistic, p.class]}>
      <div class={s.muted}>{p.label}</div>
      <div class={d.figure}>
        <strong dir="auto">
          {p.countdownTo != null && clock() != null ? duration(p.countdownTo - clock()!) : (p.value ?? '—')}
        </strong>
        {p.unit && <span class={d.unit}>{p.unit}</span>}
      </div>
      {p.trend && <span class={s.muted}>{p.trend}</span>}
    </div>
  );
}
export type TimestampProps = Box & {
  value: Date | string | number;
  locale?: string;
  timeZone?: string;
  relative?: boolean;
  /** Display the time alone, keeping the full date and zone accessible. */
  format?: 'full' | 'time';
};
export function Timestamp(p: TimestampProps) {
  const clock = now(() => (p.relative ? 10000 : 0));
  const date = () => new Date(p.value);
  const [open, show] = createSignal(false),
    [button, ref] = createSignal<HTMLButtonElement>();
  const id = 'iu-time-' + createUniqueId();
  const valid = () => Number.isFinite(date().getTime());
  const full = () =>
    valid()
      ? new Intl.DateTimeFormat(p.locale ?? 'en-US', {
          dateStyle: 'medium',
          timeStyle: 'long',
          timeZone: p.timeZone ?? 'UTC',
        }).format(date())
      : 'Invalid date';
  function display() {
    if (!p.relative || clock() == null || !valid()) return full();
    const diff = (date().getTime() - clock()!) / 1000;
    const scale =
      Math.abs(diff) >= 86400 ? 86400 : Math.abs(diff) >= 3600 ? 3600 : Math.abs(diff) >= 60 ? 60 : 1;
    return new Intl.RelativeTimeFormat(p.locale ?? 'en-US', { numeric: 'auto' }).format(
      Math.round(diff / scale),
      scale === 86400 ? 'day' : scale === 3600 ? 'hour' : scale === 60 ? 'minute' : 'second',
    );
  }
  return (
    <>
      {p.relative && valid() ? (
        <>
          <button
            type="button"
            class={f.relative}
            ref={ref}
            aria-haspopup="dialog"
            aria-expanded={open() ? 'true' : 'false'}
            aria-controls={id}
            onClick={() => show(!open())}
          >
            <time
              id={p.id}
              dir={p.dir}
              class={[f.time, p.class]}
              datetime={date().toISOString()}
              aria-label={full()}
            >
              {display()}
            </time>
          </button>
          <Floating
            anchor={button()}
            open={open()}
            id={id}
            role="dialog"
            label={full()}
            placement="top"
            close={() => show(false)}
            focus
          >
            {full()}
          </Floating>
        </>
      ) : (
        <time
          id={p.id}
          class={[f.time, p.class]}
          dir={p.dir}
          datetime={valid() ? date().toISOString() : undefined}
          title={full()}
          aria-label={full()}
        >
          {p.format === 'time' && valid()
            ? new Intl.DateTimeFormat(p.locale ?? 'en-US', {
                timeStyle: 'short',
                timeZone: p.timeZone ?? 'UTC',
              }).format(date())
            : full()}
        </time>
      )}
    </>
  );
}
