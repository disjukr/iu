import { createSignal, createEffect, createUniqueId, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import drag from '@iconify-icons/material-symbols/drag-indicator';
import resizeIcon from '@iconify-icons/material-symbols/south-east';
import closeIcon from '@iconify-icons/material-symbols/close';
import { Icon } from './Icon.js';
import * as l from './layout.css.js';
import * as o from './overlay.css.js';
import { Button } from './Button.js';
import { Presence, type PresenceBindings } from './presence.js';
import { Floating } from './Floating.js';
import { vars } from './root.css.js';
import { SplitHandle } from './SplitHandle.js';
import { clamp, disclosure, state, type OpenProps, type ValueProps, type Box } from './state.js';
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
  flush?: boolean;
};
export function Splitter(p: SplitterProps) {
  const [v, set] = state(p, 50);
  const min = () => clamp(p.min ?? 10, 0, 100),
    max = () => clamp(p.max ?? 90, min(), 100),
    percent = () => clamp(v(), min(), max()),
    vertical = () => p.direction === 'column';
  const change = (x: number) => set(clamp(x, min(), max()));
  let container: HTMLDivElement;
  return (
    <div
      ref={(el) => {
        container = el;
      }}
      class={l.split}
      data-flush={p.flush || undefined}
      style={{
        'flex-direction': p.direction ?? 'row',
        height: p.height ?? (vertical() ? '20em' : 'auto'),
      }}
    >
      <div class={l.pane} style={{ flex: `${percent()} 1 0%` }}>
        {p.first}
      </div>
      <SplitHandle
        label={p.label}
        min={min()}
        max={max()}
        horizontal={vertical()}
        value={percent()}
        defaultValue={p.defaultValue}
        disabled={p.disabled}
        length={(handle) => vertical()
          ? container.clientHeight - handle.offsetHeight
          : container.clientWidth - handle.offsetWidth}
        onChange={change}
      />
      <div class={l.pane} style={{ flex: `${100 - percent()} 1 0%` }}>
        {p.second}
      </div>
    </div>
  );
}
export type PanelBounds = { x: number; y: number; width: number; height: number };
export type FloatingPanelProps = ValueProps<PanelBounds> & Box & { title: string; open?: boolean; onClose?: () => void };
export function FloatingPanel(p: FloatingPanelProps) {
  return (
    <Presence when={p.open !== false}>
      {(_, bindings) => <PanelSurface {...p} bindings={bindings} />}
    </Presence>
  );
}
function PanelSurface(p: FloatingPanelProps & { bindings: PresenceBindings }) {
  const [v, set] = state(p, { x: 32, y: 32, width: 320, height: 240 });
  const [panel, ref] = createSignal<HTMLElement>();
  createEffect(() => p.bindings.open && panel(), (node) => {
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
            <Icon icon={drag} />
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
      ref={(node) => {
        ref(node);
        p.bindings.ref(node);
      }}
      inert={!p.bindings.open}
      class={[o.compactPanel, motion.panel, p.class]}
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
          <Button
            class={o.panelClose}
            variant="ghost"
            padding="custom"
            aria-label="Close"
            onClick={() => p.onClose?.()}
          >
            <Icon icon={closeIcon} size="max(24px, 1.5em)" />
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
