import { For, createSignal, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';
import add from '@iconify-icons/material-symbols/add';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Icon } from './Icon.js';
import { Dialog } from './Overlays.js';
import { TextField } from './Fields.js';
import { aria, disclosure, move, type Action, type OpenProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type MenuButtonProps = OpenProps & { label: string; actions: readonly Action[] };
export type ContextMenuProps = MenuButtonProps & { children: JSX.Element };
function Actions(
  p: MenuButtonProps & { context?: boolean; children?: JSX.Element; bar?: boolean; dial?: boolean },
) {
  const [open, set] = disclosure(p),
    [anchor, ref] = createSignal<HTMLElement>(),
    [fromEnd, setFromEnd] = createSignal(false),
    [point, place] = createSignal<{ x: number; y: number }>();
  const id = 'iu-menu-' + createUniqueId();
  const trigger = {
    get 'aria-expanded'() {
      return aria(open() && !p.disabled);
    },
    'aria-controls': id,
    'aria-haspopup': 'menu' as const,
    onKeyDown(e: KeyboardEvent) {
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
  function key(e: KeyboardEvent & { currentTarget: HTMLElement }) {
    move(e, e.currentTarget, 'button', 'y');
    if (p.bar && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
      const bar = anchor()?.closest<HTMLElement>('[role=menubar]');
      if (bar) {
        set(false);
        anchor()?.focus();
        anchor()?.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, bubbles: true }));
      }
    }
    if (e.key === 'Tab') {
      set(false);
      anchor()?.focus();
    }
    if (e.key.length === 1 && e.key !== ' ') {
      const list = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
      const start = list.indexOf(e.target as HTMLButtonElement) + 1;
      [...list.slice(start), ...list.slice(0, start)]
        .find((el) => el.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()))
        ?.focus();
    }
  }
  return (
    <>
      {p.context ? (
        <div
          ref={ref}
          {...trigger}
          tabindex={p.disabled ? -1 : 0}
          role="group"
          aria-label={p.label}
          class={s.panel}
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
          class={p.dial && s.dial}
          variant={p.dial ? 'primary' : 'secondary'}
          role={p.bar ? 'menuitem' : undefined}
          disabled={p.disabled}
          onClick={() => {
            setFromEnd(false);
            set(!open());
          }}
        >
          {p.dial && <Icon icon={add} />}
          {p.label}
        </Button>
      )}
      <Floating
        anchor={anchor()}
        point={point()}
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
            {(action) => (
              <button
                role="menuitem"
                type="button"
                class={s.item}
                tabindex={-1}
                disabled={action.disabled}
                onClick={() => {
                  set(false);
                  anchor()?.focus();
                  action.onSelect();
                }}
              >
                {action.icon}
                {action.label}
              </button>
            )}
          </For>
        </div>
      </Floating>
    </>
  );
}
export function MenuButton(p: MenuButtonProps) {
  return <Actions {...p} />;
}
export function ContextMenu(p: ContextMenuProps) {
  return <Actions {...p} context />;
}
export type MenubarProps = { label: string; menus: readonly MenuButtonProps[] };
export function Menubar(p: MenubarProps) {
  return (
    <div
      class={s.row}
      role="menubar"
      aria-label={p.label}
      onKeyDown={(e) => move(e, e.currentTarget, ':scope > button', 'x', true)}
    >
      <For each={p.menus}>{(m) => <Actions {...m} bar />}</For>
    </div>
  );
}
export type SpeedDialProps = MenuButtonProps;
export function SpeedDial(p: SpeedDialProps) {
  return (
    <div style={{ position: 'fixed', 'inset-inline-end': '1em', 'inset-block-end': '1em', 'z-index': 5 }}>
      <Actions {...p} dial />
    </div>
  );
}
export type CommandPaletteProps = MenuButtonProps & { placeholder?: string };
export function CommandPalette(p: CommandPaletteProps) {
  const [open, set] = disclosure(p),
    [query, search] = createSignal('');
  const matches = () =>
    p.actions.filter((a) => a.label.toLocaleLowerCase().includes(query().trim().toLocaleLowerCase()));
  function run(a?: Action) {
    if (a && !a.disabled) {
      set(false);
      search('');
      a.onSelect();
    }
  }
  return (
    <Dialog title={p.label} trigger={p.label} open={open()} onOpenChange={set} disabled={p.disabled}>
      <div
        class={s.stack}
        onKeyDown={(e) => {
          if (e.isComposing) return;
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            run(matches().find((a) => !a.disabled));
          } else move(e, e.currentTarget, 'input,button', 'y');
        }}
      >
        <TextField
          aria-label="Find command"
          placeholder={p.placeholder}
          value={query()}
          onValueChange={search}
        />
        <For each={matches()} fallback={<span role="status">No commands</span>}>
          {(a) => (
            <button type="button" class={s.item} disabled={a.disabled} onClick={() => run(a)}>
              {a.icon}
              {a.label}
            </button>
          )}
        </For>
      </div>
    </Dialog>
  );
}
