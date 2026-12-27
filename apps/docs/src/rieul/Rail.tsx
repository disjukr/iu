import { For, Show, createSignal, onCleanup } from 'solid-js';
import { Button, MenuButton, type Action } from 'iu';
import { names, tools, type Machine } from './data';
import { ConnectionStatus, Glyph, IconButton, MachineImage, More, action } from './ui';
import type { Workspace } from './workspace';

export function toolMenu(ws: Workspace, host: Machine, target?: string): Action[] {
  return tools.map((tool) => action(names[tool], tool, () => ws.open(host, tool, { target, fresh: true })));
}
function MachineGroup(p: { ws: Workspace; host: Machine; small: boolean }) {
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
      when={!p.small}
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
            data-machine={host.id}
            type="button"
            aria-expanded={expanded() ? 'true' : 'false'}
            aria-label={name()}
            onClick={toggle}
          >
            <Glyph name="right" size="12px" />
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
                    <Glyph name={tool} size="14px" />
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

export function Logo() {
  return <span class="r-logo" aria-hidden="true" />;
}
export function Rail(p: { ws: Workspace; mobile: boolean }) {
  const ws = p.ws;
  const small = () => !p.mobile && ws.compactRail.value;
  const empty = () => ws.machines.value.length === 0;
  const add = () => {
    ws.dialog.value = { type: 'add', host: ws.current() };
  };
  return (
    <aside class="r-rail" aria-label="Machines">
      <div class="r-rail-top">
        <div class="r-brand" aria-label="Rieul">
          <Logo />
          {!small() && <span>Rieul</span>}
        </div>
        {p.mobile ? (
          ws.machines.value.length > 0 && (
            <IconButton
              icon="right"
              label="Back to workspace"
              onClick={() => {
                ws.navigate(false);
              }}
            />
          )
        ) : (
          <IconButton
            pressed={small()}
            icon={small() ? 'reveal' : 'rail'}
            label={small() ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => {
              ws.compactRail.value = !small();
            }}
          />
        )}
      </div>
      <div class="r-rail-title">
        {!small() && <h2>{empty() ? 'No machines' : 'Machines'}</h2>}
        {(!empty() || small()) && <IconButton icon="add" label="Add machine" onClick={add} />}
      </div>
      <div class="r-machines">
        <For each={ws.machines.value}>{(host) => <MachineGroup ws={ws} host={host} small={small()} />}</For>
        {empty() && !small() && (
          <Button variant="primary" onClick={add}>
            <Glyph name="add" /> Add machine
          </Button>
        )}
      </div>
    </aside>
  );
}

const widthKey = 'iu.rieul.rail-width';
const minWidth = 176;
// Rieul reserves 360px for the workspace and 48px for the machine rail.
const maxWidth = () => Math.max(minWidth, Math.min(320, window.innerWidth - 360 - 48));
function savedWidth() {
  try {
    return Number(localStorage.getItem(widthKey)) || 204;
  } catch {
    return 204;
  }
}

export function createRailSize() {
  const [preferred, setPreferred] = createSignal(savedWidth());
  const [max, setMax] = createSignal(maxWidth());
  const resize = () => setMax(maxWidth());
  window.addEventListener('resize', resize);
  onCleanup(() => window.removeEventListener('resize', resize));
  const clamp = (width: number) => Math.max(minWidth, Math.min(max(), Math.round(width)));
  const width = () => clamp(preferred());
  function save(value: number) {
    const next = clamp(value);
    setPreferred(next);
    try {
      localStorage.setItem(widthKey, String(next));
    } catch {
      // Storage can be disabled in the standalone preview.
    }
  }
  return { width, max, save };
}

export function RailSeparator(p: { size: ReturnType<typeof createRailSize> }) {
  const { width, max, save } = p.size;
  let start = 0;
  return (
    <div
      class="r-rail-resizer"
      role="separator"
      tabindex={0}
      aria-label="Resize app rail"
      aria-orientation="vertical"
      aria-valuemin={minWidth}
      aria-valuemax={max()}
      aria-valuenow={width()}
      aria-valuetext={width() + 'px'}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.preventDefault();
        start = width() - event.clientX;
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) save(start + event.clientX);
      }}
      onKeyDown={(event) => {
        const step = event.shiftKey ? 40 : 16;
        if (event.key === 'ArrowLeft') save(width() - step);
        else if (event.key === 'ArrowRight') save(width() + step);
        else if (event.key === 'Home') save(minWidth);
        else if (event.key === 'End') save(max());
        else return;
        event.preventDefault();
      }}
    />
  );
}
