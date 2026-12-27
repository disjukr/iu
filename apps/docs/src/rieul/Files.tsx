import { For, Show, createMemo, createSignal, onCleanup, onSettled, untrack } from 'solid-js';
import {
  AlertDialog,
  Button,
  Toolbar,
  ContextMenu,
  CopyButton,
  Dialog,
  Presence,
  Drawer,
  Input,
  type MenuAnchor,
  SearchField,
  Table,
  TextField,
} from 'iu';
import { scenes } from '../pages/examples/scenes';
import { filePath, pathParts, resolvePath, type Entry } from './data';
import { startPlace, type PanelProps } from './workspace';
import { Blank, Facts, Glyph, IconButton, More, action, type SymbolName } from './ui';
import { Viewer } from './Viewer';

const kinds: Record<Entry['kind'], SymbolName> = {
  Folder: 'folder',
  Application: 'apps',
  Image: 'photo',
  PDF: 'pdf',
  Text: 'text',
  Markdown: 'markdown',
  Data: 'binary',
};
const headers = [
  ['name', 'Name'],
  ['kind', 'Kind'],
  ['size', 'Size'],
  ['modified', 'Modified'],
] as const;
type Column = (typeof headers)[number][0];

export function Files(p: PanelProps) {
  const { tab, ws } = p,
    host = tab.host;
  const initial = startPlace(tab);
  const entries = () => host.files.value;
  const get = (id?: string) => entries().find((entry) => entry.id === id);
  const id = () => tab.place.value.key ?? 'prints';
  const item = () => get(id());
  const viewing = () => (item() && item()?.kind !== 'Folder' ? id() : undefined);
  const trash = () => id() === 'trash' || item()?.parent === 'trash';
  const parent = () => item()?.parent;
  const crumbs = createMemo(() => pathParts(host, id()));
  const [draftPath, setDraftPath] = createSignal<string>();
  const [invalidPath, setInvalidPath] = createSignal(false);
  let editPathButton: HTMLButtonElement;
  const [history, remember] = createSignal<string[]>([]);
  const [selected, select] = createSignal<string | undefined>(
    untrack(() => {
      const key = initial.key ?? 'prints';
      return key === 'prints' ? 'cover' : entries().find((file) => file.parent === key)?.id;
    }),
  );
  const [detail, details] = createSignal(false);
  const [menu, setMenu] = createSignal<MenuAnchor>();
  const [menuFile, setMenuFile] = createSignal<Entry>();
  const [rename, edit] = createSignal(initial.page === 'rename');
  const [name, write] = createSignal(untrack(() => get(selected())?.name ?? ''));
  const [search, find] = createSignal(false),
    [query, filter] = createSignal('');
  const [sort, order] = createSignal<Column>(),
    [ascending, direction] = createSignal(true);
  const [pending, confirm] = createSignal<{ key: string; back: boolean; name: string }>();
  const listing = createMemo(() => {
    const rows = entries().filter(
      (file) => file.parent === id() && file.name.toLowerCase().includes(query().trim().toLowerCase()),
    );
    const col = sort();
    if (col) {
      const value = (entry: Entry) => {
        if (col === 'modified') {
          if (entry.modified === 'Just now') return Number.MAX_SAFE_INTEGER;
          const date = entry.modified.replace('Today, ', '2026-12-26T').replace('Yesterday, ', '2026-12-25T');
          return Date.parse(date);
        }
        if (col === 'size') {
          const [amount, unit] = entry.size.split(' ');
          return (+amount || 0) * 1024 ** Math.max(0, ['B', 'KB', 'MB', 'GB'].indexOf(unit));
        }
        return col === 'kind' ? (entry.original ?? entry.kind) : entry.name;
      };
      rows.sort((a, b) => {
        const x = value(a),
          y = value(b);
        const result = typeof x === 'number' ? x - Number(y) : x.localeCompare(String(y));
        return ascending() ? result : -result;
      });
    }
    return rows;
  });
  const choice = () => listing().find((file) => file.id === selected());
  function navigate(key: string, back = false, discard = false) {
    if (key === id()) return;
    if (ws.atRisk([tab]).length) {
      if (!discard) {
        confirm({ key, back, name: item()?.name ?? tab.title.value });
        return;
      }
      tab.buffer()!.value = undefined;
    }
    const before = id(),
      file = get(key);
    remember(back ? history().slice(0, -1) : [...history(), before]);
    tab.place.value = { key };
    const opened = get(before);
    select(opened?.parent === key ? before : entries().find((entry) => entry.parent === key)?.id);
    tab.title.value = file?.name ?? (key === 'trash' ? 'Trash' : 'Root');
    details(false);
    filter('');
    find(false);
    confirm(undefined);
    setMenu(undefined);
  }
  function pathKey(e: KeyboardEvent & { currentTarget: HTMLInputElement }) {
    if (e.isComposing || e.keyCode === 229 || (e.key !== 'Enter' && e.key !== 'Escape')) return;
    e.preventDefault();
    if (e.key === 'Enter') {
      const folder = viewing() ? parent()! : id();
      const key = resolvePath(entries(), folder, e.currentTarget.value);
      if (!key) {
        setInvalidPath(true);
        ws.notify('Path not found');
        return;
      }
      navigate(key);
    }
    setDraftPath(undefined);
    onSettled(() => editPathButton?.focus());
  }
  function open(entry: Entry, fresh = false) {
    if (fresh) {
      ws.open(host, 'files', { key: entry.id, fresh: true });
      details(false);
    } else navigate(entry.id);
  }
  function startRename(entry: Entry) {
    details(false);
    select(entry.id);
    write(entry.name);
    edit(true);
  }
  const duplicate = () =>
    entries().some(
      (entry) =>
        entry.parent === id() &&
        entry.id !== selected() &&
        entry.name.toLowerCase() === name().trim().toLowerCase(),
    );
  const valid = () =>
    name().trim() && !['.', '..'].includes(name().trim()) && !name().includes('/') && !duplicate();
  function saveName() {
    if (!choice() || !valid()) return;
    const label = name().trim();
    host.files.value = entries().map((entry) =>
      entry.id === selected() ? { ...entry, name: label } : entry,
    );
    for (const other of ws.tabs.value)
      if (other.host === host && other.tool === 'files' && other.place.value.key === selected())
        other.title.value = label;
    if (!label.toLowerCase().includes(query().trim().toLowerCase())) filter('');
    edit(false);
    ws.notify('Renamed to ' + label);
  }
  function more(entry: Entry) {
    return [
      action('Open', 'right', () => open(entry)),
      action('Open in new tab', 'add', () => open(entry, true)),
      ...(!trash() ? [action('Rename', 'edit', () => startRename(entry))] : []),
    ];
  }
  function locations() {
    return [
      action('Home', 'home', () => navigate('home')),
      action('Root', 'root', () => navigate('root')),
      action('Trash', 'trash', () => navigate('trash')),
    ];
  }
  function openMenu(element: HTMLElement, file?: Entry, point?: MenuAnchor['point']) {
    if (file) select(file.id);
    setMenuFile(file);
    setMenu({ element, point });
  }
  function key(e: KeyboardEvent & { currentTarget: HTMLButtonElement }, file: Entry) {
    if (e.isComposing || e.keyCode === 229) return;
    const rows = listing(),
      index = rows.indexOf(file);
    const target =
      e.key === 'ArrowUp'
        ? index - 1
        : e.key === 'ArrowDown'
          ? index + 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? rows.length - 1
              : undefined;
    if (target !== undefined && rows[target]) {
      e.preventDefault();
      select(rows[target].id);
      e.currentTarget
        .closest('table')
        ?.querySelectorAll<HTMLButtonElement>('tbody button.r-filename')
        [target]?.focus();
    } else if (e.key === 'F2' && !trash()) {
      e.preventDefault();
      startRename(file);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      open(file);
    } else if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      e.stopPropagation();
      openMenu(e.currentTarget, file);
    }
  }
  function inspector() {
    return (
      <div class="r-inspector">
        <Show when={choice()?.id} keyed fallback={<Blank icon="files" title="No selection" />}>
          {(key) => {
            const file = () => get(key)!;
            const path = () => filePath(entries(), key);
            const image = () => scenes[file().scene ?? 0];
            return (
              <div class="r-stack r-enter">
                <button
                  type="button"
                  class="r-preview"
                  aria-label={'Preview ' + file().name}
                  onClick={() => open(file())}
                >
                  {file().scene != null ? (
                    <img src={image().src} alt={image().alt} width="960" height="600" />
                  ) : file().text ? (
                    <pre>{file().text}</pre>
                  ) : (
                    <Glyph name={kinds[file().kind]} size="4em" />
                  )}
                </button>
                <div class="r-line">
                  <div>
                    <h3>{file().name}</h3>
                    <small>
                      {file().kind}
                      {file().scene != null ? ' · 960 × 600' : ''}
                    </small>
                  </div>
                  {!trash() && <IconButton label="Rename" icon="edit" onClick={() => startRename(file())} />}
                </div>
                <div class="r-file-buttons">
                  <Button onClick={() => open(file())}>Open</Button>
                  <Button onClick={() => open(file(), true)}>
                    <Glyph name="open" />
                    New tab
                  </Button>
                </div>
                <Facts
                  rows={[
                    [
                      'Size',
                      file().kind === 'Folder'
                        ? entries().filter((f) => f.parent === key).length + ' items'
                        : file().size,
                    ],
                    [trash() ? 'Deleted' : 'Modified', file().modified],
                    [
                      'Location',
                      file().original ??
                        (path().split('/').slice(0, -1).join('/').replace('/Users/jongchan', '~') || '/'),
                    ],
                    ['Machine', host.profile.value.name],
                  ]}
                />
                <div class="r-path-line">
                  <code>{path()}</code>
                  <CopyButton variant="ghost" text={path()} aria-label="Copy path" />
                </div>
              </div>
            );
          }}
        </Show>
      </div>
    );
  }
  function table() {
    // Touch browsers may send only a click after a long press. A native
    // contextmenu wins when available, and moving a finger leaves scrolling to the browser.
    let hold: { x: number; y: number; timer: number } | undefined;
    let touch = false;
    let lastTap: { id: string; time: number; x: number; y: number } | undefined;
    function pick(event: MouseEvent, entry: Entry) {
      if (menu()) return;
      select(entry.id);
      // Touch clicks often have detail=1 even on the second tap.
      const previous = lastTap;
      lastTap = undefined;
      if (!touch || !event.detail) return;
      const { timeStamp: time, clientX: x, clientY: y } = event;
      if (
        previous?.id === entry.id &&
        time - previous.time <= 350 &&
        Math.hypot(x - previous.x, y - previous.y) <= 24
      ) {
        open(entry);
      } else {
        lastTap = { id: entry.id, time, x, y };
      }
    }
    function cancelHold() {
      if (hold) window.clearTimeout(hold.timer);
      hold = undefined;
    }
    function cancelGesture() {
      cancelHold();
      lastTap = undefined;
    }
    onCleanup(cancelHold);
    function showMenu(e: MouseEvent & { currentTarget: HTMLElement }) {
      const row = (e.target as Element).closest<HTMLElement>('tr[data-file]');
      const element = row?.querySelector<HTMLButtonElement>('.r-filename') ?? e.currentTarget;
      const file = get(row?.dataset.file);
      const point = { x: e.clientX, y: e.clientY };
      const show = () => {
        cancelGesture();
        openMenu(element, file, point);
      };
      if (e.type === 'contextmenu') {
        e.preventDefault();
        e.stopPropagation();
        show();
      } else {
        hold = { ...point, timer: window.setTimeout(show, 550) };
      }
    }
    return (
      <div
        class="r-dir-table"
        tabindex={-1}
        onContextMenu={showMenu}
        onPointerDown={(e) => {
          cancelHold();
          touch = e.isPrimary && e.pointerType === 'touch';
          if (touch && !e.target.closest('thead')) showMenu(e);
          else lastTap = undefined;
        }}
        onPointerMove={(e) => {
          if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 10) cancelGesture();
        }}
        onPointerUp={cancelHold}
        onPointerCancel={cancelGesture}
        onScroll={() => {
          cancelGesture();
          setMenu(undefined);
        }}
      >
        <Table interactive aria-label={trash() ? 'Trash' : 'Files'} class="r-table">
          <thead>
            <tr>
              <For each={headers}>
                {([col, title]) => (
                  <th
                    scope="col"
                    data-column={col}
                    aria-sort={sort() !== col ? undefined : ascending() ? 'ascending' : 'descending'}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        direction(sort() !== col || !ascending());
                        order(col);
                      }}
                    >
                      {trash() && col === 'kind'
                        ? 'Original location'
                        : trash() && col === 'modified'
                          ? 'Deleted'
                          : title}
                      {sort() === col && <Glyph name={ascending() ? 'up' : 'down'} size="1em" />}
                    </button>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={listing()} keyed={(entry) => entry.id}>
              {(file) => (
                <tr
                  data-file={file().id}
                  data-selected={selected() === file().id || undefined}
                  onClick={(e) => pick(e, file())}
                  onDblClick={() => !touch && !menu() && open(file())}
                >
                  <td data-column="name">
                    <button
                      type="button"
                      class="r-filename"
                      aria-haspopup="menu"
                      aria-keyshortcuts={trash() ? 'Shift+F10' : 'Shift+F10 F2'}
                      aria-pressed={file().id === selected() ? 'true' : 'false'}
                      title={file().name}
                      onKeyDown={(e) => key(e, file())}
                    >
                      {file().scene != null ? (
                        <img src={scenes[file().scene!].src} width="20" height="16" alt="" />
                      ) : (
                        <span data-kind={file().kind}>
                          <Glyph name={kinds[file().kind]} size="1.36em" />
                        </span>
                      )}
                      <span class="r-cut">{file().name}</span>
                    </button>
                  </td>
                  <td data-column="kind">
                    <span class="r-cut">{file().original ?? file().kind}</span>
                  </td>
                  <td data-column="size">{file().size}</td>
                  <td data-column="modified">{file().modified}</td>
                </tr>
              )}
            </For>
          </tbody>
        </Table>
        {listing().length === 0 && (
          <Blank title={query() ? 'No matching files' : 'This folder is empty'} icon="files" />
        )}
      </div>
    );
  }
  return (
    <>
      <Toolbar label="File navigation" class="r-file-nav r-bar">
        <IconButton
          label="Go back"
          icon="back"
          disabled={!history().length && !parent()}
          onClick={() => navigate(history().at(-1) ?? parent()!, history().length > 0)}
        />
        <IconButton
          label="Parent folder"
          icon="up"
          disabled={!parent()}
          onClick={() => navigate(parent()!)}
        />
        <nav aria-label="File path" class="r-file-path">
          {draftPath() !== undefined ? (
            <Input
              aria-label="Path"
              aria-invalid={invalidPath() ? 'true' : undefined}
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              enterkeyhint="go"
              spellcheck="false"
              value={draftPath() ?? ''}
              ref={(node) =>
                onSettled(() => {
                  node.focus();
                  node.select();
                })
              }
              onInput={(e) => {
                setDraftPath(e.currentTarget.value);
                setInvalidPath(false);
              }}
              onKeyDown={pathKey}
              onBlur={() => setDraftPath(undefined)}
            />
          ) : (
            <>
              <div class="r-crumbs">
                <For each={crumbs()} keyed={(part) => part.id}>
                  {(part, i) => (
                    <>
                      {i() > 0 && (
                        <span class="r-crumb-mark">
                          <Glyph name="right" size="1em" />
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={i() === crumbs().length - 1}
                        aria-current={i() === crumbs().length - 1 ? 'page' : undefined}
                        onClick={() => navigate(part().id)}
                      >
                        {part().name}
                      </button>
                    </>
                  )}
                </For>
              </div>
              <button
                type="button"
                class="r-edit-path"
                aria-label="Edit path"
                ref={(node) => {
                  editPathButton = node;
                }}
                onClick={() => {
                  setInvalidPath(false);
                  setDraftPath(filePath(entries(), id()));
                }}
              />
            </>
          )}
        </nav>
        {!viewing() && (
          <>
            <IconButton
              label="Find files"
              icon="search"
              pressed={search()}
              onClick={() => {
                find(!search());
                filter('');
              }}
            />
            <More label="File actions" actions={[...(choice() ? more(choice()!) : []), ...locations()]} />
          </>
        )}
      </Toolbar>
      <Show
        when={viewing()}
        keyed
        fallback={
          <>
            {search() && (
              <div class="r-find">
                <SearchField
                  ref={(node) => onSettled(() => node.focus())}
                  aria-label="Find files"
                  placeholder="Find files"
                  value={query()}
                  onValueChange={filter}
                />
              </div>
            )}
            <div class="r-directory">{table()}</div>
            <footer class="r-status">
              <span class="r-cut">{trash() ? 'Read only' : (choice()?.name ?? 'No selection')}</span>
              <span>
                {listing().length} {listing().length === 1 ? 'item' : 'items'}
              </span>
            </footer>
          </>
        }
      >
        {(file) => <Viewer tab={tab} ws={ws} file={() => get(file)!} readonly={trash()} />}
      </Show>
      <Drawer title="Properties" open={detail()} onOpenChange={details} edge="auto">
        {inspector()}
      </Drawer>
      <ContextMenu
        label={menuFile()?.name ?? 'Folder actions'}
        anchor={menu()}
        onClose={() => setMenu(undefined)}
        actions={
          menuFile()
            ? [...more(menuFile()!), action('Properties', 'info', () => details(true))]
            : locations()
        }
      />
      <Dialog
        title="Rename"
        open={rename()}
        onOpenChange={edit}
        actions={() => (
          <>
            <Button variant="ghost" onClick={() => edit(false)}>
              Cancel
            </Button>
            <Button variant="primary" disabled={!valid()} onClick={saveName}>
              Rename
            </Button>
          </>
        )}
      >
        <TextField
          label="File name"
          value={name()}
          onValueChange={write}
          ref={(node) =>
            onSettled(() => {
              node.focus();
              node.setSelectionRange(
                0,
                node.value.lastIndexOf('.') > 0 ? node.value.lastIndexOf('.') : node.value.length,
              );
            })
          }
          onKeyDown={(e) => {
            if (!e.isComposing && e.key === 'Enter') {
              e.preventDefault();
              saveName();
            }
          }}
        />
        {duplicate() && (
          <p role="alert" class="r-error">
            That name is in use.
          </p>
        )}
      </Dialog>
      <Presence when={pending()}>
        {(to, bindings) => (
          <AlertDialog
            {...bindings}
            title="Discard changes?"
            confirmLabel="Discard changes"
            onOpenChange={() => confirm(undefined)}
            onConfirm={() => navigate(to.key, to.back, true)}
          >
            Unsaved edits to {to.name} will be lost.
          </AlertDialog>
        )}
      </Presence>
    </>
  );
}
