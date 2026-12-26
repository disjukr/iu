import { onSettled, createSignal, createUniqueId, For, createMemo } from 'solid-js';
import check from '@iconify-icons/material-symbols/check';
import expandMore from '@iconify-icons/material-symbols/expand-more';
import { Icon } from './Icon.js';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Input } from './Input.js';
import { state, aria, toggle, rtl, type ValueProps, type Option } from './state.js';
import * as s from './primitives.css.js';
import { focusRing } from './root.css.js';
export type Selection = string | readonly string[];
export type ListboxProps = ValueProps<Selection> & {
  label: string;
  options: readonly Option[];
  multiple?: boolean;
  name?: string;
  required?: boolean;
};
export type SelectProps = ListboxProps & { native?: boolean; placeholder?: string };
export type ComboboxProps = SelectProps & {
  onQueryChange?: (value: string) => void;
  filter?: (option: Option, query: string) => boolean;
};
export type GridListProps = ListboxProps & { columns?: number };
type FocusOption = (value: string) => void;
type PickerProps = ComboboxProps & {
  mode: 'list' | 'combo' | 'select' | 'grid';
  columns?: number;
  registerFocus?: (focus: FocusOption) => void;
};
function Picker(p: PickerProps) {
  const [value, set] = state(p, p.multiple ? [] : ''),
    [query, write] = createSignal(''),
    [open, show] = createSignal(false);
  const [anchor, ref] = createSignal<HTMLElement>(),
    [cursor, point] = createSignal<string>();
  const id = 'iu-list-' + createUniqueId();
  const grid = p.mode === 'grid',
    combo = p.mode === 'combo',
    popup = combo || p.mode === 'select';
  const cols = () => (grid ? Math.max(1, p.columns ?? 3) : 1);
  const values = () => {
    const v = value();
    return typeof v === 'string' ? (v ? [v] : []) : v;
  };
  const labels = () =>
    p.options
      .filter((o) => values().includes(o.value))
      .map((o) => o.label)
      .join(', ');
  const options = createMemo(() =>
    combo && query()
      ? p.options.filter((o) =>
          p.filter ? p.filter(o, query()) : o.label.toLowerCase().includes(query().toLowerCase()),
        )
      : p.options,
  );
  const enabled = createMemo(() => options().filter((o) => !o.disabled));
  const current = createMemo(
    () =>
      enabled().find((o) => o.value === cursor()) ??
      enabled().find((o) => values().includes(o.value)) ??
      enabled()[0],
  );
  const activeId = () => (current() ? id + '-' + options().indexOf(current()) : undefined);
  function search(q: string) {
    write(q);
    p.onQueryChange?.(q);
  }
  function close() {
    show(false);
    search('');
    point(undefined);
  }
  function choose(o: Option) {
    if (o.disabled || p.disabled) return;
    set(p.multiple ? toggle(values(), o.value) : o.value);
    if (!p.multiple) close();
    else search('');
    if (popup) anchor()?.focus();
  }
  let buffer = '',
    lastKey = 0;
  function key(e: KeyboardEvent) {
    if (p.disabled || e.isComposing) return;
    if (e.key === 'Tab') {
      if (popup) close();
      return;
    }
    if (e.key === 'Escape' && popup && open()) {
      e.preventDefault();
      close();
      return;
    }
    if (combo && !open() && ['Home', 'End', 'Enter'].includes(e.key)) return;
    const all = enabled(),
      index = all.indexOf(current());
    let next = index;
    if (e.key === 'Enter' || (!combo && e.key === ' ')) {
      e.preventDefault();
      if (popup && !open()) show(true);
      else if (current()) choose(current());
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!popup || open()) next += (e.key === 'ArrowDown' ? 1 : -1) * cols();
      else if (e.key === 'ArrowUp') next = all.length - 1;
    } else if (grid && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      next += (e.key === 'ArrowRight' ? 1 : -1) * (rtl(e.currentTarget as Element) ? -1 : 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = all.length - 1;
    else if (!combo && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      buffer = (Date.now() - lastKey < 650 ? buffer : '') + e.key.toLowerCase();
      lastKey = Date.now();
      next = all.findIndex((o) => o.label.toLowerCase().startsWith(buffer));
      if (next < 0) return;
    } else return;
    e.preventDefault();
    show(true);
    point(all[Math.min(all.length - 1, Math.max(0, next))]?.value);
    focusAfterScroll();
  }
  function focusAfterScroll() {
    requestAnimationFrame(() => {
      const key = activeId();
      if (key) document.getElementById(key)?.scrollIntoView({ block: 'nearest' });
    });
  }
  p.registerFocus?.((value) => {
    point(value);
    anchor()?.focus({ preventScroll: true });
    focusAfterScroll();
  });
  function option(o: Option, i: () => number) {
    return (
      <div
        class={s.option}
        id={id + '-' + i()}
        role={grid ? 'gridcell' : 'option'}
        aria-disabled={aria(o.disabled || p.disabled)}
        aria-selected={aria(values().includes(o.value))}
        data-cursor={current() === o ? 'true' : undefined}
        onPointerDown={(e) => e.preventDefault()}
        onClick={() => {
          if (!p.disabled && !o.disabled) {
            point(o.value);
            choose(o);
          }
        }}
      >
        {o.icon}
        {o.label}
        {!grid && (
          <span class={s.optionMark}>
            <Icon icon={check} />
          </span>
        )}
      </div>
    );
  }
  const list = () =>
    grid ? (
      <For each={Array.from({ length: Math.ceil(options().length / cols()) }, (_, i) => i)}>
        {(r) => (
          <div
            role="row"
            class={s.grid}
            style={{ 'grid-template-columns': `repeat(${cols()},minmax(0,1fr))` }}
          >
            {options()
              .slice(r * cols(), (r + 1) * cols())
              .map((o, i) => option(o, () => r * cols() + i))}
          </div>
        )}
      </For>
    ) : (
      <For each={options()} fallback={<div role="status">No options</div>}>
        {(o, i) => option(o, i)}
      </For>
    );
  const attrs = {
    role: 'combobox' as const,
    'aria-label': p.label,
    'aria-controls': id,
    get 'aria-required'() {
      return aria(p.required);
    },
    get 'aria-expanded'() {
      return aria(open() && !p.disabled);
    },
    get 'aria-activedescendant'() {
      return open() ? activeId() : undefined;
    },
    onKeyDown: key,
  };
  return (
    <div class={s.stack}>
      <span>{p.label}</span>
      {p.native ? (
        <select
          ref={ref}
          class={s.control}
          aria-label={p.label}
          name={p.name}
          required={p.required}
          disabled={p.disabled}
          multiple={p.multiple}
          onChange={(e) => {
            const el = e.currentTarget;
            set(
              p.multiple
                ? Array.from(e.currentTarget.selectedOptions, (o) => o.value)
                : e.currentTarget.value,
            );
            if (p.value !== undefined)
              onSettled(() => {
                for (const option of Array.from(el.options))
                  option.selected = option.value ? values().includes(option.value) : !values().length;
              });
          }}
        >
          {!p.multiple && (
            <option value="" selected={!values().length}>
              {p.placeholder ?? 'Choose'}
            </option>
          )}
          <For each={p.options}>
            {(o) => (
              <option value={o.value} disabled={o.disabled} selected={values().includes(o.value)}>
                {o.label}
              </option>
            )}
          </For>
        </select>
      ) : (
        <>
          {p.required && (
            <input
              class={s.hidden}
              tabindex={-1}
              aria-hidden="true"
              required
              disabled={p.disabled}
              value={values().length ? 'selected' : ''}
              onInvalid={(e) => {
                e.preventDefault();
                anchor()?.focus();
              }}
            />
          )}
          {p.name &&
            values().map((v) => <input type="hidden" name={p.name} disabled={p.disabled} value={v} />)}
          {popup ? (
            <>
              {combo ? (
                <>
                  <Input
                    {...attrs}
                    ref={ref}
                    aria-autocomplete="list"
                    autocomplete="off"
                    placeholder={p.placeholder}
                    disabled={p.disabled}
                    value={open() ? query() : p.multiple ? '' : labels()}
                    onClick={() => show(true)}
                    onInput={(e) => {
                      search(e.currentTarget.value);
                      point(undefined);
                      show(true);
                    }}
                  />
                  {p.multiple && <output>{labels()}</output>}
                </>
              ) : (
                <Button
                  {...attrs}
                  ref={ref}
                  class={s.expandTrigger}
                  disabled={p.disabled}
                  onClick={() => (open() ? close() : show(true))}
                >
                  {labels() || p.placeholder || 'Choose'}
                  <Icon icon={expandMore} />
                </Button>
              )}
              <Floating
                id={id}
                role="listbox"
                label={p.label}
                anchor={anchor()}
                open={open() && !p.disabled}
                close={close}
                multiple={p.multiple}
              >
                <div class={s.popupList}>{list()}</div>
              </Floating>
            </>
          ) : (
            <div
              id={id}
              ref={ref}
              aria-required={aria(p.required)}
              class={[s.popupList, s.panel, !current() && focusRing]}
              role={grid ? 'grid' : 'listbox'}
              tabindex={p.disabled ? -1 : 0}
              aria-label={p.label}
              aria-disabled={aria(p.disabled)}
              aria-multiselectable={aria(p.multiple)}
              aria-activedescendant={activeId()}
              onKeyDown={key}
              onPointerDown={(e) => e.currentTarget.focus()}
            >
              {list()}
            </div>
          )}
        </>
      )}
    </div>
  );
}
export function Listbox(p: ListboxProps) {
  return <Picker {...p} mode="list" />;
}
export function GridList(p: GridListProps) {
  return <Picker {...p} mode="grid" />;
}
export function Select(p: SelectProps) {
  return <Picker {...p} mode="select" />;
}
export function Combobox(p: ComboboxProps) {
  return <Picker {...p} mode="combo" />;
}
export type TransferListProps = ValueProps<readonly string[]> & {
  options: readonly Option[];
  availableLabel?: string;
  chosenLabel?: string;
};
export function TransferList(p: TransferListProps) {
  const [v, set] = state(p, []),
    [available, checkAvailable] = createSignal<readonly string[]>([]),
    [chosen, checkChosen] = createSignal<readonly string[]>([]);
  let focusAvailable: FocusOption, focusChosen: FocusOption;
  function transfer(add: boolean) {
    const keys = add ? available() : chosen();
    set(add ? [...v(), ...keys] : v().filter((key) => !keys.includes(key)));
    // When the action becomes disabled, keep keyboard focus on the moved option.
    onSettled(() => {
      const moved = keys.find((key) => v().includes(key) === add);
      if (moved === undefined) return;
      if (add) {
        checkAvailable([]);
        focusChosen(moved);
      } else {
        checkChosen([]);
        focusAvailable(moved);
      }
    });
  }
  return (
    <div class={s.transfer}>
      <Picker
        mode="list"
        registerFocus={(focus) => {
          focusAvailable = focus;
        }}
        multiple
        label={p.availableLabel ?? 'Available'}
        disabled={p.disabled}
        options={p.options.filter((o) => !v().includes(o.value))}
        value={available()}
        onValueChange={(x) => checkAvailable(typeof x === 'string' ? [x] : x)}
      />
      <div class={s.transferActions}>
        <Button disabled={p.disabled || !available().length} onClick={() => transfer(true)}>
          Add
        </Button>
        <Button disabled={p.disabled || !chosen().length} onClick={() => transfer(false)}>
          Remove
        </Button>
      </div>
      <Picker
        mode="list"
        registerFocus={(focus) => {
          focusChosen = focus;
        }}
        multiple
        label={p.chosenLabel ?? 'Chosen'}
        disabled={p.disabled}
        options={p.options.filter((o) => v().includes(o.value))}
        value={chosen()}
        onValueChange={(x) => checkChosen(typeof x === 'string' ? [x] : x)}
      />
    </div>
  );
}
