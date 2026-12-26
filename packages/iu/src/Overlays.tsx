import { createSignal, createUniqueId, createEffect, onSettled, onCleanup } from 'solid-js';
import { Portal as WebPortal, type JSX } from '@solidjs/web';
import { type Box, type OpenProps, disclosure, aria } from './state.js';
import { Floating, focusable } from './Floating.js';
import { root, vars } from './root.css.js';
import { Button } from './Button.js';
import { Link } from './Content.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type PortalProps = Box & { mount?: Element };
export function Portal(p: PortalProps) {
  const [ready, set] = createSignal(false);
  let marker: HTMLSpanElement;
  onSettled(() => {
    set(true);
  });
  function inherit(el: HTMLDivElement) {
    const update = () => {
      const src = getComputedStyle(marker);
      el.style.colorScheme = src.colorScheme;
      el.dir = src.direction;
      el.style.font = src.font;
      el.style.color = src.color;
      for (const group of Object.values(vars))
        for (const token of Object.values(group)) {
          const name = token.slice(4, -1);
          el.style.setProperty(name, src.getPropertyValue(name));
        }
    };
    update();
    const observer = new MutationObserver(update);
    for (let n = marker.parentElement; n; n = n.parentElement)
      observer.observe(n, { attributes: true, attributeFilter: ['data-theme', 'dir', 'class', 'style'] });
    onCleanup(() => observer.disconnect());
  }
  return (
    <>
      <span
        ref={(el) => {
          marker = el;
        }}
        hidden
      />
      {ready() && (
        <WebPortal mount={p.mount}>
          <div ref={inherit} id={p.id} dir={p.dir} class={[root, p.class]}>
            {p.children}
          </div>
        </WebPortal>
      )}
    </>
  );
}
export type FocusTrapProps = Box & { active?: boolean; restoreFocus?: boolean };
const traps: HTMLElement[] = [];
export function FocusTrap(p: FocusTrapProps) {
  const [node, ref] = createSignal<HTMLDivElement>();
  createEffect(
    () => (p.active === false ? undefined : node()),
    (el) => {
      if (!el) return;
      const doc = el.ownerDocument,
        previous = doc.activeElement;
      traps.push(el);
      const items = () =>
        Array.from(el.querySelectorAll<HTMLElement>(focusable)).filter(
          (x) => x.tabIndex >= 0 && x.getClientRects().length && !x.closest('[inert]'),
        );
      function redirect() {
        if (traps.at(-1) === el && !el!.contains(doc.activeElement)) (items()[0] ?? el!).focus();
      }
      function key(e: KeyboardEvent) {
        if (e.key !== 'Tab' || traps.at(-1) !== el) return;
        const list = items(),
          index = list.indexOf(doc.activeElement as HTMLElement);
        if (index < 0 || (e.shiftKey ? index === 0 : index === list.length - 1)) {
          e.preventDefault();
          (e.shiftKey ? list.at(-1) : (list[0] ?? el))?.focus();
        }
      }
      redirect();
      doc.addEventListener('focusin', redirect);
      doc.addEventListener('keydown', key);
      return () => {
        traps.splice(traps.indexOf(el), 1);
        doc.removeEventListener('focusin', redirect);
        doc.removeEventListener('keydown', key);
        if (p.restoreFocus !== false && previous instanceof HTMLElement) previous.focus();
      };
    },
  );
  return (
    <div id={p.id} dir={p.dir} class={p.class} ref={ref} tabindex={-1}>
      {p.children}
    </div>
  );
}
export type DialogProps = OpenProps &
  Box & { title: string; trigger?: JSX.Element; modal?: boolean; closeLabel?: string };
type SurfaceProps = DialogProps & {
  alert?: boolean;
  edge?: 'start' | 'end' | 'top' | 'bottom';
  actions?: (close: () => void) => JSX.Element;
};
function Surface(p: SurfaceProps) {
  const id = 'iu-dialog-' + createUniqueId(),
    [open, set] = disclosure(p),
    [node, ref] = createSignal<HTMLDialogElement>();
  createEffect(
    () => ({ el: node(), show: open() && !p.disabled, modal: p.modal !== false }),
    ({ el, show, modal }) => {
      if (!el || !show) return;
      const previous = el.ownerDocument.activeElement;
      if (modal) el.showModal();
      else el.show();
      return () => {
        el.close();
        if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
      };
    },
  );
  const vertical = () => p.edge === 'start' || p.edge === 'end';
  return (
    <>
      {p.trigger != null && (
        <Button
          disabled={p.disabled}
          aria-haspopup="dialog"
          aria-expanded={aria(open() && !p.disabled)}
          aria-controls={p.id ?? id}
          onClick={(event) => {
            // A pointer click in WebKit can leave focus on a parent instead.
            event.currentTarget.focus({ preventScroll: true });
            set(true);
          }}
        >
          {p.trigger}
        </Button>
      )}
      <dialog
        ref={ref}
        id={p.id ?? id}
        dir={p.dir}
        class={[s.modal, motion.dialog, p.class]}
        data-edge={p.edge}
        inert={!open() || p.disabled}
        role={p.alert ? 'alertdialog' : 'dialog'}
        aria-labelledby={id + '-title'}
        aria-describedby={p.alert ? id + '-body' : undefined}
        style={
          p.edge
            ? {
                margin: 0,
                'inset-inline-start': p.edge === 'end' ? 'auto' : '0',
                'inset-inline-end': p.edge === 'start' ? 'auto' : '0',
                'inset-block-start': p.edge === 'bottom' ? 'auto' : '0',
                'inset-block-end': p.edge === 'top' ? 'auto' : '0',
                width: vertical() ? 'min(24em,100vw)' : '100vw',
                'max-width': '100vw',
                height: vertical() ? '100dvh' : 'fit-content',
                'max-height': '100dvh',
              }
            : undefined
        }
        onCancel={(e) => {
          e.preventDefault();
          if (!p.alert) set(false);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && p.modal === false) set(false);
        }}
      >
        <div class={s.stack}>
          <strong id={id + '-title'}>{p.title}</strong>
          <div id={id + '-body'}>{p.children}</div>
          {p.actions ? (
            p.actions(() => set(false))
          ) : (
            <Button onClick={() => set(false)}>{p.closeLabel ?? 'Close'}</Button>
          )}
        </div>
      </dialog>
    </>
  );
}
export function Dialog(p: DialogProps) {
  return <Surface {...p} />;
}
export type DrawerProps = DialogProps & { edge?: SurfaceProps['edge'] };
export function Drawer(p: DrawerProps) {
  return <Surface {...p} edge={p.edge ?? 'end'} />;
}
export type AlertDialogProps = Omit<DialogProps, 'modal'> & {
  onConfirm: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
};
export function AlertDialog(p: AlertDialogProps) {
  return (
    <Surface
      {...p}
      alert
      actions={(close) => (
        <div class={s.row}>
          <Button
            onClick={() => {
              p.onCancel?.();
              close();
            }}
          >
            {p.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              p.onConfirm();
              close();
            }}
          >
            {p.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      )}
    />
  );
}
export type PopoverProps = OpenProps & {
  label: string;
  trigger: JSX.Element;
  children: JSX.Element;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'bottom-start';
};
function Preview(p: PopoverProps & { hover?: boolean }) {
  const [open, set] = disclosure(p),
    [anchor, ref] = createSignal<HTMLButtonElement>(),
    id = 'iu-popover-' + createUniqueId();
  let timer: ReturnType<typeof setTimeout>;
  function enter() {
    clearTimeout(timer);
    if (p.hover && !open()) set(true);
  }
  function leave() {
    if (p.hover)
      timer = setTimeout(() => {
        if (!document.getElementById(id)?.contains(document.activeElement)) set(false);
      }, 200);
  }
  onCleanup(() => clearTimeout(timer));
  return (
    <>
      <Button
        ref={ref}
        disabled={p.disabled}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={aria(open() && !p.disabled)}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={() => {
          if (anchor()?.matches(':focus-visible')) enter();
        }}
        onClick={() => set(p.hover || !open())}
      >
        {p.trigger}
      </Button>
      <Floating
        anchor={anchor()}
        open={open() && !p.disabled}
        close={() => set(false)}
        id={id}
        role="dialog"
        label={p.label}
        placement={p.placement}
        focus={!p.hover}
        onEnter={enter}
        onLeave={leave}
      >
        {p.children}
      </Floating>
    </>
  );
}
export function Popover(p: PopoverProps) {
  return <Preview {...p} />;
}
export type HoverCardProps = PopoverProps;
export function HoverCard(p: HoverCardProps) {
  return <Preview {...p} hover />;
}
export type CitationProps = { href: string; label: string; preview?: JSX.Element };
export function Citation(p: CitationProps) {
  return (
    <span class={s.row} style={{ display: 'inline-flex' }}>
      <Link href={p.href}>{p.label}</Link>
      {p.preview && (
        <Popover label={p.label} trigger="Preview">
          {p.preview}
        </Popover>
      )}
    </span>
  );
}
