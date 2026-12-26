import { createEffect, onSettled, createSignal, createUniqueId, For, createMemo } from 'solid-js';
import searchIcon from '@iconify-icons/material-symbols/search';
import check from '@iconify-icons/material-symbols/check';
import expandMore from '@iconify-icons/material-symbols/expand-more';
import { Icon } from './Icon.js';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Tag } from './Choices.js';
import * as field from './input.css.js';
import * as h from './picker.css.js';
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
  count?: number;
  filterText?: string;
  onFilter?: (query: string) => void;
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
  const [capacity, size] = createSignal(Infinity);
  const cols = () => (grid ? Math.max(1, Math.min(capacity(), Math.floor(p.columns ?? 3))) : 1);
  if (grid)
    createEffect(anchor, (node) => {
      if (!node) return;
      let frame = 0;
      let capacity = 0;
      const observer = new ResizeObserver(([entry]) => {
        const em = parseFloat(getComputedStyle(node).fontSize);
        const next = Math.max(1, Math.floor((entry.contentRect.width + em * .5) / (em * 6.75)));
        if (capacity === next) return;
        capacity = next;
        // Redistributing cells changes the height of the observed grid.
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => { column = undefined; size(next); });
      });
      observer.observe(node);
      return () => { observer.disconnect(); cancelAnimationFrame(frame); };
    });
  let composing = false;
  const [boundary, attach] = createSignal<HTMLDivElement>();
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
    if (q === query()) return;
    write(q);
    p.onQueryChange?.(q);
  }
  function reveal() {
    show(true);
    focusAfterScroll();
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
  // Keep the visual column through short rows and disabled grid cells.
  let column: number | undefined;
  function gridMove(e: KeyboardEvent) {
    if (!grid || !e.key.startsWith('Arrow')) return false;
    const items = options(),
      index = items.indexOf(current());
    if (index < 0) return false;
    e.preventDefault();
    const width = cols();
    const row = Math.floor(index / width);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      column = undefined;
      const dx = (e.key === 'ArrowRight' ? 1 : -1) * (rtl(e.currentTarget as Element) ? -1 : 1);
      for (let i = index + dx; items[i] && Math.floor(i / width) === row; i += dx) {
        if (!items[i].disabled) {
          point(items[i].value);
          break;
        }
      }
    } else {
      const delta = e.key === 'ArrowDown' ? 1 : -1;
      const x = column ?? index % width;
      column = x;
      for (let y = row + delta; y >= 0 && y * width < items.length; y += delta) {
        const candidates = items.slice(y * width, (y + 1) * width);
        const target = candidates
          .map((item, i) => ({ item, dist: Math.abs(i - x) }))
          .filter((entry) => !entry.item.disabled)
          .sort((a, b) => a.dist - b.dist)[0];
        if (target) {
          point(target.item.value);
          break;
        }
      }
    }
    focusAfterScroll();
    return true;
  }
  function key(e: KeyboardEvent) {
    if (p.disabled || composing || e.isComposing || e.keyCode === 229) return;
    if (gridMove(e)) return;
    if (combo && p.multiple && !query() && e.key === 'Backspace' && values().length) {
      e.preventDefault();
      set(values().slice(0, -1));
      return;
    }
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
      if (popup && !open()) reveal();
      else if (current()) choose(current());
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!popup || open()) next += (e.key === 'ArrowDown' ? 1 : -1) * cols();
      else if (e.key === 'ArrowUp') next = all.length - 1;
    } else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = all.length - 1;
    else if (!combo && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      buffer = (Date.now() - lastKey < 650 ? buffer : '') + e.key.toLowerCase();
      lastKey = Date.now();
      next = all.findIndex((o) => o.label.toLowerCase().startsWith(buffer));
      if (next < 0) return;
    } else return;
    e.preventDefault();
    column = undefined;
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
            column = undefined;
            point(o.value);
            choose(o);
          }
        }}
      >
        {o.icon}
        {o.label}
        {(!grid || p.multiple) && (
          <span class={[s.optionMark, grid && h.selected]}>
            <Icon icon={check} size={grid ? '1em' : '1.125em'} />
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
            class={h.tiles}
            style={{ 'grid-template-columns': `repeat(${cols()},minmax(0,1fr))` }}
          >
            {options()
              .slice(r * cols(), (r + 1) * cols())
              .map((o, i) => option(o, () => r * cols() + i))}
          </div>
        )}
      </For>
    ) : (
      <For
        each={options()}
        fallback={
          <div class={h.empty} role="status">
            {query() || p.filterText ? 'No matches' : 'No options'}
          </div>
        }
      >
        {(o, i) => option(o, i)}
      </For>
    );
  const attrs = {
    id: id + '-control',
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
    <div class={h.field}>
      <label class={h.label} for={popup || p.native ? id + '-control' : undefined}>
        {p.label}
        {p.count != null && (
          <span aria-hidden="true" class={h.count}>
            {p.count}
          </span>
        )}
      </label>
      {p.onFilter && (
        <Input
          type="search"
          aria-label={'Filter ' + p.label}
          placeholder="Filter"
          value={p.filterText}
          disabled={p.disabled}
          onInput={(e) => p.onFilter?.(e.currentTarget.value)}
        />
      )}
      {p.native ? (
        <select
          ref={ref}
          class={[s.control, h.native]}
          id={id + '-control'}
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
                <div
                  ref={attach}
                  class={[field.compound, h.combo]}
                  onClick={(e) => {
                    if (!p.disabled && !(e.target as Element).closest('button')) {
                      anchor()?.focus();
                      reveal();
                    }
                  }}
                >
                  {!values().length && <Icon icon={searchIcon} size="1.125em" />}
                  {p.multiple && (
                    <output class={h.tokens}>
                      <For each={p.options.filter((o) => values().includes(o.value))}>
                        {(o) => (
                          <Tag
                            label={o.label}
                            disabled={p.disabled || o.disabled}
                            onRemove={() => {
                              choose(o);
                              anchor()?.focus();
                            }}
                          />
                        )}
                      </For>
                    </output>
                  )}
                  <input
                    {...attrs}
                    ref={ref}
                    class={field.inner}
                    type="text"
                    aria-autocomplete="list"
                    autocomplete="off"
                    placeholder={!p.multiple && labels() ? labels() : p.placeholder}
                    disabled={p.disabled}
                    value={open() ? query() : p.multiple ? '' : labels()}
                    onCompositionStart={() => {
                      composing = true;
                    }}
                    onCompositionEnd={(e) => {
                      composing = false;
                      search(e.currentTarget.value);
                      point(undefined);
                      reveal();
                    }}
                    onInput={(e) => {
                      if (e.isComposing || composing) return;
                      search(e.currentTarget.value);
                      point(undefined);
                      reveal();
                    }}
                  />
                </div>
              ) : (
                <Button
                  {...attrs}
                  ref={ref}
                  variant="ghost"
                  padding="custom"
                  class={[s.expandTrigger, h.trigger]}
                  disabled={p.disabled}
                  onClick={() => (open() ? close() : reveal())}
                >
                  {labels() || <span class={h.placeholder}>{p.placeholder || 'Choose'}</span>}
                  <Icon icon={expandMore} size="1.25em" />
                </Button>
              )}
              <Floating
                id={id}
                role="listbox"
                label={p.label}
                class={h.popup}
                matchWidth
                anchor={anchor()}
                referenceRect={combo ? () => boundary()!.getBoundingClientRect() : undefined}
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
              class={[s.popupList, grid ? h.grid : h.list, !current() && focusRing]}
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
  filterable?: boolean;
};
export function TransferList(p: TransferListProps) {
  const [v, set] = state(p, []),
    [available, checkAvailable] = createSignal<readonly string[]>([]),
    [chosen, checkChosen] = createSignal<readonly string[]>([]);
  const [sourceFilter, filterSource] = createSignal('');
  const [targetFilter, filterTarget] = createSignal('');
  const options = (chosen: boolean, query = '') =>
    p.options.filter(
      (o) => v().includes(o.value) === chosen && o.label.toLowerCase().includes(query.trim().toLowerCase()),
    );
  let focusAvailable: FocusOption, focusChosen: FocusOption;
  function transfer(add: boolean) {
    const keys = (add ? available() : chosen()).filter(
      (key) => v().includes(key) !== add && p.options.some((o) => o.value === key && !o.disabled),
    );
    if (!keys.length) return;
    set(add ? [...v(), ...keys] : v().filter((key) => !keys.includes(key)));
    // When the action becomes disabled, keep keyboard focus on the moved option.
    onSettled(() => {
      const moved = keys.find((key) => v().includes(key) === add);
      if (moved === undefined) return;
      if (add) {
        if (!options(true, targetFilter()).some((o) => o.value === moved)) filterTarget('');
        checkAvailable([]);
        focusChosen(moved);
      } else {
        if (!options(false, sourceFilter()).some((o) => o.value === moved)) filterSource('');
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
        count={options(false).length}
        filterText={sourceFilter()}
        onFilter={p.filterable ? filterSource : undefined}
        options={options(false, p.filterable ? sourceFilter() : '')}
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
        count={options(true).length}
        filterText={targetFilter()}
        onFilter={p.filterable ? filterTarget : undefined}
        options={options(true, p.filterable ? targetFilter() : '')}
        value={chosen()}
        onValueChange={(x) => checkChosen(typeof x === 'string' ? [x] : x)}
      />
    </div>
  );
}
