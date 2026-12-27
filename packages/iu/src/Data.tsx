import { Checkbox } from './Checkbox.js';
import { createEffect, onSettled, For, createMemo, createSignal, createUniqueId, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import arrowUpward from '@iconify-icons/material-symbols/arrow-upward';
import unfoldMore from '@iconify-icons/material-symbols/unfold-more';
import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { Input } from './Input.js';
import * as d from './data.css.js';
import { Pagination } from './Navigation.js';
import { SearchField } from './Fields.js';
import clear from '@iconify-icons/material-symbols/close';
import { state, clamp, rtl, aria, toggle, focusAfter, type Density, type ValueProps } from './state.js';
import { observeRowHeight } from './measure.js';
import { rowHeights } from './rowHeight.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type TableProps = JSX.IntrinsicElements['table'] & {
  caption?: JSX.Element;
  density?: Density;
  /** Single-line rows with a primary first column. Mark selected rows with data-selected. */
  interactive?: boolean;
};
export function Table(p: TableProps) {
  return (
    <div class={d.tableScroller} data-density={p.density}>
      <table
        {...omit(p, 'class', 'children', 'caption', 'density', 'interactive')}
        class={[d.table, p.interactive && d.interactive, p.class]}
      >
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
  numeric?: boolean;
};
export type DataTableProps<T> = ValueProps<readonly string[]> & {
  label: string;
  density?: Density;
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  selectable?: boolean;
  selectionActions?: (selected: readonly string[]) => JSX.Element;
  filterable?: boolean;
  /** When supplied, the header checkbox acts on the current page. */
  pageSize?: number;
};
export function DataTable<T>(p: DataTableProps<T>) {
  const title = 'iu-table-' + createUniqueId();
  const [selected, set] = state(p, []),
    [filter, search] = createSignal(''),
    [sort, order] = createSignal<{ col: Column<T>; desc: boolean }>();
  const [page, jump] = createSignal(1);
  const matches = createMemo(() => {
    const result = p.rows.filter(
      (row) =>
        !filter().trim() ||
        p.columns.some((c) =>
          String(row[c.key] ?? '')
            .toLowerCase()
            .includes(filter().trim().toLowerCase()),
        ),
    );
    const by = sort();
    if (by)
      result.sort((a, b) => {
        const { key, compare } = by.col;
        const diff = compare
          ? compare(a, b)
          : typeof a[key] === 'number' && typeof b[key] === 'number'
            ? Number(a[key]) - Number(b[key])
            : String(a[key] ?? '').localeCompare(String(b[key] ?? ''), 'en', { numeric: true });
        return by.desc ? -diff : diff;
      });
    return result;
  });
  const limit = () => (p.pageSize && p.pageSize > 0 ? Math.max(1, Math.floor(p.pageSize)) : 0);
  const pages = () => (limit() ? Math.max(1, Math.ceil(matches().length / limit())) : 1);
  const current = () => Math.min(page(), pages());
  const rows = createMemo(() =>
    limit() ? matches().slice((current() - 1) * limit(), current() * limit()) : matches(),
  );
  const checked = createMemo(() => new Set(selected()));
  const offPage = () => selected().length - rows().filter((r) => checked().has(p.rowKey(r))).length;
  const all = () => rows().length > 0 && rows().every((r) => checked().has(p.rowKey(r)));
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
    <div class={s.stack} data-density={p.density}>
      <div class={d.toolbar} data-selectable={p.selectable ? '' : undefined}>
        <strong id={title} class={p.selectable && selected().length > 0 && s.hidden}>
          {p.label}
        </strong>
        {p.selectable && selected().length > 0 && (
          <div class={[d.batch, motion.enter]} role="group" aria-label="Selection actions">
            <span role="status" class={d.count}>
              <span>{selected().length} selected</span>
              {offPage() > 0 && <span class={s.muted}> · {offPage()} hidden</span>}
            </span>
            {p.selectionActions?.(selected())}
            <Button
              variant="ghost"
              padding="fit"
              aria-label="Clear selection"
              title="Clear selection"
              disabled={p.disabled}
              onClick={() => set([])}
            >
              <Icon icon={clear} size="1.125em" />
            </Button>
          </div>
        )}
      </div>
      {p.filterable !== false && (
        <SearchField
          aria-label={'Filter ' + p.label}
          placeholder={'Filter ' + p.label.toLowerCase()}
          disabled={p.disabled}
          value={filter()}
          onValueChange={(v) => {
            search(v);
            jump(1);
          }}
        />
      )}
      <Table aria-labelledby={title}>
        <thead>
          <tr>
            {p.selectable && (
              <th scope="col" style={{ width: '1%' }}>
                <label class={d.selectionTarget}>
                  <Checkbox
                    padding="fit"
                    aria-label="Select all visible rows"
                    disabled={p.disabled || !rows().length}
                    checked={all()}
                    indeterminate={!all() && rows().some((r) => checked().has(p.rowKey(r)))}
                    onChange={(e) => {
                      const input = e.currentTarget;
                      if (p.value !== undefined)
                        onSettled(() => {
                          input.checked = all();
                          input.indeterminate = !all() && rows().some((row) => checked().has(p.rowKey(row)));
                        });
                      const keys = rows().map(p.rowKey);
                      set(
                        all()
                          ? selected().filter((k) => !keys.includes(k))
                          : [...new Set([...selected(), ...keys])],
                      );
                    }}
                  />
                </label>
              </th>
            )}
            <For each={p.columns}>
              {(col) => (
                <th
                  scope="col"
                  data-numeric={col.numeric ? '' : undefined}
                  style={{
                    padding: col.sortable === false ? undefined : 0,
                    width: col.width ? col.width + 'px' : undefined,
                  }}
                  aria-sort={
                    sort()?.col.key === col.key ? (sort()?.desc ? 'descending' : 'ascending') : undefined
                  }
                >
                  {col.sortable === false ? (
                    col.label
                  ) : (
                    <button
                      type="button"
                      class={d.sortButton}
                      disabled={p.disabled}
                      onClick={() => order({ col, desc: sort()?.col.key === col.key && !sort()?.desc })}
                    >
                      {col.label}
                      <Icon icon={sort()?.col.key === col.key ? arrowUpward : unfoldMore} />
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
              <tr class={p.selectable && !p.disabled && d.selectableRow} onClick={(e) => selectRow(e, row)}>
                {p.selectable && (
                  <td>
                    <label class={d.selectionTarget}>
                      <Checkbox
                        padding="fit"
                        disabled={p.disabled}
                        aria-label={'Select ' + p.rowKey(row)}
                        checked={checked().has(p.rowKey(row))}
                        onChange={(e) => {
                          const input = e.currentTarget;
                          set(toggle(selected(), p.rowKey(row)));
                          if (p.value !== undefined)
                            onSettled(() => {
                              input.checked = checked().has(p.rowKey(row));
                            });
                        }}
                      />
                    </label>
                  </td>
                )}
                <For each={p.columns}>
                  {(col) => (
                    <td data-numeric={col.numeric ? '' : undefined}>
                      {col.render ? col.render(row) : String(row[col.key] ?? '—')}
                    </td>
                  )}
                </For>
              </tr>
            )}
          </For>
        </tbody>
      </Table>
      {pages() > 1 && (
        <Pagination
          pages={pages()}
          label={p.label + ' pages'}
          disabled={p.disabled}
          value={current()}
          onValueChange={jump}
        />
      )}
    </div>
  );
}
type WindowProps = { height?: number; rowHeight?: number; overscan?: number; label: string; density?: Density };
export type VirtualizerProps = WindowProps & {
  count: number;
  /** Stable index of the first item. Decrease it when prepending earlier records. */
  firstIndex?: number;
  /** The second argument is the current single-line height, including a rowHeight override. */
  getRowHeight?: (index: number, rowHeight: number) => number;
  children: (index: number) => JSX.Element;
};
function windowed(
  p: WindowProps & Pick<VirtualizerProps, 'firstIndex' | 'getRowHeight'>,
  count: () => number,
  keep?: () => number | undefined,
) {
  const [view, attach] = createSignal<HTMLElement>();
  const [ruler, measureRow] = createSignal<HTMLSpanElement>();
  const measured = observeRowHeight(ruler);
  const height = () => Math.max(1, p.height ?? 320);
  const size = () => Math.max(1, p.rowHeight ?? measured() ?? rowHeights[p.density ?? 'compact']);
  const probe = () => p.rowHeight == null && <span ref={measureRow} aria-hidden="true" class={d.ruler} />;
  // Only the variable-height path needs a prefix sum. The common path is
  // constant-space even for a million rows.
  const layout = createMemo(() => {
    const first = Math.trunc(p.firstIndex ?? 0);
    const length = Math.max(0, Math.floor(count()));
    const step = size();
    const measure = p.getRowHeight;
    const starts = measure ? new Float64Array(length + 1) : undefined;
    if (starts && measure)
      for (let i = 0; i < length; i++) {
        const h = measure(first + i, step);
        starts[i + 1] = starts[i] + (Number.isFinite(h) && h > 0 ? h : step);
      }
    const offset = (index: number) => {
      const i = clamp(index - first, 0, length);
      return starts ? starts[i] : i * step;
    };
    function indexAt(y: number) {
      if (!starts) return first + Math.floor(y / step);
      let lo = 0,
        hi = length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        if (starts[mid + 1] <= y) lo = mid + 1;
        else hi = mid;
      }
      return first + lo;
    }
    return { first, end: first + length, step, offset, indexAt, total: offset(first + length) };
  });
  // Keep the same point within the visible item when earlier rows are
  // inserted or a density change resizes both single and multi-line items.
  const [anchor, setAnchor] = createSignal<{ index: number; fraction: number; step: number; bottom: boolean }>();
  function scroll(y: number) {
    const l = layout(),
      index = l.indexAt(Math.max(0, y)),
      el = view();
    setAnchor({
      index,
      fraction: (Math.max(0, y) - l.offset(index)) / (l.offset(index + 1) - l.offset(index) || 1),
      step: l.step,
      bottom: !!el && y > 0 && el.scrollHeight - el.clientHeight - y <= 1,
    });
  }
  const position = () => {
    const l = layout(),
      a = anchor();
    if (!a) return 0;
    const top = l.offset(a.index);
    return clamp(top + a.fraction * (l.offset(a.index + 1) - top), 0, l.total);
  };
  function restore(el: HTMLElement) {
    const a = anchor();
    // Switching density at the bottom should keep the last row visible.
    el.scrollTop = a?.bottom && a.step !== size() ? el.scrollHeight : position();
    scroll(el.scrollTop);
  }
  const indices = createMemo(() => {
    const l = layout(),
      pos = position();
    const extra = Math.max(0, Math.floor(p.overscan ?? 3));
    const first = Math.max(l.first, l.indexAt(pos) - extra);
    const bottom = pos + height(),
      end = l.indexAt(bottom);
    const last = Math.min(l.end, end + (l.offset(end) < bottom ? 1 : 0) + extra);
    const result = Array.from({ length: last - first }, (_, i) => first + i);
    const pinned = keep?.();
    if (pinned != null && pinned >= l.first && pinned < l.end) {
      if (pinned < first) result.unshift(pinned);
      else if (pinned >= last) result.push(pinned);
    }
    return result;
  });
  return { height, size, indices, scroll, layout, restore, attach, probe };
}
export function Virtualizer(p: VirtualizerProps) {
  const [focused, pin] = createSignal<number>();
  const w = windowed(p, () => p.count, focused);
  let root: HTMLDivElement;
  createEffect(w.layout, (_, previous) => {
    if (previous) w.restore(root);
    else w.scroll(root.scrollTop);
  });
  return (
    <div
      ref={(el) => {
        root = el;
        w.attach(el);
      }}
      tabindex={0}
      role="list"
      data-density={p.density}
      aria-label={p.label}
      class={d.viewport}
      style={{ height: w.height() + 'px' }}
      onScroll={(e) => w.scroll(e.currentTarget.scrollTop)}
    >
      <div style={{ height: w.layout().total + 'px', position: 'relative' }}>
        <For each={w.indices()}>
          {(i) => (
            <div
              role="listitem"
              aria-setsize={p.count}
              aria-posinset={i - w.layout().first + 1}
              onFocusIn={() => pin(i)}
              onFocusOut={() => pin(undefined)}
              style={{
                position: 'absolute',
                top: w.layout().offset(i) + 'px',
                width: '100%',
                height: w.layout().offset(i + 1) - w.layout().offset(i) + 'px',
              }}
            >
              {p.children(i)}
            </div>
          )}
        </For>
      </div>
      {w.probe()}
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
  const [active, select] = createSignal([0, 0]),
    [editing, edit] = createSignal(false),
    [widths, resize] = createSignal<Record<string, number>>({});
  const [pinned, pin] = createSignal<number>();
  const w = windowed(
    p,
    () => p.rows.length,
    () => (editing() ? active()[0] : pinned()),
  );
  let root: HTMLDivElement;
  createEffect(w.size, (_, previous) => {
    if (previous) w.restore(root);
    else w.scroll(root.scrollTop);
  });
  const width = (c: Column<T>) => widths()[c.key] ?? c.width ?? 150;
  // Let the first untouched track fill the remainder. A resized track stays
  // at the user's explicit width even as the viewport changes.
  const layout = createMemo(() => {
    const flexible = p.columns.find((c) => widths()[c.key] === undefined);
    return p.columns.map((c) => (c === flexible ? `minmax(${width(c)}px, 1fr)` : width(c) + 'px')).join(' ');
  });
  const contentWidth = createMemo(() => p.columns.reduce((sum, col) => sum + width(col), 0) + 'px');
  function adjust(c: Column<T>, n: number) {
    n = clamp(n, 72, 1200);
    resize((v) => ({ ...v, [c.key]: n }));
    p.onResize?.(c.key, n);
  }
  function go(i: number, j: number) {
    if (!p.rows.length || !p.columns.length) return;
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
      case 'PageDown':
        go(i + Math.max(1, Math.floor(root.clientHeight / w.size()) - 1), j);
        break;
      case 'PageUp':
        go(i - Math.max(1, Math.floor(root.clientHeight / w.size()) - 1), j);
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
      data-density={p.density}
      aria-label={p.label}
      aria-rowcount={p.rows.length + 1}
      aria-colcount={p.columns.length}
      ref={(el) => {
        root = el;
        w.attach(el);
      }}
      class={d.viewport}
      style={{ height: w.height() + 'px', 'scroll-padding-block-start': w.size() + 'px' }}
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
          width: '100%',
          'min-width': contentWidth(),
        }}
      >
        <For each={p.columns}>
          {(c) => {
            let x = 0,
              start = 0;
            return (
              <div role="columnheader" class={d.header} data-numeric={c.numeric ? '' : undefined}>
                <span>{c.label}</span>
                <span
                  role="separator"
                  tabindex={p.disabled ? -1 : 0}
                  aria-label={'Resize ' + c.label}
                  aria-orientation="vertical"
                  aria-valuemin={72}
                  aria-valuemax={1200}
                  aria-valuenow={width(c)}
                  aria-disabled={aria(p.disabled)}
                  class={d.resize}
                  onPointerDown={(e) => {
                    if (!p.disabled) {
                      e.preventDefault();
                      x = e.clientX;
                      start = e.currentTarget.parentElement?.offsetWidth ?? width(c);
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
                      adjust(
                        c,
                        (e.currentTarget.parentElement?.offsetWidth ?? width(c)) +
                          (e.key === 'ArrowRight' ? 10 : -10) * (rtl(root) ? -1 : 1),
                      );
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
              onFocusIn={() => pin(i)}
              onFocusOut={() => pin(undefined)}
              style={{
                display: 'grid',
                'grid-template-columns': layout(),
                position: 'absolute',
                width: '100%',
                'min-width': contentWidth(),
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
                      data-numeric={c.numeric ? '' : undefined}
                      class={d.cell}
                      tabindex={
                        here() || (!w.indices().includes(active()[0]) && w.indices()[0] === i && j() === 0)
                          ? 0
                          : -1
                      }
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
                        <span>{text()}</span>
                      )}
                    </div>
                  );
                }}
              </For>
            </div>
          )}
        </For>
      </div>
      {w.probe()}
    </div>
  );
}
