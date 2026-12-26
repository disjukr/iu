import { For, createSignal, createUniqueId, createMemo } from 'solid-js';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import { Icon } from './Icon.js';
import { Input } from './Input.js';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { Select, type Selection } from './Select.js';
import { state, aria, toggle, rtl, focusAfter, type ValueProps, type Option } from './state.js';
import * as s from './primitives.css.js';
export type TreeNode = Option & { children?: readonly TreeNode[] };
export type TreeViewProps = ValueProps<Selection> & {
  label: string;
  items: readonly TreeNode[];
  multiple?: boolean;
  expanded?: readonly string[];
  defaultExpanded?: readonly string[];
  onExpandedChange?: (keys: readonly string[]) => void;
  checkable?: boolean;
};
type Row = { node: TreeNode; level: number; parent?: TreeNode; size: number; pos: number };
function flatten(
  items: readonly TreeNode[],
  expanded?: (node: TreeNode) => boolean,
  level = 1,
  parent?: TreeNode,
): Row[] {
  return items.flatMap((node, i) => [
    { node, level, parent, size: items.length, pos: i + 1 },
    ...(node.children && (!expanded || expanded(node))
      ? flatten(node.children, expanded, level + 1, node)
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
      defaultValue: p.defaultExpanded,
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
  function key(e: KeyboardEvent) {
    const row = active();
    if (!row || p.disabled) return;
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
      class={s.stack}
      role="tree"
      style={{ gap: '.125em' }}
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
              class={s.item}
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
                'padding-inline-start': (r().level - 1) * 1.5 + 0.25 + 'em',
                'padding-block': '.25em',
              }}
              onFocus={() => point(n().value)}
              onClick={(e) => {
                if (branch() && (e.target as HTMLElement).closest('[data-expand]'))
                  expand(toggle(expanded(), n().value));
                else choose(n());
              }}
            >
              <span class={s.treeExpander} data-expand="" aria-hidden="true">
                {branch() && <Icon icon={chevronRight} />}
              </span>
              {n().icon}
              {n().label}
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
  const label = () =>
    flatten(p.items)
      .filter(({ node }) => (typeof v() === 'string' ? node.value === v() : v().includes(node.value)))
      .map((r) => r.node.label)
      .join(', ');
  return (
    <>
      <Button
        ref={ref}
        aria-haspopup="dialog"
        aria-expanded={aria(open())}
        aria-controls={id}
        disabled={p.disabled}
        onClick={() => show(!open())}
      >
        {p.label} {label() || p.placeholder}
      </Button>
      <Floating
        open={open() && !p.disabled}
        anchor={anchor()}
        id={id}
        label={p.label}
        role="dialog"
        focus
        close={() => show(false)}
      >
        <Input type="search" label="Filter" value={query()} onInput={(e) => search(e.currentTarget.value)} />
        <TreeView
          {...p}
          items={result()}
          value={v()}
          expanded={query() ? flatten(result()).map((r) => r.node.value) : p.expanded}
          onValueChange={(x) => {
            set(x);
            if (!p.multiple) {
              show(false);
              anchor()?.focus();
            }
          }}
        />
        {!result().length && <div role="status">No matches</div>}
      </Floating>
    </>
  );
}
export type CascaderProps = ValueProps<readonly string[]> & { label: string; items: readonly TreeNode[] };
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
  return (
    <div class={s.cascader}>
      <For each={levels()}>
        {(options, i) => (
          <Select
            native
            label={p.label + ' ' + (i() + 1)}
            options={options}
            disabled={p.disabled}
            value={path()[i()] ?? ''}
            onValueChange={(choice) => set([...path().slice(0, i()), ...(choice ? [String(choice)] : [])])}
          />
        )}
      </For>
    </div>
  );
}
