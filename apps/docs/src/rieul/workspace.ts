import { createMemo, onCleanup, onSettled, untrack } from 'solid-js';
import { createDockState, dockPanes, updateDock, type DockAction, type DockEdge, type DockState } from 'iu';
import { cell, machine, names, session, type Machine, type Tool } from './data';
import type { Screen } from './screens';

export type Place = { page?: string; key?: string };
export type Sheet = {
  id: string;
  host: Machine;
  tool: Tool;
  place: ReturnType<typeof cell<Place>>;
  title: ReturnType<typeof cell<string>>;
  buffer: () => ReturnType<typeof cell<string | undefined>> | undefined;
  dirty: () => boolean;
};
export type MachineAction =
  | { type: 'add' | 'edit' | 'remove' | 'native'; host: Machine }
  | { type: 'pair'; host: Machine; expired?: boolean };
type Options = Place & { target?: string; edge?: DockEdge; fresh?: boolean };
export type Cluster = { name: string; primary: string; members: string[] };

function initial(screen: Screen): [Tool, Place] {
  switch (screen) {
    case 'studio':
    case 'image':
      return ['files', { key: 'cover', page: 'image' }];
    case 'markdown':
      return ['files', { key: 'notes', page: 'markdown' }];
    case 'editor':
      return ['files', { key: 'list', page: 'text' }];
    case 'pdf':
      return ['files', { key: 'guide', page: 'pdf' }];
    case 'large':
      return ['files', { key: 'archive', page: 'large' }];
    case 'hex':
      return ['files', { key: 'palette', page: 'hex' }];
    case 'trash':
      return ['files', { key: 'trash' }];
    case 'rename':
      return ['files', { key: 'prints', page: 'rename' }];
    case 'files':
    case 'split':
    case 'floating':
    case 'detached':
      return ['files', { key: 'prints' }];
    case 'displays':
    case 'screen':
    case 'quality':
      return ['screen', { page: screen }];
    case 'apps':
    case 'add-app':
      return ['apps', { page: screen }];
    case 'execute':
      return ['execute', { key: 'press', page: 'guide' }];
    case 'terminal':
      return ['terminal', { key: 's1' }];
    case 'processes':
    case 'process':
      return ['processes', { key: screen === 'process' ? '1280' : undefined }];
    case 'windows':
    case 'window':
      return ['windows', { key: screen === 'window' ? '22' : undefined }];
    case 'legacy':
      return ['legacy', {}];
    case 'client':
      return ['daemon', { page: screen, key: 'Workshop PC' }];
    case 'cluster':
    case 'join':
    case 'clients':
    case 'rpc':
    case 'updates':
    case 'appearance':
      return ['daemon', { page: screen }];
    default:
      return ['daemon', {}];
  }
}

export function workspace(screen: Screen) {
  const studio = machine(
    'studio',
    'Studio Mac',
    'desktop',
    'macOS 15.5',
    ['pair', 'expired'].includes(screen) ? 'unpaired' : screen === 'missing' ? 'removed' : 'online',
    {
      draft: screen === 'editor' || screen === 'studio',
      version: screen === 'old-version' ? '0.4.2' : undefined,
    },
  );
  const build = machine('build', 'Build PC', 'laptop', 'Windows 11', 'online');
  const nas = machine('archive', 'Archive', 'server', 'Linux 6.12', 'offline');
  const seed = screen === 'offline' ? nas : studio;
  const machines = cell(screen === 'empty' ? [] : screen === 'missing' ? [build, nas] : [studio, build, nas]);
  const expanded = cell<string[]>([seed.id]);
  const cluster = cell<Cluster | null>(
    screen === 'join' || screen === 'empty'
      ? null
      : {
          name: 'Workshop',
          primary: studio.id,
          members: [studio.id, build.id],
        },
  );
  const dialog = cell<MachineAction | undefined>(
    screen === 'machine'
      ? { type: 'edit', host: seed }
      : screen === 'pair' || screen === 'expired'
        ? { type: 'pair', host: seed, expired: screen === 'expired' }
        : screen === 'native'
          ? { type: 'native', host: seed }
          : undefined,
  );
  const closing = cell<Sheet[] | undefined>(undefined);
  const showRail = cell(screen === 'empty');
  const compactRail = cell(false);
  const message = cell('');
  let counter = 0,
    timer: number;
  const timers = new Set<number>();
  function later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }
  function notify(text: string) {
    clearTimeout(timer);
    timers.delete(timer);
    message.value = text;
    timer = later(() => {
      message.value = '';
    }, 2800);
  }
  const urls: string[] = [];
  function photo(file: File) {
    const url = URL.createObjectURL(file);
    urls.push(url);
    return url;
  }
  onCleanup(() => {
    for (const timer of timers) clearTimeout(timer);
    for (const url of urls) URL.revokeObjectURL(url);
  });

  function sheet(host: Machine, tool: Tool, place: Place = {}): Sheet {
    const label = untrack(() =>
      tool === 'files'
        ? (host.files.value.find((f) => f.id === (place.key ?? 'prints'))?.name ??
          (place.key === 'trash' ? 'Trash' : 'Root'))
        : tool === 'terminal'
          ? (host.sessions.value.find((s) => s.id === place.key)?.shell ?? place.page ?? host.shell)
          : names[tool],
    );
    const location = cell(place);
    const buffer = () => (tool === 'files' ? host.drafts.get(location.value.key ?? '') : undefined);
    return {
      id: 'doc-' + ++counter,
      host,
      tool,
      place: location,
      title: cell<string>(label),
      buffer,
      dirty: () => buffer()?.value !== undefined,
    };
  }
  const [tool, place] = initial(screen);
  const first = sheet(seed, tool, place);
  const docs = screen === 'empty' || screen === 'workbench' ? [] : [first];
  if (docs.length && !['missing', 'legacy', 'offline', 'expired', 'pair', 'native'].includes(screen)) {
    if (tool !== 'daemon') docs.unshift(sheet(seed, 'daemon'));
    if (tool !== 'files') docs.push(sheet(seed, 'files', { key: 'prints' }));
    if (tool !== 'terminal' && screen !== 'split' && screen !== 'studio')
      docs.push(sheet(seed, 'terminal', { key: 's1' }));
  }
  let layout = createDockState(
    docs.map((doc) => doc.id),
    first.id,
  );
  if (screen === 'split' || screen === 'studio') {
    const side =
      screen === 'split'
        ? sheet(build, 'terminal', { key: 's1' })
        : sheet(studio, 'files', { key: 'list', page: 'text' });
    docs.push(side);
    layout = updateDock(layout, { type: 'open', tab: side.id, edge: 'right' });
    if (screen === 'studio') {
      const bottom = sheet(studio, 'terminal', { key: 's1' });
      docs.push(bottom);
      layout = updateDock(layout, { type: 'open', tab: bottom.id, edge: 'bottom' });
    }
    layout = updateDock(layout, { type: 'select', tab: first.id });
  }
  if (screen === 'detached') {
    layout = updateDock(layout, {
      type: 'floatPane',
      pane: layout.focused,
      bounds: { x: 18, y: 16, width: 64, height: 68 },
    });
  }
  if (screen === 'floating') {
    const viewer = sheet(studio, 'files', { key: 'train', page: 'image' });
    docs.push(viewer);
    layout = updateDock(layout, { type: 'open', tab: viewer.id });
    layout = updateDock(layout, { type: 'select', tab: first.id });
    layout = updateDock(layout, {
      type: 'float',
      tab: viewer.id,
      bounds: { x: 38, y: 14, width: 56, height: 70 },
    });
  }
  const tabs = cell(docs);
  const dock = cell<DockState>(layout);
  const byId = (id: string) => tabs.value.find((tab) => tab.id === id);
  const active = createMemo(() => {
    const pane = dockPanes(dock.value).find((pane) => pane.id === dock.value.focused);
    return pane?.active != null ? byId(pane.active) : undefined;
  });
  const current = () => active()?.host ?? machines.value[0] ?? studio;
  const focus = (action: DockAction) => {
    dock.value = updateDock(dock.value, action);
  };
  function open(host: Machine, tool: Tool, options: Options = {}) {
    const { fresh, target, edge, page, key } = options;
    showRail.value = false;
    if (!expanded.value.includes(host.id)) expanded.value = [...expanded.value, host.id];
    if (!fresh && !edge && !page) {
      const pane = dockPanes(dock.value).find((item) => item.id === (target ?? dock.value.focused));
      const matches = tabs.value.filter(
        (t) => t.host === host && t.tool === tool && (key === undefined || key === t.place.value.key),
      );
      const existing =
        matches.find((t) => t.id === pane?.active) ??
        matches.find((t) => pane?.tabs.includes(t.id)) ??
        matches[0];
      if (existing) {
        focus({ type: 'select', tab: existing.id });
        return existing;
      }
    }
    const place = { page, key };
    if (tool === 'terminal' && !key) {
      const terminal = session('s' + (counter + 3), page || host.shell, host.files.value);
      host.sessions.value = [...host.sessions.value, terminal];
      place.key = terminal.id;
    }
    const tab = sheet(host, tool, place);
    tabs.value = [...tabs.value, tab];
    const splitFromFloat =
      edge && dock.value.floating?.some((item) => item.id === (target ?? dock.value.focused));
    focus({ type: 'open', tab: tab.id, target: splitFromFloat ? dockPanes(dock.value)[0].id : target, edge });
    return tab;
  }
  function duplicate(tab: Sheet, edge?: DockEdge) {
    return open(tab.host, tab.tool, {
      ...tab.place.value,
      fresh: true,
      edge,
      target: dockPanes(dock.value).find((pane) => pane.tabs.includes(tab.id))?.id,
      ...(tab.tool === 'terminal' && {
        key: undefined,
        page: tab.host.sessions.value.find((s) => s.id === tab.place.value.key)?.shell,
      }),
    });
  }
  // Closing one view must not discard a draft held by another view. Report
  // each unsaved document once when the last of its views would disappear.
  function atRisk(sheets: Sheet[]) {
    const remaining = new Set(tabs.value.filter((tab) => !sheets.includes(tab)).map((tab) => tab.buffer()));
    return sheets.filter((tab) => {
      const draft = tab.buffer();
      if (!draft || draft.value === undefined || remaining.has(draft)) return false;
      remaining.add(draft);
      return true;
    });
  }
  function focusWorkspace() {
    const next =
      document.querySelector<HTMLElement>('[data-pane][data-focused] [role=tab][aria-selected=true]') ??
      document.querySelector<HTMLElement>('.r-shell:not([data-rail]) .r-mobile-top button') ??
      document.querySelector<HTMLElement>('.r-machines button:enabled') ??
      document.querySelector<HTMLElement>('.r-rail-title button:enabled');
    next?.focus({ preventScroll: true });
  }
  function close(sheets: Sheet[], end = false) {
    for (const tab of atRisk(sheets)) tab.buffer()!.value = undefined;
    const removed = new Set(sheets);
    if (end) {
      for (const host of new Set(sheets.map((t) => t.host))) {
        const ids = sheets
          .filter((t) => t.host === host && t.tool === 'terminal')
          .map((t) => t.place.value.key);
        host.sessions.value = host.sessions.value.map((s) =>
          ids.includes(s.id) ? { ...s, ended: true } : s,
        );
      }
    }
    dock.value = sheets.reduce((v, t) => updateDock(v, { type: 'close', tab: t.id }), dock.value);
    tabs.value = tabs.value.filter((t) => !removed.has(t));
    closing.value = undefined;
    onSettled(() => {
      // The native dialog keeps everything outside it inert until close.
      const dialog = document.querySelector('dialog[open]');
      if (dialog) dialog.addEventListener('close', focusWorkspace, { once: true });
      else focusWorkspace();
    });
  }
  function requestClose(ids: readonly string[]) {
    const list = tabs.value.filter((t) => ids.includes(t.id));
    if (
      atRisk(list).length ||
      list.some(
        (t) =>
          t.tool === 'terminal' && t.host.sessions.value.some((s) => s.id === t.place.value.key && !s.ended),
      )
    )
      closing.value = list;
    else close(list);
  }
  function reconnect(host: Machine) {
    if (host.status.value === 'unpaired') {
      dialog.value = { type: 'pair', host };
      return;
    }
    host.status.value = 'connecting';
    later(() => {
      if (host.status.value !== 'connecting') return;
      host.status.value = 'online';
      notify(host.profile.value.name + ' connected');
    }, 750);
  }
  function remove(host: Machine) {
    host.status.value = 'removed';
    const remaining = machines.value.filter((m) => m !== host);
    machines.value = remaining;
    if (!remaining.length) showRail.value = true;
    close(tabs.value.filter((t) => t.host === host));
    const group = cluster.value;
    if (group?.members.includes(host.id)) {
      const members = group.members.filter((id) => id !== host.id);
      cluster.value = members.length
        ? { ...group, members, primary: group.primary === host.id ? members[0] : group.primary }
        : null;
    }
    dialog.value = undefined;
    notify('Machine removed');
  }
  function add(name: string, url: string) {
    const host = machine('local-' + ++counter, name, 'desktop', 'Linux 6.12', 'unpaired', { url });
    machines.value = [...machines.value, host];
    open(host, 'daemon', { fresh: true });
    dialog.value = { type: 'pair', host };
  }
  return {
    screen,
    tabs,
    dock,
    byId,
    active,
    current,
    machines,
    expanded,
    compactRail,
    showRail,
    cluster,
    closing,
    dialog,
    message,
    notify,
    later,
    photo,
    open,
    duplicate,
    atRisk,
    requestClose,
    close,
    add,
    remove,
    reconnect,
  };
}

export type Workspace = ReturnType<typeof workspace>;
export type PanelProps = { ws: Workspace; tab: Sheet };
export const startPlace = (tab: Sheet) => untrack(() => tab.place.value);
