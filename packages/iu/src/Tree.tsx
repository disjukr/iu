import { For, createEffect, createSignal, createUniqueId, createMemo } from 'solid-js';
import check from '@iconify-icons/material-symbols/check';
import expandMore from '@iconify-icons/material-symbols/expand-more';
import * as h from './picker.css.js';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import { Icon } from './Icon.js';
import { Input } from './Input.js';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Select, type Selection } from './Select.js';
import { state, aria, toggle, rtl, focusAfter, type Density, type ValueProps, type Option } from './state.js';
import * as s from './primitives.css.js';
export type TreeNode = Option & { children?: readonly TreeNode[] };
export type TreeViewProps = ValueProps<Selection> & {
  label: string;
  density?: Density;
  items: readonly TreeNode[];
  multiple?: boolean;
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (keys: readonly string[]) => void;
  checkable?: boolean;
  /** The full tree is visible by default. Set false to scroll within 22em. */
  autoHeight?: boolean;
};
type Row = {
  node: TreeNode;
  path: readonly TreeNode[];
  level: number;
  parent?: TreeNode;
  size: number;
  pos: number;
};
function flatten(
  items: readonly TreeNode[],
  expanded?: (node: TreeNode) => boolean,
  level = 1,
  path: readonly TreeNode[] = [],
): Row[] {
  return items.flatMap((node, i) => [
    { node, level, path, parent: path.at(-1), size: items.length, pos: i + 1 },
    ...(node.children && (!expanded || expanded(node))
      ? flatten(node.children, expanded, level + 1, [...path, node])
      : []),
  ]);
}
export function TreeView(p: TreeViewProps) {
  const [v, set] = state(p, p.multiple ? [] : ''),
    [cursor, point] = createSignal<string>();
  const [expanded, expand] = state<readonly string[]>(
    {
      get value() {
        return p.expanded;
      },
      get defaultValue() {
        return p.defaultExpanded;
      },
      onValueChange: (k) => p.onExpandedChange?.(k),
    },
    [],
  );
  const rows = createMemo(() => flatten(p.items, (n) => expanded().includes(n.value)));
  const enabled = () => rows().filter((r) => !r.node.disabled);
  const selected = (n: TreeNode) => (typeof v() === 'string' ? v() === n.value : v().includes(n.value));
  const active = () =>
    enabled().find((r) => r.node.value === cursor()) ??
    enabled().find((r) => selected(r.node)) ??
    enabled()[0];
  function choose(node: TreeNode) {
    const keys = v();
    set(p.multiple ? toggle(typeof keys === 'string' ? [] : keys, node.value) : node.value);
  }
  let root: HTMLDivElement;
  let last: Row | undefined;
  // If a controlled expansion hides the focused item, keep its nearest
  // visible parent as the keyboard entry point.
  createEffect(rows, (visible) => {
    if (!last || visible.some((r) => r.node.value === last!.node.value)) return;
    const parent = [...last.path]
      .reverse()
      .find((n) => visible.some((row) => row.node.value === n.value && !row.node.disabled));
    last = undefined;
    point(parent?.value);
    if (root.ownerDocument.activeElement === root.ownerDocument.body)
      focusAfter(() => root.querySelector<HTMLElement>('[tabindex="0"]'));
  });
  function key(e: KeyboardEvent) {
    const row = active();
    if (!row || p.disabled || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const list = enabled(),
      i = list.indexOf(row),
      { node } = row;
    let next: Row | undefined;
    switch (e.key) {
      case 'ArrowDown':
        next = list[i + 1];
        break;
      case 'ArrowUp':
        next = list[i - 1];
        break;
      case 'Home':
        next = list[0];
        break;
      case 'End':
        next = list.at(-1);
        break;
      case ' ':
      case 'Enter':
        choose(node);
        break;
      case rtl(root) ? 'ArrowLeft' : 'ArrowRight':
        if (node.children?.length) {
          if (!expanded().includes(node.value)) expand([...expanded(), node.value]);
          else next = list.find((r) => r.parent === node);
        }
        break;
      case rtl(root) ? 'ArrowRight' : 'ArrowLeft':
        if (expanded().includes(node.value)) expand(toggle(expanded(), node.value));
        else next = list.find((r) => r.node === row.parent);
        break;
      default:
        if (e.key.length !== 1) return;
        next = [...list.slice(i + 1), ...list.slice(0, i + 1)].find((r) =>
          r.node.label.toLowerCase().startsWith(e.key.toLowerCase()),
        );
    }
    e.preventDefault();
    if (next) {
      point(next.node.value);
      focusAfter(() => root.querySelector<HTMLElement>('[tabindex="0"]'));
    }
  }
  return (
    <div
      ref={(el) => {
        root = el;
      }}
      class={[h.tree, p.autoHeight === false && h.bounded]}
      data-density={p.density}
      role="tree"
      aria-label={p.label}
      aria-multiselectable={aria(p.multiple)}
      onKeyDown={key}
    >
      <For each={rows()} keyed={(r) => r.node.value}>
        {(r) => {
          const n = () => r().node,
            branch = () => !!n().children?.length,
            open = () => expanded().includes(n().value);
          return (
            <button
              class={[s.item, h.treeRow]}
              type="button"
              role="treeitem"
              aria-level={r().level}
              aria-setsize={r().size}
              aria-posinset={r().pos}
              aria-selected={p.checkable ? undefined : aria(selected(n()))}
              aria-checked={p.checkable ? aria(selected(n())) : undefined}
              aria-expanded={branch() ? aria(open()) : undefined}
              disabled={p.disabled || n().disabled}
              tabindex={active()?.node.value === n().value ? 0 : -1}
              style={{
                'padding-inline-start': `min(50%, ${(r().level - 1) * 1.375 + 0.125}em)`,
              }}
              onFocus={() => {
                last = r();
                point(n().value);
              }}
              onBlur={(e) => {
                if (e.relatedTarget) last = undefined;
              }}
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                if (branch() && (e.target as HTMLElement).closest('[data-expand]'))
                  expand(toggle(expanded(), n().value));
                else choose(n());
              }}
            >
              <span class={s.treeExpander} data-expand="" aria-hidden="true">
                {branch() && <Icon icon={chevronRight} size="1.25em" />}
              </span>
              {p.checkable && (
                <span aria-hidden="true" class={h.box}>
                  {selected(n()) && <Icon icon={check} />}
                </span>
              )}
              {n().icon}
              {n().label}
              {!p.checkable && selected(n()) && (
                <span class={s.optionMark}>
                  <Icon icon={check} size="1.125em" />
                </span>
              )}
            </button>
          );
        }}
      </For>
    </div>
  );
}
export type TreeSelectProps = TreeViewProps & { placeholder?: string };
export function TreeSelect(p: TreeSelectProps) {
  const [v, set] = state(p, p.multiple ? [] : ''),
    [open, show] = createSignal(false),
    [query, search] = createSignal(''),
    [anchor, ref] = createSignal<HTMLButtonElement>();
  const id = 'iu-tree-' + createUniqueId();
  function filter(nodes: readonly TreeNode[]): TreeNode[] {
    return nodes.flatMap((n) => {
      const children = filter(n.children ?? []);
      return n.label.toLowerCase().includes(query().toLowerCase())
        ? [n]
        : children.length
          ? [{ ...n, children }]
          : [];
    });
  }
  const result = createMemo(() => (query() ? filter(p.items) : p.items));
  const selected = () =>
    flatten(p.items).filter(({ node }) =>
      typeof v() === 'string' ? node.value === v() : v().includes(node.value),
    );
  const label = () =>
    selected()
      .map(({ node, path }) => [...path, node].map((part) => part.label).join(' / '))
      .join(', ');
  const [expanded, expand] = state<readonly string[]>(
    {
      get value() {
        return p.expanded;
      },
      get defaultValue() {
        return p.defaultExpanded;
      },
      onValueChange: (keys) => p.onExpandedChange?.(keys),
    },
    [],
  );
  function close() {
    show(false);
    search('');
  }
  function reveal() {
    if (p.expanded === undefined) {
      const paths = selected().flatMap((row) => row.path.map((parent) => parent.value));
      if (paths.some((value) => !expanded().includes(value))) expand([...new Set([...expanded(), ...paths])]);
    }
    show(true);
  }
  return (
    <div class={h.field} data-density={p.density}>
      <span class={h.label} id={id + '-label'}>
        {p.label}
      </span>
      <Button
        ref={ref}
        variant="ghost"
        padding="custom"
        class={[h.trigger, s.expandTrigger]}
        aria-haspopup="dialog"
        aria-expanded={aria(open())}
        aria-controls={id}
        aria-labelledby={id + '-label ' + id + '-value'}
        disabled={p.disabled}
        onClick={() => (open() ? close() : reveal())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open()) {
            e.preventDefault();
            reveal();
          }
        }}
      >
        <span class={!label() && h.placeholder} id={id + '-value'}>
          {label() || p.placeholder || 'Choose'}
        </span>
        <Icon icon={expandMore} size="1.25em" />
      </Button>
      <Floating
        class={h.treePopup}
        matchWidth
        open={open() && !p.disabled}
        anchor={anchor()}
        id={id}
        label={p.label}
        role="dialog"
        focus
        close={close}
      >
        <Input
          type="search"
          aria-label="Filter"
          placeholder="Filter"
          value={query()}
          onInput={(e) => search(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.isComposing || e.key !== 'ArrowDown') return;
            e.preventDefault();
            e.currentTarget.parentElement
              ?.querySelector<HTMLElement>('[role=treeitem][tabindex="0"]')
              ?.focus();
          }}
        />
        <TreeView
          {...p}
          autoHeight={false}
          items={result()}
          value={v()}
          expanded={query() ? flatten(result()).map((r) => r.node.value) : expanded()}
          onExpandedChange={(keys) => {
            if (!query()) expand(keys);
          }}
          onValueChange={(x) => {
            set(x);
            if (!p.multiple) {
              close();
              anchor()?.focus();
            }
          }}
        />
        {!result().length && (
          <div class={h.empty} role="status">
            No matches
          </div>
        )}
      </Floating>
    </div>
  );
}
export type CascaderProps = ValueProps<readonly string[]> & {
  label: string;
  items: readonly TreeNode[];
  levelLabels?: readonly string[];
};
export function Cascader(p: CascaderProps) {
  const [path, set] = state(p, []);
  const levels = () => {
    const result = [p.items];
    for (const key of path()) {
      const children = result.at(-1)?.find((o) => o.value === key)?.children;
      if (!children?.length) break;
      result.push(children);
    }
    return result;
  };
  const parts = createMemo(() =>
    levels().map((options, i) => options.find((o) => o.value === path()[i])?.label),
  );
  return (
    <div role="group" aria-label={p.label} class={h.field}>
      <div class={s.cascader}>
        <For each={levels()}>
          {(options, i) => (
            <Select
              native
              label={p.levelLabels?.[i()] ?? p.label + ' ' + (i() + 1)}
              options={options}
              disabled={p.disabled}
              value={path()[i()] ?? ''}
              onValueChange={(choice) => set([...path().slice(0, i()), ...(choice ? [String(choice)] : [])])}
            />
          )}
        </For>
      </div>
      {parts().length > 1 && parts().every(Boolean) && (
        <output class={h.path}>
          <For each={parts()}>
            {(part, i) => (
              <>
                {i() > 0 && <Icon icon={chevronRight} />}
                <bdi>{part}</bdi>
              </>
            )}
          </For>
        </output>
      )}
    </div>
  );
}
