import { createSignal, createEffect, createUniqueId, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { vars } from './root.css.js';
import { aria, clamp, disclosure, state, rtl, type OpenProps, type ValueProps, type Box } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type SplitterProps = ValueProps<number> & {
  label: string;
  first: JSX.Element;
  second: JSX.Element;
  min?: number;
  max?: number;
  direction?: 'row' | 'column';
  height?: string;
};
export function Splitter(p: SplitterProps) {
  const [v, set] = state(p, 50);
  const min = () => p.min ?? 10,
    max = () => p.max ?? 90,
    vertical = () => p.direction === 'column';
  const change = (x: number) => set(clamp(x, min(), max()));
  let container: HTMLDivElement;
  return (
    <div
      ref={(el) => {
        container = el;
      }}
      style={{
        display: 'flex',
        'flex-direction': p.direction ?? 'row',
        height: p.height ?? (vertical() ? '20em' : 'auto'),
      }}
    >
      <div class={s.scroller} style={{ flex: `0 0 calc(${v()}% - .4em)` }}>
        {p.first}
      </div>
      <div
        role="separator"
        aria-label={p.label}
        aria-valuenow={v()}
        aria-valuemin={min()}
        aria-valuemax={max()}
        aria-orientation={vertical() ? 'horizontal' : 'vertical'}
        tabindex={p.disabled ? -1 : 0}
        aria-disabled={aria(p.disabled)}
        class={s.resizeHandle}
        style={{
          flex: '0 0 .8em',
          cursor: vertical() ? 'row-resize' : 'col-resize',
          'touch-action': 'none',
        }}
        onKeyDown={(e) => {
          if (p.disabled) return;
          const sign = rtl(container) ? -1 : 1;
          if (e.key === 'Home') change(min());
          else if (e.key === 'End') change(max());
          else if (e.key === (vertical() ? 'ArrowDown' : 'ArrowRight')) change(v() + (vertical() ? 1 : sign));
          else if (e.key === (vertical() ? 'ArrowUp' : 'ArrowLeft')) change(v() - (vertical() ? 1 : sign));
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (!p.disabled) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = container.getBoundingClientRect();
          change(
            100 *
              (vertical()
                ? (e.clientY - r.top) / r.height
                : (rtl(container) ? r.right - e.clientX : e.clientX - r.left) / r.width),
          );
        }}
      />
      <div class={s.scroller} style={{ flex: 1 }}>
        {p.second}
      </div>
    </div>
  );
}
export type PanelBounds = { x: number; y: number; width: number; height: number };
export type FloatingPanelProps = ValueProps<PanelBounds> & Box & { title: string; onClose?: () => void };
export function FloatingPanel(p: FloatingPanelProps) {
  const [v, set] = state(p, { x: 32, y: 32, width: 320, height: 240 });
  function update(b: PanelBounds) {
    const width = clamp(b.width, 160, innerWidth),
      height = clamp(b.height, 100, innerHeight);
    set({ width, height, x: clamp(b.x, 0, innerWidth - width), y: clamp(b.y, 0, innerHeight - height) });
  }
  function handle(resize: boolean) {
    let start: PanelBounds,
      x = 0,
      y = 0;
    function delta(b: PanelBounds, dx: number, dy: number) {
      update(
        resize ? { ...b, width: b.width + dx, height: b.height + dy } : { ...b, x: b.x + dx, y: b.y + dy },
      );
    }
    return (
      <button
        type="button"
        class={s.item}
        disabled={p.disabled}
        style={{ cursor: resize ? 'nwse-resize' : 'move', 'touch-action': 'none', 'user-select': 'none' }}
        aria-label={resize ? 'Resize panel' : 'Move ' + p.title}
        onPointerDown={(e) => {
          start = v();
          x = e.clientX;
          y = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) delta(start, e.clientX - x, e.clientY - y);
        }}
        onKeyDown={(e) => {
          if (e.key.startsWith('Arrow')) {
            e.preventDefault();
            delta(
              v(),
              e.key === 'ArrowLeft' ? -10 : e.key === 'ArrowRight' ? 10 : 0,
              e.key === 'ArrowUp' ? -10 : e.key === 'ArrowDown' ? 10 : 0,
            );
          }
        }}
      >
        {resize ? 'Resize' : p.title}
      </button>
    );
  }
  return (
    <section
      id={p.id}
      dir={p.dir}
      class={[s.surfacePanel, s.stack, motion.enter, p.class]}
      aria-label={p.title}
      style={{
        left: v().x + 'px',
        top: v().y + 'px',
        width: v().width + 'px',
        height: v().height + 'px',
        'max-width': '100vw',
        'max-height': '100dvh',
      }}
    >
      <div class={s.row}>
        {handle(false)}
        {p.onClose && <Button onClick={() => p.onClose?.()}>Close</Button>}
      </div>
      <div class={s.scroller} style={{ flex: 1 }}>
        {p.children}
      </div>
      <div style={{ 'align-self': 'end' }}>{handle(true)}</div>
    </section>
  );
}
export type TourProps = OpenProps & {
  steps: readonly { target: string; title: string; content: JSX.Element }[];
  label?: string;
  onFinish?: () => void;
};
export function Tour(p: TourProps) {
  const [open, set] = disclosure(p),
    [index, go] = createSignal(0),
    [anchor, ref] = createSignal<HTMLElement>();
  const current = () => p.steps[index()],
    id = 'iu-tour-' + createUniqueId();
  let trigger: HTMLButtonElement;
  let advance: HTMLButtonElement;
  function close() {
    set(false);
    trigger.focus();
  }
  createEffect(
    () => open() && !p.disabled && current()?.target,
    (selector) => {
      if (!selector) {
        ref(undefined);
        return;
      }
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) {
        ref(undefined);
        close();
        return;
      }
      el.scrollIntoView({ block: 'nearest' });
      const before = el.style.outline;
      el.style.outline = '3px solid ' + vars.color.focus;
      ref(el);
      return () => {
        el.style.outline = before;
      };
    },
  );
  return (
    <>
      <Button
        ref={(el) => {
          trigger = el;
        }}
        disabled={p.disabled || !p.steps.length}
        onClick={() => {
          go(0);
          set(true);
        }}
      >
        {p.label ?? 'Start tour'}
      </Button>
      <Floating
        anchor={anchor()}
        open={open() && !p.disabled && !!anchor()}
        close={close}
        id={id}
        role="dialog"
        label={current()?.title ?? 'Tour'}
        focus={() => advance}
      >
        <div class={s.stack}>
          <div aria-live="polite">
            <Show when={current()} keyed>
              {(step) => (
                <div class={[s.stack, motion.enter]}>
                  <strong>{step.title}</strong>
                  {step.content}
                </div>
              )}
            </Show>
          </div>
          <div class={s.row}>
            <Button disabled={!index()} onClick={() => go(index() - 1)}>
              Back
            </Button>
            <Button
              ref={(el) => {
                advance = el;
              }}
              onClick={() => {
                if (index() === p.steps.length - 1) {
                  p.onFinish?.();
                  close();
                } else go(index() + 1);
              }}
            >
              {index() === p.steps.length - 1 ? 'Finish' : 'Next'}
            </Button>
            <Button onClick={close}>Skip</Button>
          </div>
        </div>
      </Floating>
    </>
  );
}
