import { createPresence, type PresenceOptions } from './presence.js';
import { createSignal, createUniqueId, createEffect, onSettled, onCleanup, untrack } from 'solid-js';
import { Portal as WebPortal, type JSX } from '@solidjs/web';
import { type Box, type OpenProps, disclosure, aria } from './state.js';
import { Floating, focusable } from './Floating.js';
import { root, vars } from './root.css.js';
import { isCompact } from './measure.js';
import { Button } from './Button.js';
import { Link } from './Content.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import * as o from './overlay.css.js';
import { Icon } from './Icon.js';
import description from '@iconify-icons/material-symbols/expand-more';
import { safeUrl } from './safeUrl.js';
import closeIcon from '@iconify-icons/material-symbols/close';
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
      el.dir = p.dir ?? src.direction;
      el.style.letterSpacing = src.letterSpacing;
      el.style.font = src.font;
      el.style.color = src.color;
      if (isCompact(marker)) el.dataset.density = 'compact';
      else delete el.dataset.density;
      for (const group of Object.values(vars))
        for (const token of Object.values(group)) {
          const name = token.slice(4, -1);
          el.style.setProperty(name, src.getPropertyValue(name));
        }
    };
    update();
    const observer = new MutationObserver(update);
    for (let n = marker.parentElement; n; n = n.parentElement)
      observer.observe(n, { attributes: true, attributeFilter: ['data-theme', 'data-density', 'dir', 'class', 'style'] });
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
export type FocusTrapProps = Box & { active?: boolean; restoreFocus?: boolean; onEscape?: () => void };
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
          (x) =>
            x.tabIndex >= 0 &&
            x.getClientRects().length &&
            !x.closest('[inert]') &&
            getComputedStyle(x).visibility === 'visible',
        );
      function redirect() {
        if (traps.at(-1) === el && !el!.contains(doc.activeElement)) (items()[0] ?? el!).focus();
      }
      function key(e: KeyboardEvent) {
        if (traps.at(-1) !== el || e.defaultPrevented) return;
        if (e.key === 'Escape' && p.onEscape && !e.isComposing) {
          e.preventDefault();
          p.onEscape();
          return;
        }
        if (e.key !== 'Tab') return;
        const list = items(),
          index = list.indexOf(doc.activeElement as HTMLElement);
        if (index < 0 || (e.shiftKey ? index === 0 : index === list.length - 1)) {
          e.preventDefault();
          ((e.shiftKey ? list.at(-1) : list[0]) ?? el)?.focus();
        }
      }
      redirect();
      const changes = new MutationObserver(redirect);
      changes.observe(el, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['inert', 'disabled', 'hidden'],
      });
      doc.addEventListener('focusin', redirect);
      doc.addEventListener('keydown', key);
      return () => {
        changes.disconnect();
        traps.splice(traps.indexOf(el), 1);
        doc.removeEventListener('focusin', redirect);
        doc.removeEventListener('keydown', key);
        if (p.restoreFocus !== false && previous instanceof HTMLElement && previous.isConnected)
          previous.focus({ preventScroll: true });
      };
    },
  );
  return (
    <div id={p.id} dir={p.dir} class={p.class} ref={ref} tabindex={-1}>
      {p.children}
    </div>
  );
}
export type DialogProps = OpenProps & PresenceOptions &
  Box & {
    ref?: (node: HTMLDialogElement) => void;
    title: string;
    trigger?: JSX.Element;
    modal?: boolean;
    closeLabel?: string;
    /** Persistent actions below the scrollable content. */
    actions?: (close: () => void) => JSX.Element;
  };
type SurfaceProps = DialogProps & {
  alert?: { cancel: (close: () => void) => void };
  edge?: 'start' | 'end' | 'top' | 'bottom' | 'auto';
};
function Surface(p: SurfaceProps) {
  const id = 'iu-dialog-' + createUniqueId(),
    [open, set] = disclosure(p),
    [node, ref] = createSignal<HTMLDialogElement>();
  const present = createPresence(() => open() && !p.disabled, p);
  let pressedOutside = false;
  createEffect(
    () => ({ el: node(), show: open() && !p.disabled, modal: p.modal !== false }),
    ({ el, show, modal }) => {
      if (!el || !show) return;
      pressedOutside = false;
      const previous = el.ownerDocument.activeElement;
      const body = el.querySelector<HTMLElement>('#' + CSS.escape(id + '-body'));
      if (body) body.scrollTop = 0;
      if (modal) el.showModal();
      else el.show();
      return () => {
        el.close();
        if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
      };
    },
  );
  const [compact, narrow] = createSignal(false);
  createEffect(
    () => p.edge === 'auto',
    (adaptive) => {
      if (!adaptive) return;
      const query = matchMedia('(max-width: 36em)');
      const resize = () => narrow(query.matches);
      resize();
      query.addEventListener('change', resize);
      return () => query.removeEventListener('change', resize);
    },
  );
  const close = () => set(false);
  // Keep the backdrop in place through click. Dismissing on pointerup can
  // send the following touch-generated click to a link underneath in WebKit.
  function outside(el: HTMLDialogElement, e: MouseEvent) {
    if (e.target !== el) return false;
    const { left, right, top, bottom } = el.getBoundingClientRect();
    return e.clientX < left || e.clientX >= right || e.clientY < top || e.clientY >= bottom;
  }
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
        ref={(el) => {
          ref(el);
          present.ref(el);
          untrack(() => p.ref?.(el));
        }}
        id={p.id ?? id}
        dir={p.dir}
        class={[o.modal, motion.dialog, p.class]}
        data-edge={p.edge === 'auto' ? (compact() ? 'bottom' : 'end') : p.edge}
        inert={!open() || p.disabled}
        role={p.alert ? 'alertdialog' : 'dialog'}
        aria-labelledby={id + '-title'}
        aria-describedby={p.alert ? id + '-body' : undefined}
        onCancel={(e) => {
          e.preventDefault();
          if (!p.alert) set(false);
        }}
        onPointerDown={(e) => {
          pressedOutside = p.modal !== false && e.isPrimary && e.button === 0 && outside(e.currentTarget, e);
        }}
        onPointerCancel={() => {
          pressedOutside = false;
        }}
        onClick={(e) => {
          if (pressedOutside && e.button === 0 && outside(e.currentTarget, e)) {
            e.stopPropagation();
            if (p.alert) p.alert.cancel(close);
            else close();
          }
          pressedOutside = false;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && p.modal === false) set(false);
        }}
      >
        {present.mounted() && (
          <div class={o.frame}>
            <h2 class={o.title} id={id + '-title'}>
              {p.title}
            </h2>
            <div class={o.body} id={id + '-body'}>
              {p.children}
            </div>
            {p.actions && <div class={o.actions}>{p.actions(close)}</div>}
            {!p.alert && (
              <Button
                class={o.close}
                variant="ghost"
                padding="fit"
                aria-label={p.closeLabel ?? 'Close'}
                onClick={close}
              >
                <Icon icon={closeIcon} size="1.25em" />
              </Button>
            )}
          </div>
        )}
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
export type AlertDialogProps = Omit<DialogProps, 'modal' | 'actions'> & {
  /** Return a promise to keep both actions locked until the operation settles. */
  onConfirm: () => unknown;
  errorLabel?: string;
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
};
export function AlertDialog(p: AlertDialogProps) {
  const [busy, setBusy] = createSignal(false);
  const [failed, fail] = createSignal(false);
  function cancel(close: () => void) {
    if (busy()) return;
    p.onCancel?.();
    close();
  }
  async function confirm(close: () => void) {
    if (busy()) return;
    setBusy(true);
    fail(false);
    try {
      await p.onConfirm();
      close();
    } catch {
      fail(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Surface
      {...p}
      alert={{ cancel }}
      onOpenChange={(open) => {
        if (open) fail(false);
        p.onOpenChange?.(open);
      }}
      actions={(close) => (
        <>
          <Button disabled={busy()} onClick={() => cancel(close)}>
            {p.cancelLabel ?? 'Cancel'}
          </Button>
          <Button variant="primary" loading={busy()} onClick={() => confirm(close)}>
            {p.confirmLabel ?? 'Confirm'}
          </Button>
        </>
      )}
    >
      {p.children}
      {failed() && (
        <div role="alert" class={s.error}>
          {p.errorLabel ?? 'Could not complete this action. Try again.'}
        </div>
      )}
    </Surface>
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
  function enter(immediate = false) {
    clearTimeout(timer);
    if (!p.hover || open()) return;
    if (immediate) set(true);
    else timer = setTimeout(() => set(true), 180);
  }
  function leave() {
    clearTimeout(timer);
    if (p.hover && open())
      timer = setTimeout(() => {
        const doc = anchor()?.ownerDocument;
        if (
          doc &&
          !doc.getElementById(id)?.contains(doc.activeElement) &&
          !anchor()?.matches(':focus-visible')
        )
          set(false);
      }, 300);
  }
  function close() {
    clearTimeout(timer);
    set(false);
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
        variant={p.hover ? 'ghost' : 'secondary'}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') enter();
        }}
        onPointerLeave={leave}
        onFocus={() => {
          if (anchor()?.matches(':focus-visible')) enter(true);
        }}
        onClick={(e) => {
          clearTimeout(timer);
          if (p.hover && e.detail === 0 && open()) {
            const card = document.getElementById(id);
            (card?.querySelector<HTMLElement>(focusable) ?? card)?.focus();
          } else set(!open());
        }}
      >
        {p.trigger}
      </Button>
      <Floating
        anchor={anchor()}
        open={open() && !p.disabled}
        close={close}
        class={o.preview}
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
  const [anchor, ref] = createSignal<HTMLButtonElement>();
  const [open, set] = createSignal(false);
  const id = 'iu-source-' + createUniqueId();
  return (
    <>
      {safeUrl(p.href) ? (
        <span class={o.citation}>
          <Link href={p.href} title={p.label}>
            {p.label}
          </Link>
          {p.preview != null && (
            <>
              <button
                type="button"
                class={o.peek}
                ref={ref}
                aria-expanded={aria(open())}
                aria-controls={id}
                aria-haspopup="dialog"
                aria-label={'Preview ' + p.label}
                onClick={() => set(!open())}
              >
                <Icon icon={description} size="1.25em" />
              </button>
              <Floating
                inline
                id={id}
                anchor={anchor()}
                role="dialog"
                label={p.label}
                open={open()}
                close={() => set(false)}
                class={o.source}
                placement="top"
                focus
              >
                <Link href={p.href}>{p.label}</Link>
                <span>{p.preview}</span>
              </Floating>
            </>
          )}
        </span>
      ) : (
        p.label
      )}
    </>
  );
}
