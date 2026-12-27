import { For, Show, createMemo, createSignal, onCleanup, onSettled, untrack } from 'solid-js';
import { render } from '@solidjs/web';
import {
  Button,
  createPresence,
  Dialog,
  DockLayout,
  Presence,
  type PresenceBindings,
  SearchField,
  root,
  type DockPane,
} from 'iu';
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/noto-sans';
import 'iu/styles.css';
import './style.css';
import { groups, readScreen, screens, type Screen } from './screens';
import { workspace, type Sheet, type Workspace } from './workspace';
import { IconButton, MachineImage, More, Row } from './ui';
import { Rail, RailSeparator, createRailSize, toolMenu } from './Rail';
import { MachineDialogs } from './Machines';
import { ToolPanel } from './ToolPanel';
import { WorkbenchWallpaper } from './wallpaper';
import notice from './rieul.LICENSE.txt?raw';

function Picker(p: { bindings: PresenceBindings; close: () => void; choose: (screen: Screen) => void }) {
  const [query, search] = createSignal('');
  const results = createMemo(() =>
    screens.filter((entry) => entry.join(' ').toLowerCase().includes(query().trim().toLowerCase())),
  );
  return (
    <Dialog title="Examples" class="r-picker" {...p.bindings} onOpenChange={p.close}>
      <SearchField
        aria-label="Find an example"
        placeholder="Search screens"
        value={query()}
        onValueChange={search}
        onSearch={() => {
          const first = results()[0];
          if (first) p.choose(first[0]);
        }}
      />
      <p class="r-note">Each example opens a fresh workspace with sample data.</p>
      <For each={groups}>
        {(group) => {
          const items = () => results().filter((entry) => entry[2] === group);
          return (
            <Show when={items().length > 0}>
              <section>
                <h3>{group}</h3>
                <For each={items()}>
                  {([id, title, , detail]) => (
                    <Row title={title} detail={detail} onClick={() => p.choose(id)} />
                  )}
                </For>
              </section>
            </Show>
          );
        }}
      </For>
      {!results().length && <p class="r-note">No matching examples</p>}
      <details class="r-note">
        <summary>Rieul credits</summary>
        <pre>{notice}</pre>
      </details>
    </Dialog>
  );
}

function CloseTabs(p: { ws: Workspace; bindings: PresenceBindings; list: Sheet[] }) {
  const ws = p.ws;
  const list = p.list;
  const session = untrack(() =>
    list.some(
      (tab) =>
        tab.tool === 'terminal' &&
        tab.host.sessions.value.some((s) => s.id === tab.place.value.key && !s.ended),
    ),
  );
  const dirty = untrack(() => ws.atRisk(list));
  const cancel = () => {
    ws.closing.value = undefined;
  };
  return (
    <Dialog
      title={list.length > 1 ? 'Close pane?' : dirty.length ? 'Discard changes?' : 'Close terminal?'}
      {...p.bindings}
      onOpenChange={cancel}
      actions={() => (
        <>
          <Button variant="ghost" onClick={cancel}>
            Cancel
          </Button>
          {session && (
            <Button onClick={() => ws.close(list)}>{dirty.length ? 'Discard and detach' : 'Detach'}</Button>
          )}
          <Button variant="danger" onClick={() => ws.close(list, true)}>
            {dirty.length ? (session ? 'Discard and end' : 'Discard changes') : 'End session'}
          </Button>
        </>
      )}
    >
      {dirty.length > 0 && (
        <p>Unsaved edits to {dirty.map((tab) => tab.title.value).join(', ')} will be lost.</p>
      )}
      {session && <p>Detach to leave the session running. Ending it clears the session from this machine.</p>}
    </Dialog>
  );
}

function Workbench(p: { ws: Workspace; mobile: boolean }) {
  const ws = p.ws;
  function controls(pane: () => DockPane) {
    const doc = () => ws.byId(pane().active ?? '');
    const host = () => doc()?.host ?? ws.current();
    return (
      <div class="r-tab-actions">
        {ws.machines.value.length > 0 && (
          <More label="New tab" icon="add" actions={toolMenu(ws, host(), pane().id)} />
        )}
        {doc() && (
          <IconButton
            label={p.mobile ? 'Split below' : 'Split right'}
            icon={p.mobile ? 'hSplit' : 'split'}
            onClick={() => ws.duplicate(doc()!, p.mobile ? 'bottom' : 'right')}
          />
        )}
      </div>
    );
  }
  function actions(pane: DockPane) {
    const doc = ws.byId(pane.active ?? '');
    if (!doc) return [];
    return [
      { label: 'Duplicate tab', onSelect: () => ws.duplicate(doc) },
      { label: 'Duplicate below', onSelect: () => ws.duplicate(doc, 'bottom') },
      ...(pane.tabs.length > 1 ? [{ label: 'Close pane', onSelect: () => ws.requestClose(pane.tabs) }] : []),
    ];
  }
  return (
    <DockLayout
      label="Workspace"
      height="100%"
      class="r-dock"
      minPaneWidth={p.mobile ? 264 : 276}
      minPaneHeight={p.mobile ? 290 : 225}
      stacked={p.mobile}
      tabs={ws.tabs.value.map((tab) => ({
        id: tab.id,
        label: tab.title.value,
        title: tab.host.profile.value.name + ' · ' + tab.title.value,
        dirty: tab.dirty(),
        icon: <MachineImage host={tab.host} />,
      }))}
      value={ws.dock.value}
      onValueChange={(value) => {
        ws.dock.value = value;
      }}
      onCloseRequest={(id) => ws.requestClose([id])}
      controls={controls}
      actions={actions}
    >
      {(id) => (
        <Show when={ws.byId(id)} keyed>
          {(tab) => <ToolPanel ws={ws} tab={tab} />}
        </Show>
      )}
    </DockLayout>
  );
}

function Example(p: { screen: Screen; restart: (id: Screen) => void }) {
  const ws = workspace(p.screen, navigate);
  const size = createRailSize();
  const message = createPresence(() => ws.message.value);
  const [picker, show] = createSignal(false);
  const small = window.matchMedia('(max-width: 680px)');
  const [mobile, adapt] = createSignal(small.matches);
  let shell!: HTMLDivElement;
  const [onRail, setRail] = createSignal(false);
  const opening = createMemo(() => {
    const { root } = ws.dock.value;
    return 'tabs' in root && !root.tabs.length;
  });
  // Keep the wallpaper fixed and slide only the opening in the glass with the workspace.
  function syncScroll() {
    const offset = small.matches ? Math.max(0, shell.clientWidth - shell.scrollLeft) : 0;
    shell.style.setProperty('--r-offset', offset + 'px');
    setRail(small.matches && offset >= shell.clientWidth - 1);
  }
  function navigate(rail: boolean, initial = false) {
    if (!small.matches) return;
    if (!initial && (rail || shell.scrollLeft < shell.clientWidth)) {
      const target = rail
        ? shell.querySelector<HTMLElement>(`[data-machine="${CSS.escape(ws.current().id)}"]`) ??
          shell.querySelector<HTMLElement>('.r-rail-title button')
        : shell.querySelector<HTMLElement>('.r-mobile-top button');
      target?.focus({ preventScroll: true });
    }
    const smooth = !initial && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    shell.scrollTo({ left: rail ? 0 : shell.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
    if (!smooth) syncScroll();
  }
  onSettled(() => navigate(p.screen === 'empty' || p.screen === 'workbench', true));
  const resize = () => {
    adapt(small.matches);
    if (small.matches) {
      navigate(!ws.tabs.value.length || !!shell.querySelector('.r-rail:focus-within'), true);
    } else {
      shell.scrollLeft = 0;
      syncScroll();
    }
  };
  function choose(id: Screen) {
    show(false);
    if (location.hash === '#/' + id) p.restart(id);
    else location.hash = '#/' + id;
  }
  function key(e: KeyboardEvent) {
    if (e.defaultPrevented || e.isComposing || document.querySelector('dialog[open]')) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      show(true);
    }
  }
  small.addEventListener('change', resize);
  window.addEventListener('keydown', key);
  onCleanup(() => {
    small.removeEventListener('change', resize);
    window.removeEventListener('keydown', key);
  });
  return (
    <div
      ref={shell}
      class="r-shell"
      onScroll={syncScroll}
      style={{ '--r-preferred': size.width() + 'px' }}
      data-mini={(!mobile() && ws.compactRail.value) || undefined}
      data-rail={onRail() || undefined}
      data-opening={opening() || undefined}
    >
      <div class="r-glass" aria-hidden="true" />
      <Rail ws={ws} mobile={mobile()} />
      {!mobile() && !ws.compactRail.value && <RailSeparator size={size} />}
      <main class="r-stage">
        {mobile() && (
          <div class="r-mobile-top">
            <IconButton
              icon="left"
              label="Machines"
              onClick={() => {
                navigate(true);
              }}
            />
            {ws.active() && <MachineImage host={ws.current()} />}
            <strong class="r-cut">{ws.active()?.host.profile.value.name ?? 'Rieul'}</strong>
            {ws.active() && <ConnectionStatusMobile ws={ws} />}
            <div class="r-space" />
            <IconButton label="Browse examples" icon="examples" onClick={() => show(true)} />
          </div>
        )}
        <div class="r-workspace">
          <Workbench ws={ws} mobile={mobile()} />
        </div>
      </main>
      <MachineDialogs ws={ws} />
      <Presence when={ws.closing.value}>
        {(list, bindings) => <CloseTabs ws={ws} bindings={bindings} list={list} />}
      </Presence>
      <Presence when={picker()}>
        {(_, bindings) => <Picker bindings={bindings} close={() => show(false)} choose={choose} />}
      </Presence>
      <div class="r-toast" role="status" ref={message.ref} data-open={message.open() || undefined}>
        {message.value()}
      </div>
    </div>
  );
}

function ConnectionStatusMobile(p: { ws: Workspace }) {
  return (
    <span class="r-mobile-state">
      {p.ws.current().status.value !== 'online' ? p.ws.current().status.value : ''}
    </span>
  );
}

function App() {
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const [dark, setDark] = createSignal(scheme.matches);
  const syncTheme = () => setDark(scheme.matches);
  scheme.addEventListener('change', syncTheme);
  onCleanup(() => scheme.removeEventListener('change', syncTheme));
  const initial = readScreen(location.hash);
  const title = (screen: Screen) =>
    (screens.find(([id]) => id === screen)?.[1] ?? 'Workspace') + ' · Rieul · iu';
  document.title = title(initial);
  const [route, setRoute] = createSignal({ screen: initial });
  const restart = (screen: Screen) => {
    setRoute({ screen });
    document.title = title(screen);
  };
  const load = () => restart(readScreen(location.hash));
  window.addEventListener('hashchange', load);
  onCleanup(() => window.removeEventListener('hashchange', load));
  return (
    <div class={[root, 'rieul']} data-theme={dark() ? 'dark' : 'light'} data-density="compact">
      <WorkbenchWallpaper />
      <Show when={route()} keyed>
        {({ screen }) => <Example screen={screen} restart={restart} />}
      </Show>
    </div>
  );
}

render(() => <App />, document.getElementById('app')!);
