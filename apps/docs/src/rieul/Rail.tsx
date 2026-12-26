import { For, Show } from 'solid-js';
import { Button, KeyboardKey, MenuButton, type Action } from 'iu';
import { names, tools, type Machine } from './data';
import { ConnectionStatus, Glyph, IconButton, MachineImage, More, action } from './ui';
import type { Workspace } from './workspace';

export function toolMenu(ws: Workspace, host: Machine, target?: string): Action[] {
  return tools.map((tool) => action(names[tool], tool, () => ws.open(host, tool, { target, fresh: true })));
}
function MachineGroup(p: { ws: Workspace; host: Machine }) {
  const { ws, host } = p;
  const name = () => host.profile.value.name;
  const expanded = () => ws.expanded.value.includes(host.id);
  function toggle() {
    ws.expanded.value = expanded()
      ? ws.expanded.value.filter((id) => id !== host.id)
      : [...ws.expanded.value, host.id];
  }
  const shellMenu = () => [
    ...[...new Set([host.shell, 'bash', 'zsh', 'fish'])].map((shell) =>
      action('New ' + shell, 'terminal', () => ws.open(host, 'terminal', { page: shell, fresh: true })),
    ),
    ...host.sessions.value
      .filter((s) => !s.ended)
      .map((s) =>
        action('Resume ' + s.shell + ' · ' + s.id, 'play', () => ws.open(host, 'terminal', { key: s.id })),
      ),
  ];
  const locations = () =>
    (['home', 'root', 'trash'] as const).map((key) =>
      action(key[0].toUpperCase() + key.slice(1), key, () => ws.open(host, 'files', { key, fresh: true })),
    );
  const actions = () => [
    action('Machine settings', 'tools', () => {
      ws.dialog.value = { type: 'edit', host };
    }),
    action('Daemon window', 'desktop', () => {
      ws.dialog.value = { type: 'native', host };
    }),
    ...(host.status.value === 'online'
      ? [
          action('Disconnect', 'disconnect', () => {
            host.status.value = 'offline';
          }),
        ]
      : [
          action(host.status.value === 'unpaired' ? 'Pair machine' : 'Reconnect', 'pair', () =>
            ws.reconnect(host),
          ),
        ]),
    ...(['up', 'down'] as const).flatMap((dir) => {
      const i = ws.machines.value.indexOf(host),
        to = i + (dir === 'up' ? -1 : 1);
      if (to < 0 || to >= ws.machines.value.length) return [];
      return [
        action('Move ' + dir, dir, () => {
          const fresh = [...ws.machines.value];
          fresh.splice(i, 1);
          fresh.splice(to, 0, host);
          ws.machines.value = fresh;
        }),
      ];
    }),
    action(
      'Remove machine',
      'trash',
      () => {
        ws.dialog.value = { type: 'remove', host };
      },
      true,
    ),
  ];
  return (
    <Show
      when={!ws.compactRail.value}
      fallback={
        <div class="r-mini-machine">
          <MenuButton
            label={name()}
            icon={<MachineImage host={host} />}
            actions={[...toolMenu(ws, host), ...actions()]}
          />
          <ConnectionStatus status={host.status.value} />
        </div>
      }
    >
      <section class="r-machine" data-expanded={expanded() || undefined}>
        <div class="r-line">
          <button
            class="r-toggle"
            type="button"
            aria-expanded={expanded() ? 'true' : 'false'}
            aria-label={name()}
            onClick={toggle}
          >
            <Glyph name="right" />
            <MachineImage host={host} />
            <span class="r-cut">{name()}</span>
            <ConnectionStatus status={host.status.value} />
          </button>
          <More label={name() + ' actions'} actions={actions()} />
        </div>
        <div class="r-collapse" inert={!expanded()} aria-hidden={expanded() ? undefined : 'true'}>
          <div>
            <For each={tools}>
              {(tool) => (
                <div
                  class="r-tool"
                  data-active={(ws.active()?.host === host && ws.active()?.tool === tool) || undefined}
                >
                  <button type="button" onClick={() => ws.open(host, tool)}>
                    <Glyph name={tool} />
                    <span>{names[tool]}</span>
                  </button>
                  {tool === 'files' && <More label={name() + ' locations'} actions={locations()} />}
                  {tool === 'terminal' && <More label={name() + ' shells'} actions={shellMenu()} />}
                </div>
              )}
            </For>
          </div>
        </div>
      </section>
    </Show>
  );
}

export type Chrome = {
  ws: Workspace;
  dark: boolean;
  toggle: () => void;
  examples: () => void;
  mobile: boolean;
};
export function Logo() {
  return <span class="r-logo" aria-hidden="true" />;
}
export function Rail(p: Chrome) {
  const ws = p.ws;
  const small = () => ws.compactRail.value;
  return (
    <aside class="r-rail" aria-label="Machines">
      <div class="r-rail-top">
        {!small() && (
          <div class="r-brand">
            <Logo />
            Rieul
          </div>
        )}
        {p.mobile ? (
          ws.tabs.value.length > 0 && (
            <IconButton
              icon="close"
              label="Back to workspace"
              onClick={() => {
                ws.showRail.value = false;
              }}
            />
          )
        ) : (
          <IconButton
            icon={small() ? 'reveal' : 'rail'}
            label={small() ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => {
              ws.compactRail.value = !small();
            }}
          />
        )}
      </div>
      <div class="r-rail-title">
        {!small() && <h2>Machines</h2>}
        <IconButton
          icon="add"
          label="Add machine"
          onClick={() => {
            ws.dialog.value = { type: 'add', host: ws.current() };
          }}
        />
      </div>
      <div class="r-machines">
        <For each={ws.machines.value}>{(host) => <MachineGroup ws={ws} host={host} />}</For>
        {!ws.machines.value.length && p.mobile && (
          <Button
            variant="primary"
            onClick={() => {
              ws.dialog.value = { type: 'add', host: ws.current() };
            }}
          >
            Add your first machine
          </Button>
        )}
      </div>
      <footer>
        <Button
          variant="ghost"
          padding="fit"
          aria-label={small() ? 'Browse examples' : undefined}
          aria-keyshortcuts="Meta+k Control+k"
          title="Browse examples"
          onClick={p.examples}
        >
          <Glyph name="examples" />
          {!small() && (
            <>
              <span>Examples</span>
              <span class="r-shortcut" aria-hidden="true">
                <KeyboardKey>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}</KeyboardKey>
              </span>
            </>
          )}
        </Button>
        <IconButton
          label={p.dark ? 'Light theme' : 'Dark theme'}
          icon={p.dark ? 'sun' : 'moon'}
          onClick={p.toggle}
        />
      </footer>
    </aside>
  );
}
