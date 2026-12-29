import { For, createMemo, createSignal, createUniqueId, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import expand from '@iconify-icons/material-symbols/expand-more';
import searchIcon from '@iconify-icons/material-symbols/search';
import { KeyboardKey } from './Content.js';
import { inner } from './input.css.js';
import * as m from './menu.css.js';
import add from '@iconify-icons/material-symbols/add';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Icon } from './Icon.js';
import { Dialog } from './Overlays.js';
import { aria, disclosure, move, rtl, type Action, type Density, type OpenProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type MenuButtonProps = OpenProps & { label: string; actions: readonly Action[]; icon?: JSX.Element };
/** Focus returns to element. Omit the viewport point to open beside the keyboard target. */
export type MenuAnchor = { element: HTMLElement; point?: { x: number; y: number } };
export type ContextMenuProps =
  | (MenuButtonProps & { children: JSX.Element })
  | (Pick<MenuButtonProps, 'label' | 'actions' | 'disabled'> & {
      /** Control a single menu for existing targets such as table rows. Clear the anchor on close. */
      anchor: MenuAnchor | undefined;
      onClose: () => void;
      children?: never;
    });
function shortcut(e: KeyboardEvent, actions: readonly Action[]) {
  if (e.isComposing || e.keyCode === 229) return;
  const actual = [
    e.ctrlKey && 'control',
    e.metaKey && 'meta',
    e.shiftKey && 'shift',
    e.altKey && 'alt',
    e.key.toLowerCase(),
  ].filter(Boolean);
  return actions.find((action) => {
    if (action.disabled || !action.shortcut) return false;
    const keys = action.shortcut.toLowerCase().split('+');
    return keys.length === actual.length && keys.every((key) => actual.includes(key));
  });
}
function Caption(p: { action: Action }) {
  return (
    <>
      {p.action.icon}
      <span>{p.action.label}</span>{' '}
      {p.action.shortcut && (
        <span class={m.hint}>
          <For each={p.action.shortcut.split('+')}>
            {(key, index) => (
              <>
                {index() > 0 && ' '}
                <KeyboardKey>{key === 'Control' ? 'Ctrl' : key}</KeyboardKey>
              </>
            )}
          </For>
        </span>
      )}
    </>
  );
}
export function MenuActions(
  p: MenuButtonProps & {
    contextAnchor?: MenuAnchor;
    context?: 'target' | 'anchor';
    children?: JSX.Element;
    bar?: boolean;
    dial?: boolean;
    tab?: number;
    point?: () => void;
  },
) {
  const [open, set] = disclosure(p),
    [triggerElement, ref] = createSignal<HTMLElement>(),
    [fromEnd, setFromEnd] = createSignal(false),
    [point, place] = createSignal<{ x: number; y: number }>();
  const anchor = () => p.contextAnchor?.element ?? triggerElement();
  const id = 'iu-menu-' + createUniqueId();
  const trigger = {
    get 'aria-expanded'() {
      return aria(open() && !p.disabled);
    },
    'aria-controls': id,
    'aria-haspopup': 'menu' as const,
    onKeyDown(e: KeyboardEvent) {
      if (e.isComposing || e.keyCode === 229) return;
      if (
        (p.context && (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))) ||
        (!p.context && ['ArrowDown', 'ArrowUp'].includes(e.key))
      ) {
        e.preventDefault();
        place(undefined);
        setFromEnd(e.key === 'ArrowUp');
        set(true);
      }
    },
  };
  function run(action: Action) {
    if (action.disabled || p.disabled) return;
    const source = anchor();
    set(false);
    source?.focus({ preventScroll: true });
    action.onSelect();
  }
  function key(e: KeyboardEvent & { currentTarget: HTMLElement }) {
    if (e.isComposing || e.keyCode === 229) return;
    const action = shortcut(e, p.actions);
    if (action) {
      e.preventDefault();
      run(action);
      return;
    }
    move(e, e.currentTarget, 'button', 'y');
    if (p.bar && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      const button = anchor();
      const bar = button?.closest<HTMLElement>('[role=menubar]');
      if (bar && button) {
        e.preventDefault();
        e.stopPropagation();
        const buttons = Array.from(bar.querySelectorAll<HTMLElement>(':scope > button:enabled'));
        const offset = (e.key === 'ArrowRight' ? 1 : -1) * (rtl(bar) ? -1 : 1);
        const next = buttons[(buttons.indexOf(button) + offset + buttons.length) % buttons.length];
        if (next && next !== button) {
          set(false);
          next.focus();
          next.click();
        }
      }
    }
    if (e.key === 'Tab') {
      const source = anchor();
      set(false);
      source?.focus();
    }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.length === 1 && e.key !== ' ') {
      const list = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
      const start = list.indexOf(e.target as HTMLButtonElement) + 1;
      [...list.slice(start), ...list.slice(0, start)]
        .find((el) => el.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()))
        ?.focus();
    }
  }
  return (
    <>
      {p.context === 'anchor' ? null : p.context ? (
        <div
          ref={ref}
          {...trigger}
          tabindex={p.disabled ? -1 : 0}
          role="group"
          aria-label={p.label}
          class={m.context}
          onContextMenu={(e) => {
            if (!p.disabled) {
              e.preventDefault();
              place({ x: e.clientX, y: e.clientY });
              set(true);
            }
          }}
        >
          {p.children}
        </div>
      ) : (
        <Button
          ref={ref}
          {...trigger}
          class={p.dial ? s.dial : !p.bar && !p.icon && s.expandTrigger}
          variant={p.dial ? 'primary' : p.bar || p.icon ? 'ghost' : 'secondary'}
          tabindex={p.tab}
          aria-label={p.label}
          padding={p.icon ? 'fit' : 'normal'}
          title={p.dial || p.icon ? p.label : undefined}
          onFocus={() => p.point?.()}
          role={p.bar ? 'menuitem' : undefined}
          disabled={p.disabled}
          onClick={() => {
            setFromEnd(false);
            set(!open());
          }}
        >
          {p.dial ? <Icon icon={add} size="1.25em" /> : (p.icon ?? <span>{p.label}</span>)}
          {!p.bar && !p.dial && !p.icon && <Icon icon={expand} size="1.125em" />}
        </Button>
      )}
      <Floating
        anchor={anchor()}
        dismissOnAnchorPress={!!p.context || !!p.contextAnchor}
        point={p.contextAnchor?.point ?? point()}
        class={[p.dial ? m.shortcuts : m.flyout, p.bar && m.barPanel]}
        placement={p.dial ? 'top-end' : undefined}
        role="menu"
        id={id}
        label={p.label}
        open={open() && !p.disabled}
        close={() => set(false)}
        focus={fromEnd() ? 'last' : true}
      >
        <div class={[s.popupList, p.dial && motion.shortcuts]} onKeyDown={key}>
          <For each={p.actions}>
            {(action, index) => (
              <>
                {index() > 0 && action.separatorBefore && !action.danger && (
                  <div role="separator" class={m.separator} />
                )}
                <button
                  role="menuitem"
                  type="button"
                  class={m.action}
                  data-danger={aria(action.danger)}
                  aria-keyshortcuts={action.shortcut}
                  tabindex={-1}
                  disabled={action.disabled}
                  onClick={() => run(action)}
                >
                  <Caption action={action} />
                </button>
              </>
            )}
          </For>
        </div>
      </Floating>
    </>
  );
}
export function MenuButton(p: MenuButtonProps) {
  return <MenuActions {...p} />;
}
export function ContextMenu(p: ContextMenuProps) {
  if ('anchor' in p) {
    return (
      <MenuActions
        {...p}
        context="anchor"
        contextAnchor={p.anchor}
        open={!!p.anchor}
        onOpenChange={() => p.onClose()}
      />
    );
  }
  return <MenuActions {...p} context="target" />;
}
export type MenubarProps = { label: string; menus: readonly MenuButtonProps[]; density?: Density };
export function Menubar(p: MenubarProps) {
  const [index, setIndex] = createSignal(0);
  const active = () =>
    p.menus[index()] && !p.menus[index()].disabled ? index() : p.menus.findIndex((menu) => !menu.disabled);
  return (
    <div
      class={m.bar}
      data-density={p.density}
      role="menubar"
      aria-label={p.label}
      onKeyDown={(e) => move(e, e.currentTarget, ':scope > button', 'x')}
    >
      <For each={p.menus}>
        {(menu, i) => (
          <MenuActions {...menu} bar point={() => setIndex(i())} tab={i() === active() ? 0 : -1} />
        )}
      </For>
    </div>
  );
}
export type SpeedDialProps = MenuButtonProps;
export function SpeedDial(p: SpeedDialProps) {
  return (
    <div class={m.fab}>
      <MenuActions {...p} dial />
    </div>
  );
}
export type CommandPaletteProps = MenuButtonProps & { placeholder?: string };
export function CommandPalette(p: CommandPaletteProps) {
  const [open, set] = disclosure(p);
  const [query, search] = createSignal('');
  const [cursor, point] = createSignal<Action>();
  const [recent, remember] = createSignal<string[]>([]);
  const id = 'iu-commands-' + createUniqueId();
  const matches = createMemo(() => {
    const term = query().trim().toLowerCase();
    if (term) return p.actions.filter((a) => a.label.toLowerCase().includes(term));
    const history = recent().flatMap((name) => p.actions.filter((a) => a.label === name));
    return [...history, ...p.actions.filter((a) => !history.includes(a))];
  });
  const enabled = () => matches().filter((a) => !a.disabled);
  const current = () => enabled().find((a) => a === cursor()) ?? enabled()[0];
  const activeId = () => current() && id + '-' + matches().indexOf(current());
  let composing = false;
  function change(value: boolean) {
    set(value);
    if (value) {
      search('');
      point(undefined);
      composing = false;
    }
  }
  function run(action?: Action) {
    if (!action || action.disabled || p.disabled) return;
    remember([action.label, ...recent().filter((name) => name !== action.label)].slice(0, 3));
    change(false);
    action.onSelect();
  }
  function key(e: KeyboardEvent) {
    if (composing || e.isComposing || e.keyCode === 229) return;
    const direct = shortcut(e, p.actions);
    if (direct || e.key === 'Enter') {
      e.preventDefault();
      run(direct ?? current());
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const items = enabled();
      if (!items.length) return;
      const next = items.indexOf(current()) + (e.key === 'ArrowDown' ? 1 : -1);
      point(items[(next + items.length) % items.length]);
      onSettled(() => document.getElementById(activeId()!)?.scrollIntoView({ block: 'nearest' }));
    }
  }
  return (
    <Dialog
      class={m.palette}
      title={p.label}
      trigger={
        <>
          <Icon icon={searchIcon} size="1.125em" />
          {p.label}
        </>
      }
      open={open()}
      onOpenChange={change}
      disabled={p.disabled}
    >
      <div class={s.stack}>
        <div class={m.paletteInput}>
          <Icon icon={searchIcon} size="1.25em" />
          <input
            role="combobox"
            type="text"
            aria-label="Find command"
            aria-controls={id}
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={activeId()}
            placeholder={p.placeholder ?? 'Search commands'}
            class={inner}
            autocomplete="off"
            value={query()}
            onKeyDown={key}
            onInput={(e) => {
              search(e.currentTarget.value);
              point(undefined);
            }}
            onCompositionStart={() => {
              composing = true;
            }}
            onCompositionEnd={() => {
              composing = false;
            }}
          />
        </div>
        <div role="listbox" aria-label="Commands" id={id} class={m.results}>
          <For
            each={matches()}
            fallback={
              <span class={m.empty} role="status">
                No commands
              </span>
            }
          >
            {(a, i) => (
              <div
                role="option"
                id={id + '-' + i()}
                aria-keyshortcuts={a.shortcut}
                aria-disabled={aria(a.disabled)}
                data-danger={aria(a.danger)}
                aria-selected={aria(current() === a)}
                class={m.action}
                onPointerDown={(e) => e.preventDefault()}
                onPointerMove={() => {
                  if (!a.disabled) point(a);
                }}
                onClick={() => run(a)}
              >
                <Caption action={a} />
              </div>
            )}
          </For>
        </div>
      </div>
    </Dialog>
  );
}
