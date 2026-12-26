import { clamp } from './state.js';
import type { DockNode, DockPane, DockSplit } from './dock.js';

type Rect = { x: number; y: number; w: number; h: number };
type Size = { width: number; height: number };
type Leaf = Rect & { pane: DockPane };
type Divider = Rect & {
  split: DockSplit;
  horizontal: boolean;
  min: number;
  max: number;
  ratio: number;
};

export function minimumSizes(root: DockNode, min: Size, stacked: boolean) {
  const sizes = new Map<string, Size>();
  function visit(node: DockNode): Size {
    let size = min;
    if ('first' in node) {
      const a = visit(node.first), b = visit(node.second);
      size = stacked || node.direction === 'column'
        ? { width: Math.max(a.width, b.width), height: a.height + b.height }
        : { width: a.width + b.width, height: Math.max(a.height, b.height) };
    }
    sizes.set(node.id, size);
    return size;
  }
  return { min: visit(root), sizes };
}

// Flatten the tree to sibling frames. A tab's DOM and reactive owner survive
// reparenting, and saved proportions return when the workspace grows again.
export function dockGeometry(root: DockNode, stacked: boolean, min: ReturnType<typeof minimumSizes>, size: Size) {
  const leaves: Leaf[] = [], dividers: Divider[] = [];
  function visit(node: DockNode, rect: Rect) {
    if ('tabs' in node) {
      leaves.push({ ...rect, pane: node });
      return;
    }
    const horizontal = stacked || node.direction === 'column';
    const axis = horizontal ? 'height' : 'width';
    const available = Math.max(size[axis], min.min[axis]) * (horizontal ? rect.h : rect.w) / 100;
    const minimum = size[axis] ? 100 * min.sizes.get(node.first.id)![axis] / available : 0;
    const maximum = size[axis] ? Math.max(minimum, 100 - 100 * min.sizes.get(node.second.id)![axis] / available) : 100;
    const ratio = clamp(node.ratio, minimum, maximum);
    dividers.push({ ...rect, split: node, horizontal, min: minimum, max: maximum, ratio });
    const a = rect.w * ratio / 100, b = rect.h * ratio / 100;
    visit(node.first, horizontal ? { ...rect, h: b } : { ...rect, w: a });
    visit(node.second, horizontal
      ? { ...rect, y: rect.y + b, h: rect.h - b }
      : { ...rect, x: rect.x + a, w: rect.w - a });
  }
  visit(root, { x: 0, y: 0, w: 100, h: 100 });
  const owners = new Map<string, Leaf>();
  for (const leaf of leaves) for (const tab of leaf.pane.tabs) owners.set(tab, leaf);
  return { leaves, dividers, owners };
}

export function paneBounds(r: Rect, content = false) {
  const top = (r.y ? 'var(--iu-dock-gap)' : '0px') + (content ? ' + var(--iu-dock-header)' : '');
  return {
    left: `calc(${r.x}% + ${r.x ? 'var(--iu-dock-gap)' : '0px'})`,
    top: `calc(${r.y}% + ${top})`,
    right: `calc(${100 - r.x - r.w}% + ${r.x + r.w < 99.999 ? 'var(--iu-dock-gap)' : '0px'})`,
    bottom: `calc(${100 - r.y - r.h}% + ${r.y + r.h < 99.999 ? 'var(--iu-dock-gap)' : '0px'})`,
  };
}

export function dividerBounds(r: Divider) {
  return r.horizontal ? {
    left: r.x + '%', width: r.w + '%', top: r.y + r.h * r.ratio / 100 + '%',
    height: 'calc(2 * var(--iu-dock-gap))', translate: '0 -50%',
  } : {
    top: r.y + '%', height: r.h + '%', left: r.x + r.w * r.ratio / 100 + '%',
    width: 'calc(2 * var(--iu-dock-gap))', translate: '-50% 0',
  };
}
