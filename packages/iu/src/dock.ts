import { clamp } from './state.js';

export type DockPane = {
  id: string;
  tabs: readonly string[];
  active: string | null;
};
export type DockSplit = {
  id: string;
  direction: 'row' | 'column';
  /** Percentage occupied by the left or top child. */
  ratio: number;
  first: DockNode;
  second: DockNode;
};
export type DockNode = DockPane | DockSplit;
export type DockState = { root: DockNode; focused: string };
export type DockEdge = 'left' | 'right' | 'top' | 'bottom';

type Destination = {
  /** Defaults to the focused pane. */
  target?: string;
  /** Insert before this slot in the original strip. Omit to append. */
  index?: number;
  /** Split the destination instead of inserting into its strip. */
  edge?: DockEdge;
};
export type DockAction =
  | { type: 'focus'; pane: string }
  | { type: 'select'; tab: string }
  | { type: 'close'; tab: string }
  | { type: 'resize'; split: string; ratio: number }
  | ({ type: 'open' | 'move'; tab: string } & Destination)
  | ({ type: 'movePane'; pane: string } & Destination);

export function createDockState(tabs: readonly string[], active?: string): DockState {
  const id = 'pane-1';
  return {
    focused: id,
    root: { id, tabs: [...new Set(tabs)], active: active != null && tabs.includes(active) ? active : tabs[0] ?? null },
  };
}

export function dockPanes(state: DockState): DockPane[] {
  const panes: DockPane[] = [];
  function visit(node: DockNode) {
    if ('tabs' in node) panes.push(node);
    else { visit(node.first); visit(node.second); }
  }
  visit(state.root);
  return panes;
}

/** Validate saved geometry before passing it back to DockLayout. */
export function isDockState(value: unknown): value is DockState {
  if (!value || typeof value !== 'object' || !('root' in value) || !('focused' in value)) return false;
  const nodes = new Set<string>(), tabs = new Set<string>();
  let focused = false;
  function valid(node: unknown): boolean {
    if (!node || typeof node !== 'object' || !('id' in node) || typeof node.id !== 'string' || nodes.has(node.id))
      return false;
    nodes.add(node.id);
    if ('tabs' in node) {
      if (!Array.isArray(node.tabs) || !('active' in node)) return false;
      if (node.id === (value as DockState).focused) focused = true;
      for (const tab of node.tabs) {
        if (typeof tab !== 'string' || tabs.has(tab)) return false;
        tabs.add(tab);
      }
      return node.tabs.length ? node.tabs.includes(node.active) : node === (value as DockState).root && node.active === null;
    }
    return 'direction' in node && (node.direction === 'row' || node.direction === 'column') &&
      'ratio' in node && typeof node.ratio === 'number' && node.ratio > 0 && node.ratio < 100 &&
      'first' in node && 'second' in node && valid(node.first) && valid(node.second);
  }
  return valid(value.root) && focused;
}

function replace(node: DockNode, id: string, change: (node: DockNode) => DockNode | null): DockNode | null {
  if (node.id === id) return change(node);
  if ('tabs' in node) return node;
  const first = replace(node.first, id, change);
  const second = replace(node.second, id, change);
  if (!first || !second) return first ?? second;
  return first === node.first && second === node.second ? node : { ...node, first, second };
}

function unique(root: DockNode, prefix: string) {
  const ids = new Set<string>();
  function visit(node: DockNode) {
    ids.add(node.id);
    if ('first' in node) { visit(node.first); visit(node.second); }
  }
  visit(root);
  let i = 1;
  while (ids.has(prefix + i)) i++;
  return prefix + i;
}

function remove(pane: DockPane, tab: string): DockPane {
  const index = pane.tabs.indexOf(tab);
  const tabs = pane.tabs.filter((id) => id !== tab);
  const active = pane.active === tab ? tabs[index] ?? tabs[index - 1] ?? null : pane.active;
  return { ...pane, tabs, active };
}

/** The same immutable transitions drive drag, keyboard, menu and host actions. */
export function updateDock(state: DockState, action: DockAction): DockState {
  const panes = dockPanes(state);
  const owner = (id: string) => panes.find((pane) => pane.tabs.includes(id));
  const focus = (focused: string, root = state.root): DockState =>
    root === state.root && focused === state.focused ? state : { root, focused };
  if (action.type === 'resize') {
    if (!Number.isFinite(action.ratio)) return state;
    const ratio = clamp(action.ratio, 0.1, 99.9);
    const root = replace(state.root, action.split, (node) =>
      'ratio' in node && node.ratio !== ratio ? { ...node, ratio } : node,
    );
    return focus(state.focused, root!);
  }
  if (action.type === 'focus')
    return panes.some((pane) => pane.id === action.pane) ? focus(action.pane) : state;

  const source = action.type === 'movePane' ? panes.find((pane) => pane.id === action.pane) : owner(action.tab);
  if (action.type === 'select' || (action.type === 'open' && source)) {
    if (!source) return state;
    return focus(source.id, source.active === action.tab ? state.root :
      replace(state.root, source.id, () => ({ ...source, active: action.tab }))!);
  }
  if (action.type === 'close') {
    if (!source) return state;
    const remaining = remove(source, action.tab);
    if (remaining.tabs.length || panes.length === 1)
      return focus(state.focused, replace(state.root, source.id, () => remaining)!);
    const i = panes.indexOf(source);
    const next = state.focused === source.id ? (panes[i + 1] ?? panes[i - 1]).id : state.focused;
    return focus(next, replace(state.root, source.id, () => null)!);
  }

  const target = panes.find((pane) => pane.id === (action.target ?? state.focused));
  if (!target || (!source && action.type !== 'open')) return state;
  const whole = action.type === 'movePane';
  if (source === target && (whole || (action.edge && source.tabs.length === 1))) return state;
  const active = whole ? source!.active : action.tab;
  if (active === null) return state;
  const moved = whole ? source!.tabs : [active];
  let root = state.root;
  let destination = target;
  let index = action.index ?? target.tabs.length;
  if (source) {
    const rest = whole ? null : remove(source, active);
    if (source === target) {
      destination = rest!;
      if (source.tabs.indexOf(active) < index) index--;
    } else {
      root = replace(root, source.id, () => rest?.tabs.length ? rest : null)!;
    }
  }

  if (action.edge && destination.tabs.length) {
    const id = whole ? source!.id : unique(state.root, 'pane-');
    const pane: DockPane = { id, tabs: moved, active };
    const before = action.edge === 'left' || action.edge === 'top';
    const split: DockSplit = {
      id: unique(state.root, 'split-'),
      direction: action.edge === 'left' || action.edge === 'right' ? 'row' : 'column',
      ratio: 50,
      first: before ? pane : destination,
      second: before ? destination : pane,
    };
    return focus(id, replace(root, target.id, () => split)!);
  }
  const tabs = [...destination.tabs];
  tabs.splice(Math.max(0, index), 0, ...moved);
  return focus(target.id, replace(root, target.id, () => ({ ...target, tabs, active }))!);
}
