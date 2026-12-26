import { Checkbox } from './Checkbox.js';
import { onSettled, For, createMemo, createSignal, createUniqueId, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import arrowDownward from '@iconify-icons/material-symbols/arrow-downward';
import arrowUpward from '@iconify-icons/material-symbols/arrow-upward';
import unfoldMore from '@iconify-icons/material-symbols/unfold-more';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { Input } from './Input.js';
import { focusRing } from './root.css.js';
import { state, clamp, rtl, aria, toggle, focusAfter, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
export type TableProps = JSX.IntrinsicElements['table'] & { caption?: JSX.Element };
export function Table(p: TableProps) {
  return (
    <div class={s.scroller}>
      <table {...omit(p, 'class', 'children', 'caption')} class={[s.table, p.class]}>
        {p.caption && <caption>{p.caption}</caption>}
        {p.children}
      </table>
    </div>
  );
}
export type Column<T> = {
  key: keyof T & string;
  label: string;
  render?: (row: T) => JSX.Element;
  compare?: (a: T, b: T) => number;
  sortable?: boolean;
  width?: number;
  editable?: boolean;
};
export type DataTableProps<T> = ValueProps<readonly string[]> & {
  label: string;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  selectionActions?: (selected: readonly string[]) => JSX.Element;
  filterable?: boolean;
};
export function DataTable<T>(p: DataTableProps<T>) {
  const title = 'iu-table-' + createUniqueId();
  const [selected, set] = state(p, []),
    [filter, search] = createSignal(''),
    [sort, order] = createSignal<{ col: Column<T>; desc: boolean }>();
  const rows = createMemo(() => {
    const result = p.rows.filter(
      (row) =>
        !filter() ||
        p.columns.some((c) =>
          String(row[c.key] ?? '')
            .toLowerCase()
            .includes(filter().toLowerCase()),
        ),
    );
    const by = sort();
    if (by)
      result.sort((a, b) => {
        const { key, compare } = by.col;
        const diff = compare
          ? compare(a, b)
          : String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'en', { numeric: true });
        return by.desc ? -diff : diff;
      });
    return result;
  });
  const all = () => rows().length > 0 && rows().every((r) => selected().includes(p.rowKey(r)));
  function selectRow(event: MouseEvent & { currentTarget: HTMLTableRowElement; target: Element }, item: T) {
    const row = event.currentTarget;
    if (!p.selectable || p.disabled || event.defaultPrevented) return;
    const control = event.target.closest(
      'a, button, input, label, select, textarea, summary, [contenteditable], [tabindex], [role]',
    );
    if (control && row.contains(control)) return;
    const selection = row.ownerDocument.getSelection();
    if (selection && !selection.isCollapsed && selection.containsNode(row, true)) return;
    row
      .querySelector<HTMLInputElement>('td:first-child input[type=checkbox]')
      ?.focus({ preventScroll: true });
    set(toggle(selected(), p.rowKey(item)));
  }
  return (
    <div class={s.stack}>
      <div
        class={s.row}
        style={{ 'justify-content': 'space-between', 'min-block-size': p.selectable ? '2em' : undefined }}
      >
        <strong id={title}>{p.label}</strong>
        {p.selectable && selected().length > 0 && (
          <div class={s.row} role="group" aria-label="Selection actions">
            <span role="status" class={s.muted} dir="auto">
              {selected().length} selected
            </span>
            {p.selectionActions?.(selected())}
            <Button padding="fit" aria-label="Clear selection" disabled={p.disabled} onClick={() => set([])}>
              Clear
            </Button>
          </div>
        )}
      </div>
      {p.filterable !== false && (
        <Input
          label="Filter"
          type="search"
          disabled={p.disabled}
          value={filter()}
          onInput={(e) => search(e.currentTarget.value)}
        />
      )}
      <Table aria-labelledby={title}>
        <thead>
          <tr>
            {p.selectable && (
              <th scope="col" style={{ width: '1%' }}>
                <Checkbox
                  padding="fit"
                  aria-label="Select all visible rows"
                  disabled={p.disabled || !rows().length}
                  checked={all()}
                  indeterminate={!all() && rows().some((r) => selected().includes(p.rowKey(r)))}
                  onChange={(e) => {
                    const input = e.currentTarget;
                    if (p.value !== undefined)
                      onSettled(() => {
                        input.checked = all();
                        input.indeterminate =
                          !all() && rows().some((row) => selected().includes(p.rowKey(row)));
                      });
                    const keys = rows().map(p.rowKey);
                    set(
                      all()
                        ? selected().filter((k) => !keys.includes(k))
                        : [...new Set([...selected(), ...keys])],
                    );
                  }}
                />
              </th>
            )}
            <For each={p.columns}>
              {(col) => (
                <th
                  scope="col"
                  style={{ padding: col.sortable === false ? undefined : 0 }}
                  aria-sort={
                    sort()?.col.key === col.key ? (sort()?.desc ? 'descending' : 'ascending') : undefined
                  }
                >
                  {col.sortable === false ? (
                    col.label
                  ) : (
                    <button
                      type="button"
                      class={s.sortButton}
                      disabled={p.disabled}
                      onClick={() => order({ col, desc: sort()?.col.key === col.key && !sort()?.desc })}
                    >
                      {col.label}
                      <Icon
                        icon={
                          sort()?.col.key === col.key
                            ? sort()?.desc
                              ? arrowDownward
                              : arrowUpward
                            : unfoldMore
                        }
                      />
                    </button>
                  )}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For
            each={rows()}
            fallback={
              <tr>
                <td colspan={p.columns.length + Number(!!p.selectable)}>No results</td>
              </tr>
            }
          >
            {(row) => (
              <tr class={p.selectable && !p.disabled && s.selectableRow} onClick={(e) => selectRow(e, row)}>
                {p.selectable && (
                  <td>
                    <Checkbox
                      padding="fit"
                      disabled={p.disabled}
                      aria-label={'Select ' + p.rowKey(row)}
                      checked={selected().includes(p.rowKey(row))}
                      onChange={(e) => {
                        const input = e.currentTarget;
                        set(toggle(selected(), p.rowKey(row)));
                        if (p.value !== undefined)
                          onSettled(() => {
                            input.checked = selected().includes(p.rowKey(row));
                          });
                      }}
                    />
                  </td>
                )}
                <For each={p.columns}>
                  {(col) => <td>{col.render ? col.render(row) : String(row[col.key] ?? '')}</td>}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </Table>
    </div>
  );
}
type WindowProps = { height?: number; rowHeight?: number; overscan?: number; label: string };
export type VirtualizerProps = WindowProps & { count: number; children: (index: number) => JSX.Element };
function windowed(p: WindowProps, count: () => number) {
  const [top, scroll] = createSignal(0);
  const height = () => Math.max(1, p.height ?? 320),
    size = () => Math.max(1, p.rowHeight ?? 44);
  const indices = createMemo(() => {
    const extra = Math.max(0, p.overscan ?? 3),
      pos = Math.min(top(), Math.max(0, count() * size() - height()));
    const first = Math.max(0, Math.floor(pos / size()) - extra),
      last = Math.min(count(), Math.ceil((pos + height()) / size()) + extra);
    return Array.from({ length: last - first }, (_, i) => i + first);
  });
  return { height, size, indices, scroll };
}
export function Virtualizer(p: VirtualizerProps) {
  const w = windowed(p, () => p.count);
  return (
    <div
      tabindex={0}
      role="list"
      aria-label={p.label}
      class={s.scroller}
      style={{ height: w.height() + 'px' }}
      onScroll={(e) => w.scroll(e.currentTarget.scrollTop)}
    >
      <div style={{ height: p.count * w.size() + 'px', position: 'relative' }}>
        <For each={w.indices()}>
          {(i) => (
            <div
              role="listitem"
              aria-setsize={p.count}
              aria-posinset={i + 1}
              style={{
                position: 'absolute',
                top: i * w.size() + 'px',
                width: '100%',
                height: w.size() + 'px',
              }}
            >
              {p.children(i)}
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
export type DataGridProps<T> = WindowProps & {
  rows: readonly T[];
  columns: readonly Column<T>[];
  onEdit?: (row: number, key: keyof T & string, value: string) => void;
  onResize?: (key: string, width: number) => void;
  disabled?: boolean;
};
export function DataGrid<T>(p: DataGridProps<T>) {
  const w = windowed(p, () => p.rows.length);
  const [active, select] = createSignal([0, 0]),
    [editing, edit] = createSignal(false),
    [widths, resize] = createSignal<Record<string, number>>({});
  let root: HTMLDivElement;
  const width = (c: Column<T>) => widths()[c.key] ?? c.width ?? 150;
  const layout = () => p.columns.map((c) => width(c) + 'px').join(' ');
  function adjust(c: Column<T>, n: number) {
    n = clamp(n, 72, 1200);
    resize((v) => ({ ...v, [c.key]: n }));
    p.onResize?.(c.key, n);
  }
  function go(i: number, j: number) {
    i = clamp(i, 0, p.rows.length - 1);
    j = clamp(j, 0, p.columns.length - 1);
    select([i, j]);
    edit(false);
    if (i * w.size() < root.scrollTop) root.scrollTop = i * w.size();
    else if ((i + 2) * w.size() > root.scrollTop + root.clientHeight)
      root.scrollTop = (i + 2) * w.size() - root.clientHeight;
    w.scroll(root.scrollTop);
    focusAfter(() => root.querySelector<HTMLElement>(`[data-cell="${i}-${j}"]`));
  }
  function key(e: KeyboardEvent, i: number, j: number) {
    if (e.isComposing || e.target instanceof HTMLInputElement) return;
    switch (e.key) {
      case 'ArrowUp':
        go(i - 1, j);
        break;
      case 'ArrowDown':
        go(i + 1, j);
        break;
      case 'ArrowLeft':
        go(i, j + (rtl(root) ? 1 : -1));
        break;
      case 'ArrowRight':
        go(i, j + (rtl(root) ? -1 : 1));
        break;
      case 'Home':
        go(e.ctrlKey ? 0 : i, 0);
        break;
      case 'End':
        go(e.ctrlKey ? p.rows.length - 1 : i, p.columns.length - 1);
        break;
      case 'Enter':
      case 'F2':
        if (p.onEdit && p.columns[j].editable !== false && !p.disabled) edit(true);
        break;
      default:
        return;
    }
    e.preventDefault();
  }
  return (
    <div
      role="grid"
      aria-label={p.label}
      aria-rowcount={p.rows.length + 1}
      aria-colcount={p.columns.length}
      ref={(el) => {
        root = el;
      }}
      class={s.scroller}
      style={{ height: w.height() + 'px' }}
      onScroll={(e) => w.scroll(e.currentTarget.scrollTop)}
    >
      <div
        role="row"
        aria-rowindex={1}
        style={{
          display: 'grid',
          'grid-template-columns': layout(),
          position: 'sticky',
          top: 0,
          'z-index': 1,
          height: w.size() + 'px',
          width: 'max-content',
        }}
      >
        <For each={p.columns}>
          {(c) => {
            let x = 0,
              start = 0;
            return (
              <div
                role="columnheader"
                class={s.panel}
                style={{
                  display: 'flex',
                  padding: '.4em',
                  'justify-content': 'space-between',
                  'backdrop-filter': 'blur(12px)',
                  'border-radius': 0,
                }}
              >
                {c.label}
                <span
                  role="separator"
                  tabindex={p.disabled ? -1 : 0}
                  aria-label={'Resize ' + c.label}
                  aria-orientation="vertical"
                  aria-valuemin={72}
                  aria-valuemax={1200}
                  aria-valuenow={width(c)}
                  class={focusRing}
                  style={{ cursor: 'col-resize', width: '.75em', background: s.tint, 'touch-action': 'none' }}
                  onPointerDown={(e) => {
                    if (!p.disabled) {
                      x = e.clientX;
                      start = width(c);
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }
                  }}
                  onPointerMove={(e) => {
                    if (e.currentTarget.hasPointerCapture(e.pointerId))
                      adjust(c, start + (e.clientX - x) * (rtl(root) ? -1 : 1));
                  }}
                  onKeyDown={(e) => {
                    if (!p.disabled && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
                      e.preventDefault();
                      adjust(c, width(c) + (e.key === 'ArrowRight' ? 10 : -10) * (rtl(root) ? -1 : 1));
                    }
                  }}
                />
              </div>
            );
          }}
        </For>
      </div>
      <div role="rowgroup" style={{ height: p.rows.length * w.size() + 'px', position: 'relative' }}>
        <For each={w.indices()}>
          {(i) => (
            <div
              role="row"
              aria-rowindex={i + 2}
              style={{
                display: 'grid',
                'grid-template-columns': layout(),
                position: 'absolute',
                top: i * w.size() + 'px',
                height: w.size() + 'px',
              }}
            >
              <For each={p.columns}>
                {(c, j) => {
                  const here = () => active()[0] === i && active()[1] === j();
                  const text = () => String(p.rows[i]?.[c.key] ?? '');
                  return (
                    <div
                      role="gridcell"
                      aria-readonly={aria(!p.onEdit || c.editable === false || p.disabled)}
                      data-cell={i + '-' + j()}
                      class={focusRing}
                      tabindex={
                        here() || (!w.indices().includes(active()[0]) && w.indices()[0] === i && j() === 0)
                          ? 0
                          : -1
                      }
                      style={{
                        padding: '.4em',
                        overflow: 'hidden',
                        'white-space': 'nowrap',
                        'text-overflow': 'ellipsis',
                        'border-block-end': s.line,
                        background: here() ? s.tint : undefined,
                      }}
                      onFocus={() => select([i, j()])}
                      onKeyDown={(e) => key(e, i, j())}
                      onDblClick={() => {
                        if (p.onEdit && c.editable !== false && !p.disabled) {
                          select([i, j()]);
                          edit(true);
                        }
                      }}
                    >
                      {here() && editing() ? (
                        <Input
                          aria-label={c.label}
                          padding="fit"
                          ref={(el) => focusAfter(() => el)}
                          value={text()}
                          onBlur={() => edit(false)}
                          onKeyDown={(e) => {
                            if (!e.isComposing && ['Escape', 'Enter'].includes(e.key)) {
                              e.stopPropagation();
                              e.preventDefault();
                              if (e.key === 'Enter') p.onEdit?.(i, c.key, e.currentTarget.value);
                              go(i, j());
                            }
                          }}
                        />
                      ) : c.render ? (
                        c.render(p.rows[i])
                      ) : (
                        text()
                      )}
                    </div>
                  );
                }}
              </For>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
