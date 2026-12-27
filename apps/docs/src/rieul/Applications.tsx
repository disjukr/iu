import { For, Show, createMemo, createSignal, onSettled, untrack } from 'solid-js';
import {
  AlertDialog,
  Button,
  Checkbox,
  Input,
  Presence,
  Progress,
  SearchField,
  Select,
  StatusDot,
  TextField,
} from 'iu';
import { listFolder, pathParts, session, type AppEntry, type Machine, type Session } from './data';
import { Bar, Blank, Glyph, IconButton, More, Section, action, type SymbolName } from './ui';
import { startPlace, type PanelProps } from './workspace';

const appIcons: Record<string, SymbolName> = {
  preview: 'photo',
  writer: 'text',
  press: 'print',
  files: 'files',
  terminal: 'terminal',
  color: 'color',
  calendar: 'calendar',
  music: 'music',
};

function AppForm(p: { save: (entry: AppEntry) => void; cancel: () => void; host: Machine }) {
  const [name, label] = createSignal(''),
    [path, setPath] = createSignal('');
  const [extensions, setExt] = createSignal(''),
    [args, setArgs] = createSignal('');
  const [file, useFile] = createSignal(true);
  const duplicate = () =>
    p.host.apps.value.some((app) => app.name.toLowerCase() === name().trim().toLowerCase());
  const valid = () => !!(name().trim() && path().trim()) && !duplicate();
  function add() {
    if (!valid()) return;
    p.save({
      id: 'custom-' + name().trim(),
      name: name().trim(),
      path: path().trim(),
      args: [args().trim(), file() && !args().includes('{file}') ? '{file}' : ''].filter(Boolean).join(' '),
      extensions: extensions().trim(),
      custom: true,
    });
  }
  return (
    <form
      class="r-stack r-narrow-page r-app-form r-enter"
      onSubmit={(e) => {
        e.preventDefault();
        add();
      }}
    >
      <h2>Add a custom app</h2>
      <TextField
        label="Name"
        value={name()}
        onValueChange={label}
        placeholder="Photo editor"
        maxlength={60}
      />
      {duplicate() && (
        <p class="r-error" role="alert">
          An app with this name already exists.
        </p>
      )}
      <TextField
        label="App path"
        value={path()}
        onValueChange={setPath}
        placeholder="/Applications/Photo editor"
      />
      <TextField
        label="File extensions"
        value={extensions()}
        onValueChange={setExt}
        placeholder=".jpg, .png"
      />
      <TextField label="Arguments" value={args()} onValueChange={setArgs} placeholder="Optional" />
      <Checkbox
        label="Include selected file in arguments"
        checked={file()}
        onChange={(e) => useFile(e.currentTarget.checked)}
      />
      <div class="r-buttons">
        <Button onClick={p.cancel} variant="ghost">
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={!valid()}>
          Add app
        </Button>
      </div>
    </form>
  );
}

export function Apps(p: PanelProps) {
  const { ws, tab } = p,
    host = tab.host;
  const [query, search] = createSignal(''),
    [adding, show] = createSignal(startPlace(tab).page === 'add-app');
  const [removing, select] = createSignal<AppEntry>();
  const [refreshing, refresh] = createSignal(false);
  const results = createMemo(() =>
    host.apps.value.filter((app) =>
      [app.name, app.path, app.extensions].join(' ').toLowerCase().includes(query().trim().toLowerCase()),
    ),
  );
  function add(entry: AppEntry) {
    host.apps.value = [entry, ...host.apps.value];
    search('');
    show(false);
    ws.notify(entry.name + ' added');
  }
  function remove() {
    const app = removing();
    if (!app?.custom) return;
    host.apps.value = host.apps.value.filter((item) => item.id !== app.id);
    select(undefined);
    ws.notify(app.name + ' removed');
  }
  return (
    <>
      <Bar title="Apps">
        <IconButton
          icon="refresh"
          label="Refresh apps"
          disabled={refreshing()}
          onClick={() => {
            refresh(true);
            ws.later(() => {
              refresh(false);
              ws.notify(host.apps.value.length + ' apps found');
            }, 550);
          }}
        />
        <Button onClick={() => show(!adding())}>
          <Glyph name={adding() ? 'close' : 'add'} />
          {adding() ? 'Cancel' : 'Add custom app'}
        </Button>
      </Bar>
      <div class="r-scroll r-pad">
        <div class="r-wrap">
          {adding() && <AppForm host={host} save={add} cancel={() => show(false)} />}
          <div class="r-app-search">
            <SearchField
              aria-label="Search apps"
              placeholder="Search apps"
              value={query()}
              onValueChange={search}
            />
            {refreshing() && <Progress label="Refreshing apps" />}
          </div>
          <For each={['Custom', 'System']}>
            {(group) => {
              const shown = () => results().filter((app) => !!app.custom === (group === 'Custom'));
              return (
                <Show when={shown().length > 0}>
                  <Section title={group}>
                    <div class="r-apps">
                      <For each={shown()}>
                        {(app) => (
                          <div class="r-app">
                            <button
                              type="button"
                              onClick={() => ws.open(host, 'execute', { key: app.id, fresh: true })}
                            >
                              <span class="r-app-icon" data-app={app.id}>
                                <Glyph name={appIcons[app.id] ?? 'apps'} size="1.6em" />
                              </span>
                              <span class="r-row-copy">
                                <strong class="r-cut">{app.name}</strong>
                                <small class="r-cut" title={app.path}>
                                  {app.path}
                                </small>
                              </span>
                            </button>
                            {app.custom && (
                              <More
                                label={app.name + ' actions'}
                                actions={[
                                  action('Launch preview', 'execute', () =>
                                    ws.open(host, 'execute', { key: app.id, fresh: true }),
                                  ),
                                  action('Remove app', 'trash', () => select(app), true),
                                ]}
                              />
                            )}
                          </div>
                        )}
                      </For>
                    </div>
                  </Section>
                </Show>
              );
            }}
          </For>
          {!results().length && (
            <Blank icon="search" title="No matching apps">
              <Button onClick={() => search('')}>Clear search</Button>
            </Blank>
          )}
        </div>
      </div>
      <Presence when={removing()}>
        {(app, bindings) => (
          <AlertDialog
            {...bindings}
            title={'Remove ' + app.name + '?'}
            onConfirm={remove}
            onOpenChange={() => select(undefined)}
            confirmLabel="Remove app"
          >
            This removes the entry from the custom app list.
          </AlertDialog>
        )}
      </Presence>
    </>
  );
}

export function Execute(p: PanelProps) {
  const { ws, tab } = p,
    host = tab.host;
  const initial = startPlace(tab);
  const [appId, choose] = createSignal(initial.key ?? 'press');
  const [file, pick] = createSignal(initial.page ?? '');
  const current = () => host.apps.value.find((app) => app.id === appId());
  const [args, edit] = createSignal(untrack(() => current()?.args ?? ''));
  const [status, set] = createSignal<'ready' | 'running' | 'done' | 'error'>('ready');
  const running = () => status() === 'running';
  const path = () =>
    file()
      ? '/' +
        pathParts(host, file())
          .slice(1)
          .map((item) => item.name)
          .join('/')
      : '';
  const resolved = () => args().replaceAll('{file}', path() ? '"' + path() + '"' : '');
  function run() {
    if (!current() || (args().includes('{file}') && !file())) {
      set('error');
      return;
    }
    set('running');
    ws.later(() => set('done'), 800);
  }
  return (
    <>
      <Bar title="Launch preview" parent="Apps" back={() => ws.open(host, 'apps')} />
      <div class="r-scroll r-pad">
        <div class="r-stack r-narrow-page">
          <Select
            label="Application"
            value={appId()}
            disabled={running()}
            options={host.apps.value.map((app) => ({ value: app.id, label: app.name }))}
            onValueChange={(v) => {
              choose(String(v));
              edit(host.apps.value.find((app) => app.id === v)?.args ?? '');
              set('ready');
            }}
          />
          <Select
            label="File"
            value={file()}
            disabled={running()}
            placeholder="Select a file"
            options={[
              { label: 'No file', value: '' },
              ...host.files.value
                .filter((entry) => !['Folder', 'Application'].includes(entry.kind) && !entry.original)
                .map((entry) => ({ value: entry.id, label: entry.name })),
            ]}
            onValueChange={(v) => {
              pick(String(v));
              set('ready');
            }}
          />
          <TextField
            label="Arguments"
            placeholder="{file}"
            value={args()}
            disabled={running()}
            onValueChange={(value) => {
              edit(value);
              set('ready');
            }}
          />
          <div class="r-command-preview">
            {current() ? (
              <code>
                {current()?.path} {resolved()}
              </code>
            ) : (
              <p>The application was removed.</p>
            )}
          </div>
          <p class="r-note">This preview runs locally and does not open a program.</p>
          <div class="r-buttons">
            <Button variant="primary" disabled={!current()} loading={running()} onClick={run}>
              <Glyph name="play" />
              Run preview
            </Button>
            {running() && <Progress label="Preparing preview" />}
            {status() === 'done' && (
              <output>
                <StatusDot label="Preview complete" tone="success" showLabel />
              </output>
            )}
            {status() === 'error' && (
              <p class="r-error" role="alert">
                Choose a file for the file argument.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// This is an in-memory transcript. Input can only examine the example tree.
function respond(line: string, s: Session, host: Machine): Session {
  const clean = line.trim();
  const prompt = '❯ ' + line;
  const history = clean ? [...s.history, clean] : s.history;
  const files = host.files.value;
  let folder = s.folder,
    ended = false,
    output: string[];
  const fullPath = () =>
    '/' +
    pathParts(host, folder)
      .slice(1)
      .map((node) => node.name)
      .join('/');
  switch (clean) {
    case '':
      output = [];
      break;
    case 'clear':
      return { ...s, output: [], history };
    case 'help':
      output = ['Sample commands', 'ls   pwd   cd <folder>   whoami   history   clear   exit'];
      break;
    case 'history':
      output = history.map((entry, i) => String(i + 1).padStart(3) + '  ' + entry);
      break;
    case 'whoami':
      output = ['jongchan'];
      break;
    case 'pwd':
      output = [fullPath()];
      break;
    case 'ls':
    case 'dir':
      output = listFolder(files, folder);
      break;
    case 'exit':
      ended = true;
      output = ['Session ended'];
      break;
    default: {
      if (clean.startsWith('cd ')) {
        const target = clean
          .slice(3)
          .trim()
          .replace(/^["']|["']$/g, '');
        const next =
          target === '..'
            ? (files.find((entry) => entry.id === folder)?.parent ?? 'root')
            : target === '~'
              ? 'home'
              : target === '/'
                ? 'root'
                : files.find(
                    (file) => file.parent === folder && file.kind === 'Folder' && file.name === target,
                  )?.id;
        output = next ? [] : ['No such folder in this example.'];
        if (next) folder = next;
      } else output = ['Try help for the list of sample commands.'];
    }
  }
  return { ...s, history, folder, ended, output: [...s.output, prompt, ...output] };
}

export function Terminal(p: PanelProps) {
  const { ws, tab } = p,
    host = tab.host;
  const current = () => host.sessions.value.find((s) => s.id === tab.place.value.key);
  const [line, type] = createSignal(''),
    [position, step] = createSignal<number>();
  let input: HTMLInputElement, log: HTMLDivElement;
  function write(s: Session) {
    host.sessions.value = host.sessions.value.map((item) => (item.id === s.id ? s : item));
    type('');
    step(undefined);
    onSettled(() => {
      if (log) log.scrollTop = log.scrollHeight;
    });
  }
  function key(e: KeyboardEvent) {
    const s = current();
    if (!s || s.ended || e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      write(respond(line(), s, host));
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const i = Math.max(
        0,
        Math.min(s.history.length, (position() ?? s.history.length) + (e.key === 'ArrowUp' ? -1 : 1)),
      );
      step(i);
      type(s.history[i] ?? '');
      onSettled(() => input.setSelectionRange(input.value.length, input.value.length));
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      write({ ...s, output: [] });
    } else if (e.ctrlKey && e.key === 'c' && !window.getSelection()?.toString()) {
      e.preventDefault();
      write({ ...s, output: [...s.output, '❯ ' + line() + '^C'] });
    }
  }
  function restart() {
    const previous = current();
    const next = session(
      's' + (host.sessions.value.length + 1) + '-new',
      previous?.shell ?? host.shell,
      host.files.value,
    );
    host.sessions.value = [...host.sessions.value, next];
    tab.place.value = { key: next.id };
    onSettled(() => input?.focus());
  }
  return (
    <>
      <Bar title={current()?.shell ?? 'Terminal'}>
        <StatusDot
          tone={current()?.ended ? 'neutral' : 'success'}
          label={current()?.ended ? 'Ended' : 'Running'}
        />
        <span class="r-note r-cut">{current()?.id}</span>
        <More
          label="Session actions"
          actions={[
            action('Open folder', 'files', () =>
              ws.open(host, 'files', { key: current()?.folder, fresh: true }),
            ),
            action('Clear terminal', 'trash', () => {
              const s = current();
              if (s) write({ ...s, output: [] });
            }),
            action('Detach', 'disconnect', () => ws.close([tab])),
            action('End session', 'stop', () => ws.requestClose([tab.id]), true),
          ]}
        />
      </Bar>
      <div
        class="r-terminal"
        ref={(el) => {
          log = el;
        }}
        onClick={() => {
          if (!window.getSelection()?.toString()) input?.focus();
        }}
      >
        <div class="r-terminal-host">
          {host.profile.value.name} · {current()?.shell} · local example
        </div>
        <div role="log" aria-label="Terminal output" aria-live="polite">
          <For each={current()?.output} keyed={false}>
            {(text) => <p data-prompt={text().startsWith('❯') || undefined}>{text() || ' '}</p>}
          </For>
        </div>
        {current()?.ended ? (
          <div class="r-buttons">
            <span>Session closed</span>
            <Button onClick={restart}>New session</Button>
          </div>
        ) : (
          <div class="r-prompt">
            <span aria-hidden="true">❯</span>
            <Input
              ref={(node) => {
                input = node;
              }}
              aria-label="Terminal input"
              value={line()}
              onInput={(e) => type(e.currentTarget.value)}
              onKeyDown={key}
              autocomplete="off"
              autocapitalize="off"
              spellcheck={false}
              placeholder="Type help to see commands"
            />
          </div>
        )}
      </div>
    </>
  );
}
