import { For, createEffect, createMemo, createSignal, createUniqueId, onSettled, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';
import check from '@iconify-icons/material-symbols/check';
import expand from '@iconify-icons/material-symbols/expand-more';
import close from '@iconify-icons/material-symbols/close';
import dragIndicator from '@iconify-icons/material-symbols/drag-indicator';
import { Icon } from './Icon.js';
import { MenuActions, MenuButton, type MenuAnchor } from './Menus.js';
import { DockWindowHandle, windowGesture } from './DockWindowHandle.js';
import { SplitHandle } from './SplitHandle.js';
import { aria, move, rtl, state, type Action, type Box, type Density, type ValueProps } from './state.js';
import {
  createDockState,
  dockPanes,
  updateDock,
  type DockAction,
  type DockBounds,
  type DockPane,
  type DockState,
} from './dock.js';
import { dividerBounds, dockGeometry, fitWindow, minimumSizes, paneBounds } from './dockGeometry.js';
import { dockDrag } from './dockDrag.js';
import * as s from './dock.css.js';

export type DockTab = {
  id: string;
  label: string;
  title?: string;
  icon?: JSX.Element;
  dirty?: boolean;
  closable?: boolean;
};
export type DockLayoutProps = Omit<Box, 'children'> &
  ValueProps<DockState> & {
    label: string;
    tabs: readonly DockTab[];
    /** One stable owner per open tab, independent of its pane. */
    children: (id: string) => JSX.Element;
    height?: string;
    density?: Density;
    minPaneWidth?: number;
    minPaneHeight?: number;
    /** Display all splits vertically without rewriting the saved directions. */
    stacked?: boolean;
    /** Allow tabs and complete panes to float inside the workspace. Defaults to !stacked. */
    detachable?: boolean;
    /** Shown only when all tiled and floating tabs are closed. */
    empty?: JSX.Element;
    /** Extra controls before the scrollable tabs in each strip. */
    leadingControls?: (pane: () => DockPane) => JSX.Element;
    /** Extra controls at the end of each strip. */
    controls?: (pane: () => DockPane) => JSX.Element;
    actions?: (pane: DockPane) => readonly Action[];
    /** When provided the owner decides if and when to dispatch close. */
    onCloseRequest?: (id: string) => void;
  };

function reveal(el: HTMLElement) {
  const strip = el.closest<HTMLElement>('[role=tablist]');
  if (!strip) return;
  const bounds = strip.getBoundingClientRect(),
    box = el.parentElement!.getBoundingClientRect();
  if (box.left < bounds.left) strip.scrollLeft += box.left - bounds.left;
  else if (box.right > bounds.right) strip.scrollLeft += box.right - bounds.right;
}

// Keep focus changes inside the workspace, including when the owner opens a
// tab in a pane that is out of view in the stacked layout.
function revealPane(el: HTMLElement, viewport: HTMLElement) {
  const pane = el.closest<HTMLElement>('[data-pane]');
  if (!pane) return;
  const frame = viewport.getBoundingClientRect(),
    box = pane.getBoundingClientRect();
  const dx = box.left - frame.left,
    dy = box.top - frame.top;
  viewport.scrollBy({
    left: dx < 0 ? dx : Math.max(0, dx + Math.min(box.width, viewport.clientWidth) - viewport.clientWidth),
    top: dy < 0 ? dy : Math.max(0, dy + Math.min(box.height, viewport.clientHeight) - viewport.clientHeight),
  });
}

export function DockLayout(p: DockLayoutProps) {
  const [value, change] = state(
    p,
    untrack(() => createDockState(p.tabs.map((tab) => tab.id))),
  );
  const [size, resize] = createSignal({ width: 0, height: 0, outset: 6 });
  const [element, ref] = createSignal<HTMLDivElement>();
  const prefix = 'iu-dock-' + createUniqueId() + '-';
  const tabId = (id: string) => prefix + 'tab-' + encodeURIComponent(id);
  const contentId = (id: string) => prefix + 'panel-' + encodeURIComponent(id);
  const panes = createMemo(() => dockPanes(value()));
  const stacked = () => !!p.stacked;
  const detachable = () => p.detachable ?? !stacked();
  const floating = (pane: DockPane) => value().floating?.some((item) => item.id === pane.id);
  const minimum = createMemo(() =>
    minimumSizes(
      value().root,
      {
        width: Math.max(1, p.minPaneWidth ?? 210),
        height: Math.max(1, p.minPaneHeight ?? 124),
      },
      stacked(),
    ),
  );
  const frame = createMemo(() => dockGeometry(value().root, stacked(), minimum(), size(), value().floating));
  // Keep the empty root in the geometry for drops. Only open panes have a strip and a number.
  const visible = createMemo(() => frame().leaves.filter(({ pane }) => pane.active !== null));
  const tabs = createMemo(() => new Map(p.tabs.map((t) => [t.id, t])));
  const info = (id: string): DockTab => tabs().get(id) ?? { id, label: id };
  const paneNumber = (pane: DockPane) => visible().findIndex((leaf) => leaf.pane.id === pane.id) + 1;
  const open = createMemo(() => Array.from(frame().owners.keys()).sort());
  const find = (id: string) => element()?.ownerDocument.getElementById(tabId(id));
  createEffect(element, (el) => {
    if (!el) return;
    const coarse = el.ownerDocument.defaultView?.matchMedia('(pointer: coarse)');
    const measure = () => resize({
      width: el.clientWidth,
      height: el.clientHeight,
      outset: coarse?.matches ? 12 : 6,
    });
    coarse?.addEventListener('change', measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => {
      observer.disconnect();
      coarse?.removeEventListener('change', measure);
    };
  });
  createEffect(
    () => ({ panes: panes(), size: size(), tabs: tabs(), document: element()?.ownerDocument }),
    ({ panes, document }) => {
      for (const pane of panes) {
        const el = pane.active !== null && document?.getElementById(tabId(pane.active));
        if (el) reveal(el);
      }
    },
  );
  const selected = createMemo(() => panes().find((pane) => pane.id === value().focused)?.active);
  createEffect(selected, (id) => {
    if (id == null) return;
    onSettled(() => {
      const el = find(id);
      const viewport = element()?.parentElement;
      if (viewport && el && id === selected() && !drag()) revealPane(el, viewport);
    });
  });
  function dispatch(action: DockAction, focus = false) {
    if (p.disabled) return;
    const next = updateDock(value(), action);
    if (next !== value()) change(next);
    if (focus)
      onSettled(() => {
        const active = selected();
        const target = active != null ? find(active) : element();
        target?.focus({ preventScroll: true });
        if (target && active != null) {
          reveal(target);
          revealPane(target, element()!.parentElement!);
        }
      });
  }
  const { drag, start } = dockDrag(
    () => element()!,
    panes,
    stacked,
    detachable,
    (action) => dispatch(action, true),
  );
  const preview = () => {
    const drop = drag()?.drop;
    if (!drop || drop.index !== undefined) return;
    if (drop.float) {
      const { x, y, width: w, height: h } = fitWindow(drop.float, minimum().single, size());
      return paneBounds({ x, y, w, h, level: 1 });
    }
    const leaf = frame().leaves.find((item) => item.pane.id === drop.target);
    return leaf && paneBounds(leaf);
  };
  function dropLabel() {
    const drop = drag()?.drop;
    if (!drop) return 'Cancel';
    if (drop.float) return 'Float';
    if (drop.edge) return 'Split ' + drop.edge;
    if (drop.index !== undefined) return 'Insert';
    const root = panes()[0];
    return drop.target === root.id && root.active === null ? 'Dock' : 'Merge';
  }
  function request(id: string) {
    if (p.disabled || info(id).closable === false) return;
    if (p.onCloseRequest) p.onCloseRequest(id);
    else dispatch({ type: 'close', tab: id }, true);
  }
  function menu(pane: DockPane): Action[] {
    const entries: Action[] = [...(p.actions?.(pane) ?? [])];
    const tab = pane.active;
    if (tab === null) return entries;
    if (info(tab).closable !== false) entries.push({ label: 'Close tab', onSelect: () => request(tab) });
    const windows: Action[] = [],
      splits: Action[] = [],
      moves: Action[] = [];
    const index = pane.tabs.indexOf(tab);
    if (floating(pane)) {
      const first = panes()[0];
      const target = first.id;
      if (first.active === null && pane.tabs.length > 1)
        windows.push({
          label: 'Dock tab',
          onSelect: () => dispatch({ type: 'move', tab, target }, true),
        });
      windows.push({
        label: 'Dock pane',
        onSelect: () => dispatch({ type: 'movePane', pane: pane.id, target }, true),
      });
    }
    if (detachable() && (!floating(pane) || pane.tabs.length > 1)) {
      windows.push({ label: 'Float tab', onSelect: () => dispatch({ type: 'float', tab }, true) });
      if (pane.tabs.length > 1 && !floating(pane))
        windows.push({
          label: 'Float pane',
          onSelect: () => dispatch({ type: 'floatPane', pane: pane.id }, true),
        });
    }
    if (pane.tabs.length > 1) {
      for (const edge of ['left', 'right', 'top', 'bottom'] as const) {
        if (floating(pane)) break;
        if (stacked() && (edge === 'left' || edge === 'right')) continue;
        splits.push({
          label: 'Split ' + (edge === 'top' ? 'up' : edge === 'bottom' ? 'down' : edge),
          onSelect: () => dispatch({ type: 'move', tab, target: pane.id, edge }, true),
        });
      }
      moves.push(
        {
          label: 'Move tab earlier',
          disabled: index < 1,
          onSelect: () => dispatch({ type: 'move', tab, target: pane.id, index: index - 1 }, true),
        },
        {
          label: 'Move tab later',
          disabled: index >= pane.tabs.length - 1,
          onSelect: () => dispatch({ type: 'move', tab, target: pane.id, index: index + 2 }, true),
        },
      );
    }
    for (const { pane: other } of visible()) {
      if (other.id === pane.id) continue;
      const target = other.id;
      const name =
        'pane ' + paneNumber(other) + (other.active != null ? ' · ' + info(other.active).label : '');
      moves.push({
        label: 'Move tab to ' + name,
        onSelect: () => dispatch({ type: 'move', tab, target }, true),
      });
      if (pane.tabs.length > 1)
        moves.push({
          label: 'Merge with ' + name,
          onSelect: () => dispatch({ type: 'movePane', pane: pane.id, target }, true),
        });
    }
    for (const group of [windows, splits, moves]) {
      if (!group.length) continue;
      group[0].separatorBefore = entries.length > 0;
      entries.push(...group);
    }
    return entries;
  }

  function strip(pane: () => DockPane, bounds: () => DockBounds | undefined) {
    const number = () => paneNumber(pane());
    const [popup, show] = createSignal<boolean | (MenuAnchor & { tab: string })>(false);
    const context = () => {
      const current = popup();
      return typeof current === 'object' && pane().tabs.includes(current.tab) ? current : undefined;
    };
    const actions = createMemo(() => {
      const tab = context()?.tab;
      return menu(tab != null ? { ...pane(), active: tab } : pane());
    });
    function openContext(element: HTMLElement, tab: string, point?: MenuAnchor['point']) {
      if (p.disabled || drag()) return;
      dispatch({ type: 'select', tab });
      show({ tab, element, point });
    }
    const [list, listRef] = createSignal<HTMLDivElement>();
    const [overflow, setOverflow] = createSignal(false);
    const tabIds = createMemo(() => pane().tabs);
    // Include the picker in the available width so its presence doesn't
    // prevent it from disappearing after closing a tab or resizing a pane.
    createEffect(
      () => ({ el: list(), ids: tabIds() }),
      ({ el, ids }) => {
        const viewport = el?.parentElement;
        if (!el || !viewport) return;
        const measure = () => {
          setOverflow(ids.length > 1 && el.scrollWidth > viewport.clientWidth + 1);
          const active = el.querySelector<HTMLElement>('[role=tab][aria-selected=true]');
          if (active) reveal(active);
        };
        // A title change can make the picker appear or disappear, which
        // resizes the observed strip. Apply that change after this delivery.
        let frame = 0;
        const observer = new ResizeObserver(() => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(measure);
        });
        observer.observe(viewport);
        observer.observe(el);
        for (const item of Array.from(el.children)) observer.observe(item);
        measure();
        return () => {
          observer.disconnect();
          cancelAnimationFrame(frame);
        };
      },
    );
    const choices = createMemo(() =>
      pane().tabs.map((id) => {
        const tab = info(id);
        return {
          label: (tab.title ?? tab.label) + (tab.dirty ? ' · Unsaved' : ''),
          icon: id === pane().active ? <Icon icon={check} /> : undefined,
          onSelect: () => dispatch({ type: 'select', tab: id }, true),
        };
      }),
    );
    const drop = () => (drag()?.drop?.target === pane().id ? drag()?.drop : undefined);
    const motion = windowGesture({
      get bounds() { return bounds(); },
      get minimum() { return minimum().single; },
      get size() { return size(); },
      get disabled() { return p.disabled; },
      onChange: (bounds) => dispatch({ type: 'bounds', pane: pane().id, bounds }),
    }, 'move');
    return (
      <div
        class={s.bar}
        role={bounds() ? 'group' : undefined}
        aria-label={bounds() ? 'Move floating pane ' + number() : undefined}
        tabindex={bounds() && !p.disabled ? 0 : undefined}
        onPointerDown={(e) => {
          // Only empty chrome moves the window. Tabs and the pane grip still dock.
          if (e.target === e.currentTarget || e.target === list() || e.target === list()?.parentElement)
            motion.onPointerDown(e);
        }}
        onPointerMove={motion.onPointerMove}
        onKeyDown={motion.onKeyDown}
      >
        {p.leadingControls?.(pane)}
        <div class={s.tabs}>
          <div
            ref={listRef}
            class={s.strip}
            role="tablist"
            aria-label={p.label + ' · Pane ' + number()}
            onPointerDown={(e) => {
              if (!bounds() && e.target === e.currentTarget && !p.disabled && pane().tabs.length)
                start(e, { pane: pane().id });
            }}
            onWheel={(e) => {
              if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
              if (e.currentTarget.scrollWidth <= e.currentTarget.clientWidth) return;
              e.preventDefault();
              e.currentTarget.scrollLeft += e.deltaY * (rtl(e.currentTarget) ? -1 : 1);
            }}
          >
            <For each={pane().tabs}>
              {(id, index) => {
                const item = () => info(id),
                  active = () => pane().active === id;
                const label = () => item().label + (item().dirty ? ' · Unsaved' : '');
                return (
                  <div
                    role="presentation"
                    class={s.item}
                    data-selected={active() || undefined}
                    data-dragging={drag()?.source.tab === id || undefined}
                    data-insert={
                      drop()?.index === index()
                        ? 'start'
                        : drop()?.index === index() + 1 && index() + 1 === pane().tabs.length
                          ? 'end'
                          : undefined
                    }
                  >
                    <button
                      type="button"
                      role="tab"
                      class={s.tab}
                      id={tabId(id)}
                      aria-haspopup={actions().length ? 'menu' : undefined}
                      aria-keyshortcuts={item().closable === false ? 'Shift+F10' : 'Delete Shift+F10'}
                      aria-selected={aria(active())}
                      aria-controls={contentId(id)}
                      aria-label={label()}
                      title={item().title ?? label()}
                      data-dirty={item().dirty || undefined}
                      tabindex={active() ? 0 : -1}
                      disabled={p.disabled}
                      onPointerDown={(e) => !p.disabled && start(e, { pane: pane().id, tab: id })}
                      onClick={() => dispatch({ type: 'select', tab: id })}
                      onContextMenu={(e) => {
                        if (p.disabled || !actions().length) return;
                        e.preventDefault();
                        e.stopPropagation();
                        openContext(e.currentTarget, id, { x: e.clientX, y: e.clientY });
                      }}
                      onAuxClick={(e) => {
                        if (e.button === 1) request(id);
                      }}
                      onKeyDown={(e) => {
                        if (e.isComposing || e.altKey || e.metaKey || e.ctrlKey) return;
                        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
                          if (!actions().length) return;
                          e.preventDefault();
                          e.stopPropagation();
                          openContext(e.currentTarget, id);
                          return;
                        }
                        if (e.key === 'Delete') {
                          e.preventDefault();
                          request(id);
                          return;
                        }
                        if (e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
                          e.preventDefault();
                          const forward = (e.key === 'ArrowRight') !== rtl(e.currentTarget);
                          dispatch(
                            { type: 'move', tab: id, target: pane().id, index: index() + (forward ? 2 : -1) },
                            true,
                          );
                          return;
                        }
                        move(
                          e,
                          e.currentTarget.closest<HTMLElement>('[role=tablist]')!,
                          '[role=tab]',
                          'x',
                          true,
                        );
                      }}
                    >
                      {item().icon}
                      <span class={s.caption}>{item().label}</span>
                    </button>
                    {item().closable !== false && (
                      <span
                        aria-hidden="true"
                        class={s.close}
                        title={'Close ' + item().label}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => request(id)}
                      >
                        <Icon icon={close} />
                      </span>
                    )}
                  </div>
                );
              }}
            </For>
          </div>
          {overflow() && (
            <MenuButton
              label={'Tabs in pane ' + number()}
              icon={<Icon icon={expand} size="1.25em" />}
              disabled={p.disabled}
              actions={choices()}
            />
          )}
        </div>
        {p.controls?.(pane)}
        <div class={s.grip} onPointerDown={(e) => !p.disabled && start(e, { pane: pane().id })}>
          <MenuActions
            open={popup() === true || !!context()}
            onOpenChange={show}
            contextAnchor={context()}
            label={'Pane ' + number() + ' actions'}
            icon={<Icon icon={dragIndicator} size="1.25em" />}
            disabled={p.disabled || !actions().length}
            actions={actions()}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      class={[s.dock, p.class]}
      id={p.id}
      dir={p.dir}
      data-density={p.density}
      role="group"
      aria-label={p.label}
      style={{ height: p.height ?? '24em' }}
    >
      <div
        ref={ref}
        class={s.canvas}
        tabindex={-1}
        data-dragging={drag() ? '' : undefined}
        style={
          visible().length
            ? { 'min-width': minimum().min.width + 'px', 'min-height': minimum().min.height + 'px' }
            : undefined
        }
      >
        <For each={visible()} keyed={(r) => r.pane.id}>
          {(leaf) => {
            const pane = () => leaf().pane;
            const focus = () => dispatch({ type: 'focus', pane: pane().id });
            return (
              <div
                class={s.pane}
                style={paneBounds(leaf())}
                data-pane={pane().id}
                data-floating={leaf().bounds ? '' : undefined}
                data-focused={value().focused === pane().id || undefined}
                onFocusIn={focus}
                onPointerDown={focus}
              >
                {strip(pane, () => leaf().bounds)}
              </div>
            );
          }}
        </For>
        {visible().length === 0 && p.empty}
        <For each={open()}>
          {(id) => {
            const leaf = () => frame().owners.get(id)!;
            const focus = () => dispatch({ type: 'focus', pane: leaf().pane.id });
            return (
              <div
                class={s.content}
                role="tabpanel"
                id={contentId(id)}
                aria-labelledby={tabId(id)}
                tabindex={0}
                hidden={leaf().pane.active !== id}
                style={paneBounds(leaf(), true)}
                data-floating={leaf().bounds ? '' : undefined}
                onPointerDown={focus}
                onFocusIn={focus}
              >
                {p.children(id)}
              </div>
            );
          }}
        </For>
        <For each={frame().dividers} keyed={(r) => r.split.id}>
          {(line, i) => (
            <SplitHandle
              class={s.divider}
              style={dividerBounds(line())}
              physical
              horizontal={line().horizontal}
              min={line().min}
              max={line().max}
              value={line().ratio}
              label={p.label + ' · Split ' + (i() + 1)}
              disabled={p.disabled}
              length={() =>
                line().horizontal
                  ? (element()!.clientHeight * line().h) / 100
                  : (element()!.clientWidth * line().w) / 100
              }
              onChange={(ratio) => dispatch({ type: 'resize', split: line().split.id, ratio })}
            />
          )}
        </For>
        <For each={frame().leaves.filter((leaf) => leaf.bounds)} keyed={(r) => r.pane.id}>
          {(leaf) => (
            <DockWindowHandle
              label={'Resize floating pane ' + paneNumber(leaf().pane)}
              bounds={leaf().bounds!}
              minimum={minimum().single}
              size={size()}
              disabled={p.disabled}
              resizeLevel={leaf().level! - 1}
              onChange={(bounds) => dispatch({ type: 'bounds', pane: leaf().pane.id, bounds })}
            />
          )}
        </For>
        {preview() && (
          <div class={s.dropLayer} aria-hidden="true" style={{ ...preview(), 'z-index': 10000 }}>
            <div class={s.preview} data-edge={drag()?.drop?.edge} />
          </div>
        )}
        {drag() && (
          <span
            class={s.marker}
            aria-hidden="true"
            style={{
              left: `clamp(0px, ${drag()!.x + 12}px, 100% - 8em)`,
              top: `clamp(0px, ${drag()!.y + 14}px, 100% - 2.75em)`,
            }}
          >
            {dropLabel()}
          </span>
        )}
      </div>
    </div>
  );
}
