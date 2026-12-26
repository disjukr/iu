import { createSignal, createEffect, createUniqueId, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import drag from '@iconify-icons/material-symbols/drag-indicator';
import resizeIcon from '@iconify-icons/material-symbols/south-east';
import closeIcon from '@iconify-icons/material-symbols/close';
import { Icon } from './Icon.js';
import * as o from './overlay.css.js';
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
  const [panel, ref] = createSignal<HTMLElement>();
  createEffect(panel, (node) => {
    if (!node) return;
    node.showPopover();
    const resize = () => {
      const b = v();
      if (
        b.x < 0 ||
        b.y < 0 ||
        b.width < 160 ||
        b.height < 100 ||
        b.x + b.width > innerWidth ||
        b.y + b.height > innerHeight
      )
        update(b);
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (node.matches(':popover-open')) node.hidePopover();
    };
  });
  function update(b: PanelBounds) {
    const width = Math.min(innerWidth, Math.max(160, b.width)),
      height = Math.min(innerHeight, Math.max(100, b.height));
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
        class={o.handle}
        data-resize={resize ? '' : undefined}
        disabled={p.disabled}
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
        {resize ? (
          <Icon icon={resizeIcon} />
        ) : (
          <>
            <Icon icon={drag} size="1.125em" />
            <span>{p.title}</span>
          </>
        )}
      </button>
    );
  }
  return (
    <section
      id={p.id}
      dir={p.dir}
      popover="manual"
      ref={ref}
      class={[o.compactPanel, motion.enter, p.class]}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && !e.isComposing) p.onClose?.();
      }}
      aria-label={p.title}
      style={{
        left: `clamp(0px, ${v().x}px, 100vw - ${v().width}px)`,
        top: `clamp(0px, ${v().y}px, 100dvh - ${v().height}px)`,
        width: v().width + 'px',
        height: v().height + 'px',
        'max-width': '100vw',
        'max-height': '100dvh',
      }}
    >
      <div class={o.bar}>
        {handle(false)}
        {p.onClose && (
          <Button variant="ghost" padding="fit" aria-label="Close" onClick={() => p.onClose?.()}>
            <Icon icon={closeIcon} size="1.125em" />
          </Button>
        )}
      </div>
      <div class={o.panelBody}>{p.children}</div>
      {handle(true)}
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
      let el: HTMLElement | null;
      try {
        el = trigger.ownerDocument.querySelector<HTMLElement>(selector);
      } catch {
        el = null;
      }
      if (!el) {
        ref(undefined);
        close();
        return;
      }
      el.scrollIntoView({ block: 'nearest' });
      const before = el.style.outline,
        offset = el.style.outlineOffset;
      el.style.outlineOffset = '3px';
      el.style.outline = '3px solid ' + vars.color.focus;
      ref(el);
      return () => {
        el.style.outline = before;
        el.style.outlineOffset = offset;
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
        class={o.tour}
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
                  <div class={s.row} style={{ 'justify-content': 'space-between' }}>
                    <strong>{step.title}</strong>
                    <span class={o.progress}>
                      {index() + 1} / {p.steps.length}
                    </span>
                  </div>
                  {step.content}
                </div>
              )}
            </Show>
          </div>
          <div class={s.row}>
            <Button variant="ghost" style={{ 'margin-inline-end': 'auto' }} onClick={close}>
              Skip
            </Button>
            <Button disabled={!index()} onClick={() => go(index() - 1)}>
              Back
            </Button>
            <Button
              variant="primary"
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
          </div>
        </div>
      </Floating>
    </>
  );
}
