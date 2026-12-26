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
/** Coordinates are percentages of the workspace, independent of device pixels. */
export type DockBounds = { x: number; y: number; width: number; height: number };
export type DockFloat = DockPane & { bounds: DockBounds };
export type DockState = { root: DockNode; focused: string; floating?: readonly DockFloat[] };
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
  | { type: 'float'; tab: string; bounds?: DockBounds }
  | { type: 'floatPane'; pane: string; bounds?: DockBounds }
  | { type: 'bounds'; pane: string; bounds: DockBounds }
  | { type: 'resize'; split: string; ratio: number }
  | ({ type: 'open' | 'move'; tab: string } & Destination)
  | ({ type: 'movePane'; pane: string } & Destination);

export function createDockState(tabs: readonly string[], active?: string): DockState {
  const id = 'pane-1';
  return {
    focused: id,
    root: {
      id,
      tabs: [...new Set(tabs)],
      active: active != null && tabs.includes(active) ? active : (tabs[0] ?? null),
    },
  };
}

function tiledPanes(root: DockNode): DockPane[] {
  const panes: DockPane[] = [];
  function visit(node: DockNode) {
    if ('tabs' in node) panes.push(node);
    else {
      visit(node.first);
      visit(node.second);
    }
  }
  visit(root);
  return panes;
}

export function dockPanes(state: DockState): DockPane[] {
  return [...tiledPanes(state.root), ...(state.floating ?? [])];
}

function isBounds(value: unknown): value is DockBounds {
  if (typeof value !== 'object' || !value) return false;
  const { x, y, width, height } = value as DockBounds;
  return (
    [x, y, width, height].every(Number.isFinite) &&
    x >= 0 &&
    y >= 0 &&
    width > 0 &&
    height > 0 &&
    x + width <= 100.000001 &&
    y + height <= 100.000001
  );
}

/** Validate saved geometry before passing it back to DockLayout. */
export function isDockState(value: unknown): value is DockState {
  if (!value || typeof value !== 'object' || !('root' in value) || !('focused' in value)) return false;
  const { root, focused: active } = value;
  const nodes = new Set<string>(),
    tabs = new Set<string>();
  let focused = false;
  function valid(node: unknown): boolean {
    if (
      !node ||
      typeof node !== 'object' ||
      !('id' in node) ||
      typeof node.id !== 'string' ||
      nodes.has(node.id)
    )
      return false;
    nodes.add(node.id);
    if ('tabs' in node) {
      if ('first' in node || 'second' in node || 'ratio' in node || 'direction' in node) return false;
      if (!Array.isArray(node.tabs) || !('active' in node)) return false;
      if (node.id === active) focused = true;
      for (const tab of node.tabs) {
        if (typeof tab !== 'string' || tabs.has(tab)) return false;
        tabs.add(tab);
      }
      return node.tabs.length ? node.tabs.includes(node.active) : node === root && node.active === null;
    }
    return (
      'direction' in node &&
      (node.direction === 'row' || node.direction === 'column') &&
      'ratio' in node &&
      typeof node.ratio === 'number' &&
      node.ratio > 0 &&
      node.ratio < 100 &&
      'first' in node &&
      'second' in node &&
      valid(node.first) &&
      valid(node.second)
    );
  }
  if (!valid(root)) return false;
  if ('floating' in value && value.floating !== undefined) {
    if (!Array.isArray(value.floating)) return false;
    for (const pane of value.floating) {
      if (!valid(pane) || !('tabs' in pane) || !isBounds(pane.bounds)) return false;
    }
  }
  return focused;
}

function replace(node: DockNode, id: string, change: (node: DockNode) => DockNode | null): DockNode | null {
  if (node.id === id) return change(node);
  if ('tabs' in node) return node;
  const first = replace(node.first, id, change);
  const second = replace(node.second, id, change);
  if (!first || !second) return first ?? second;
  return first === node.first && second === node.second ? node : { ...node, first, second };
}

function unique(state: DockState, prefix: string) {
  const ids = new Set(state.floating?.map((pane) => pane.id));
  function visit(node: DockNode) {
    ids.add(node.id);
    if ('first' in node) {
      visit(node.first);
      visit(node.second);
    }
  }
  visit(state.root);
  let i = 1;
  while (ids.has(prefix + i)) i++;
  return prefix + i;
}

function remove(pane: DockPane, tab: string): DockPane {
  const index = pane.tabs.indexOf(tab);
  const tabs = pane.tabs.filter((id) => id !== tab);
  const active = pane.active === tab ? (tabs[index] ?? tabs[index - 1] ?? null) : pane.active;
  return { ...pane, tabs, active };
}

function focus(state: DockState, id: string) {
  if (state.focused === id) return state;
  // Raise the window while leaving tab content mounted in its original owner.
  const index = state.floating?.findIndex((item) => item.id === id) ?? -1;
  if (state.floating && index >= 0 && index < state.floating.length - 1) {
    const floating = [...state.floating];
    floating.push(...floating.splice(index, 1));
    return { ...state, focused: id, floating };
  }
  return { ...state, focused: id };
}

function put(state: DockState, id: string, pane: DockNode | DockFloat | null): DockState {
  const existing = state.floating?.find((item) => item.id === id);
  if (existing && state.floating) {
    if (!pane) return { ...state, floating: state.floating.filter((item) => item.id !== id) };
    if (!('tabs' in pane)) return state;
    const floating = state.floating.map((item) => (item === existing ? { ...existing, ...pane } : item));
    return { ...state, floating };
  }
  const root = replace(state.root, id, () => pane);
  if (root) return { ...state, root };
  return { ...state, root: { id: unique(state, 'pane-'), tabs: [], active: null } };
}

function closeTab(state: DockState, pane: DockPane, tab: string): DockState {
  const next = remove(pane, tab);
  const root = state.root.id === pane.id;
  const result = put(state, pane.id, next.tabs.length || root ? next : null);
  if (next.tabs.length || state.focused !== pane.id) return result;
  const before = tiledPanes(state.root);
  const index = before.indexOf(pane);
  const neighbor = index >= 0 ? (before[index + 1] ?? before[index - 1]) : undefined;
  return focus(result, (neighbor ?? result.floating?.at(-1) ?? tiledPanes(result.root)[0]).id);
}

function detach(state: DockState, pane: DockPane, tab: string | undefined, box?: DockBounds): DockState {
  if (pane.active === null || (box && !isBounds(box))) return state;
  const whole = tab === undefined || pane.tabs.length === 1;
  const current = state.floating?.find((item) => item.id === pane.id);
  if (whole && current) {
    return focus(box ? put(state, pane.id, { ...current, bounds: box }) : state, pane.id);
  }
  const rest = whole ? put(state, pane.id, null) : put(state, pane.id, remove(pane, tab!));
  const offset = 8 + ((rest.floating?.length ?? 0) % 5) * 5;
  const floating: DockFloat = {
    id: whole ? pane.id : unique(state, 'pane-'),
    tabs: whole ? pane.tabs : [tab!],
    active: tab ?? pane.active,
    bounds: box ?? { x: offset, y: offset, width: 58, height: 65 },
  };
  return { ...rest, focused: floating.id, floating: [...(rest.floating ?? []), floating] };
}

/** The same immutable transitions drive drag, keyboard, menu and host actions. */
export function updateDock(state: DockState, action: DockAction): DockState {
  const panes = dockPanes(state);
  if (action.type === 'resize') {
    if (!Number.isFinite(action.ratio)) return state;
    const ratio = clamp(action.ratio, 0.1, 99.9);
    const root = replace(state.root, action.split, (node) =>
      'ratio' in node && node.ratio !== ratio ? { ...node, ratio } : node,
    );
    return root && root !== state.root ? { ...state, root } : state;
  }
  if (action.type === 'focus')
    return panes.some((pane) => pane.id === action.pane) ? focus(state, action.pane) : state;
  if (action.type === 'bounds') {
    const target = state.floating?.find((pane) => pane.id === action.pane);
    if (!target || !isBounds(action.bounds)) return state;
    return focus(put(state, target.id, { ...target, bounds: action.bounds }), target.id);
  }

  const source =
    action.type === 'movePane' || action.type === 'floatPane'
      ? panes.find((pane) => pane.id === action.pane)
      : panes.find((pane) => pane.tabs.includes(action.tab));
  if (action.type === 'select' || (action.type === 'open' && source)) {
    if (!source) return state;
    const next =
      source.active === action.tab ? state : put(state, source.id, { ...source, active: action.tab });
    return focus(next, source.id);
  }
  if (action.type === 'close') return source ? closeTab(state, source, action.tab) : state;
  if (action.type === 'floatPane' || action.type === 'float')
    return source
      ? detach(state, source, action.type === 'float' ? action.tab : undefined, action.bounds)
      : state;

  const target = panes.find((pane) => pane.id === (action.target ?? state.focused));
  if (!target || (!source && action.type !== 'open')) return state;
  const whole = action.type === 'movePane';
  if (source === target && (whole || (action.edge && source.tabs.length === 1))) return state;
  if (action.edge && state.floating?.some((pane) => pane.id === target.id)) return state;
  const active = whole ? source!.active : action.tab;
  if (active === null) return state;
  const moved = whole ? source!.tabs : [active];
  let next = state;
  let destination = target;
  let index = action.index ?? target.tabs.length;
  if (source === target) {
    destination = remove(source, active);
    if (source.tabs.indexOf(active) < index) index--;
  } else if (source) {
    const rest = whole ? null : remove(source, active);
    next = put(state, source.id, rest?.tabs.length ? rest : null);
  }

  if (action.edge && destination.tabs.length) {
    const id = whole ? source!.id : unique(state, 'pane-');
    const pane: DockPane = { id, tabs: moved, active };
    const before = action.edge === 'left' || action.edge === 'top';
    const split: DockSplit = {
      id: unique(state, 'split-'),
      direction: action.edge === 'left' || action.edge === 'right' ? 'row' : 'column',
      ratio: 50,
      first: before ? pane : destination,
      second: before ? destination : pane,
    };
    return focus(put(next, target.id, split), id);
  }
  const tabs = [...destination.tabs];
  tabs.splice(Math.max(0, index), 0, ...moved);
  return focus(put(next, target.id, { ...target, tabs, active }), target.id);
}
