import { For, Show, createMemo, createSignal, untrack } from 'solid-js';
import {
  Accordion,
  Alert,
  AlertDialog,
  Button,
  Checkbox,
  CopyButton,
  Dialog,
  FileUpload,
  Presence,
  type PresenceBindings,
  Progress,
  SearchField,
  SegmentedControl,
  Select,
  StatusDot,
  Table,
  TextField,
  Timer,
  TreeView,
} from 'iu';
import { capabilities } from './capabilities';
import { type Device, type Machine } from './data';
import { startPlace, type PanelProps } from './workspace';
import { Bar, ConnectionStatus, Facts, Glyph, MachineImage, Row, Section } from './ui';

const titles = {
  overview: 'Overview',
  clients: 'Clients',
  client: 'Client access',
  rpc: 'RPC support',
  cluster: 'Cluster',
  updates: 'Software update',
};
type Page = keyof typeof titles;
type Navigate = { go: (page: Page, key?: string) => void };

function support(host: Machine) {
  const legacy = host.version.value.startsWith('0.4');
  const groups = capabilities.map(({ id, label, names }) => {
    const methods = names.map((name) => {
      const windows =
        id === 'windowsRegistry' ||
        name.includes('WindowsFile') ||
        name.includes('WindowsDirectory') ||
        name.includes('WindowsApi');
      const supported = legacy ? undefined : !(windows && !host.os.startsWith('Windows')) && id !== 'agents';
      return { name, supported };
    });
    return { id, label, methods, count: methods.filter((m) => m.supported).length };
  });
  const total = groups.reduce((n, group) => n + group.methods.length, 0);
  const count = groups.reduce((n, group) => n + group.count, 0);
  return { groups, total, count, legacy, percent: Math.round((100 * count) / total) };
}

function Overview(p: PanelProps & Navigate & { edit: () => void }) {
  const { ws, tab, go } = p,
    host = tab.host;
  const profile = () => host.profile.value;
  const info = createMemo(() => support(host));
  const group = () => ws.cluster.value;
  const member = () => group()?.members.includes(host.id);
  const latest = () => host.version.value === '0.6.21' || host.version.value.startsWith('0.7');
  return (
    <div class="r-wrap">
      <div class="r-machine-header">
        <MachineImage host={host} large />
        <div class="r-space">
          <h1>{profile().shared}</h1>
          <span class="r-note">{profile().url}</span>
        </div>
        <Button onClick={p.edit}>
          <Glyph name="edit" />
          Edit
        </Button>
      </div>
      <div class="r-overview">
        <div>
          <Section title="Daemon information">
            <div class="r-version">
              <div>
                <strong>Version {host.version.value}</strong>
                <small>
                  {info().legacy
                    ? 'Manual update required'
                    : latest()
                      ? 'Up to date'
                      : 'Version 0.6.21 available'}
                </small>
              </div>
              <Button onClick={() => go('updates')}>
                {info().legacy || latest() ? 'Details' : 'Update'}
              </Button>
            </div>
            <Facts
              rows={[
                ['System', host.os],
                [
                  'Instance',
                  <div class="r-line">
                    <code class="r-cut">{host.id}-473af1</code>
                    <CopyButton
                      variant="ghost"
                      padding="fit"
                      aria-label="Copy instance"
                      text={host.id + '-473af1'}
                    />
                  </div>,
                ],
                ['Local time', 'Dec 26, 2026 · 18:42 KST'],
                ['Started', 'Dec 22, 2026 · 13:18 KST'],
                [
                  'Uptime',
                  <span>
                    4 days, <Timer elapsed={19440000} running label="Daemon uptime" />
                  </span>,
                ],
              ]}
            />
          </Section>
          <Section title="Management">
            <div class="r-rows">
              <Row title="Processes" icon="processes" onClick={() => ws.open(host, 'processes')} />
              <Row title="Windows" icon="windows" onClick={() => ws.open(host, 'windows')} />
            </div>
          </Section>
        </div>
        <div>
          <Section title="Cluster">
            <Row
              icon="net"
              title={member() ? group()!.name : 'Set up cluster'}
              detail={
                member()
                  ? (group()?.primary === host.id ? 'Primary' : 'Replica') +
                    ' · ' +
                    group()!.members.length +
                    ' machines'
                  : undefined
              }
              onClick={() => go('cluster')}
            />
          </Section>
          <Section
            title="Clients"
            actions={
              <Button variant="ghost" padding="fit" onClick={() => go('clients')}>
                View all
              </Button>
            }
          >
            <div class="r-rows">
              <For each={host.clients.value.slice(0, 3)} fallback={<p class="r-note">No paired clients</p>}>
                {(client) => (
                  <Row
                    title={client.name}
                    icon={client.device}
                    end={<small>{client.last}</small>}
                    onClick={() => go('client', client.name)}
                  />
                )}
              </For>
            </div>
          </Section>
          <Section title="RPC support">
            <button type="button" class="r-coverage" onClick={() => go('rpc')}>
              <span class="r-donut" aria-hidden="true">
                <Progress label="Supported" circular value={info().legacy ? 0 : info().percent} />
                <b>{info().legacy ? '—' : info().percent + '%'}</b>
              </span>
              <span class="r-row-copy">
                <strong>
                  {info().legacy
                    ? 'Support unknown'
                    : info().count + ' of ' + info().total + ' RPCs supported'}
                </strong>
                <small>View RPC details</small>
              </span>
              <Glyph name="right" />
            </button>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Appearance(p: PanelProps & { bindings: PresenceBindings; close: () => void }) {
  const host = p.tab.host;
  const current = untrack(() => host.profile.value);
  const [name, change] = createSignal(current.shared),
    [icon, choose] = createSignal<Device>(current.device);
  const [files, upload] = createSignal<readonly File[]>([]),
    [remove, clear] = createSignal(false);
  const [error, fail] = createSignal('');
  function save() {
    host.profile.value = {
      ...host.profile.value,
      shared: name().trim(),
      device: icon(),
      photo: files().length ? p.ws.photo(files()[0]) : remove() ? '' : current.photo,
    };
    p.ws.notify('Appearance saved');
    p.close();
  }
  return (
    <Dialog
      title="Edit appearance"
      {...p.bindings}
      onOpenChange={p.close}
      actions={() => (
        <>
          <Button variant="ghost" onClick={p.close}>
            Cancel
          </Button>
          <Button variant="primary" disabled={!name().trim()} onClick={save}>
            Save
          </Button>
        </>
      )}
    >
      <div class="r-stack">
        <TextField label="Daemon name" maxlength={42} value={name()} onValueChange={change} />
        <div class="r-stack">
          <strong>Icon</strong>
          <div class="r-buttons" role="group" aria-label="Machine icon">
            <For each={['desktop', 'laptop', 'server', 'mini'] as const}>
              {(device) => (
                <Button
                  aria-label={device}
                  title={device}
                  aria-pressed={device === icon() ? 'true' : 'false'}
                  variant={device === icon() ? 'primary' : 'secondary'}
                  onClick={() => choose(device)}
                >
                  <Glyph name={device} size="1.55em" />
                </Button>
              )}
            </For>
          </div>
        </div>
        {current.photo && !remove() && <Button onClick={() => clear(true)}>Remove photo</Button>}
        <FileUpload
          label="Photo"
          accept="image/jpeg,image/png,image/webp"
          maxSize={5 * 1024 * 1024}
          value={files()}
          onValueChange={(items) => {
            fail('');
            upload(items);
          }}
          onReject={() => fail('Use a PNG, JPEG or WebP under 5 MB.')}
        />
        {error() && (
          <p role="alert" class="r-error">
            {error()}
          </p>
        )}
      </div>
    </Dialog>
  );
}

function Updates(p: PanelProps) {
  const { ws, tab } = p,
    host = tab.host;
  const [beta, include] = createSignal(false),
    [busy, check] = createSignal(false);
  const [progress, set] = createSignal<number>(),
    [error, fail] = createSignal('');
  const version = () => (beta() ? '0.7.0-beta.1' : '0.6.21');
  const legacy = () => host.version.value.startsWith('0.4');
  const current = () => host.version.value === version() || (!beta() && host.version.value.startsWith('0.7'));
  function install() {
    const release = version();
    fail('');
    function advance(n: number) {
      if (host.status.value !== 'online') {
        fail('Update interrupted. Reconnect and retry.');
        set(undefined);
        return;
      }
      set(n);
      if (n === 100) {
        host.version.value = release;
        ws.notify('Updated to ' + release);
        set(undefined);
      } else ws.later(() => advance(n + 10), 180);
    }
    advance(0);
  }
  return (
    <div class="r-narrow-page r-stack">
      <h1>Rieul {host.version.value}</h1>
      {legacy() ? (
        <Alert title="Update management unavailable">
          This daemon predates automatic updates. Install a newer version on {host.profile.value.name} to use
          this feature.
        </Alert>
      ) : (
        <>
          <Checkbox
            label="Include pre-releases"
            checked={beta()}
            disabled={progress() != null || busy()}
            onChange={(e) => include(e.currentTarget.checked)}
          />
          <div class="r-version">
            <div>
              <strong>{current() ? 'Up to date' : 'Rieul ' + version()}</strong>
              <small>
                {current() ? 'Latest installed version' : 'Display and preview fixes'}
              </small>
            </div>
            <Show when={progress() == null && !current()}>
              <Button variant="primary" disabled={busy()} onClick={install}>
                {error() ? 'Retry' : 'Install update'}
              </Button>
            </Show>
          </div>
          {error() && (
            <p role="alert" class="r-error">
              {error()}
            </p>
          )}
          {progress() != null ? (
            <>
              <Progress label="Installing" value={progress()} />
              <output>
                {progress()! < 70 ? 'Downloading' : 'Restarting'} · {progress()}%
              </output>
            </>
          ) : (
            <div class="r-buttons">
              <Button
                loading={busy()}
                onClick={() => {
                  check(true);
                  ws.later(() => {
                    check(false);
                    ws.notify(current() ? 'Up to date' : version() + ' available');
                  }, 650);
                }}
              >
                <Glyph name="refresh" />
                Check for updates
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Cluster(p: PanelProps) {
  const { ws, tab } = p,
    host = tab.host;
  const [mode, choose] = createSignal(ws.screen === 'join' ? 'join' : 'create');
  const [name, rename] = createSignal('Workshop');
  const others = () =>
    ws.machines.value.filter((machine) => machine !== host && machine.status.value === 'online');
  const [target, point] = createSignal(untrack(() => others()[0]?.id ?? ''));
  const [confirm, prompt] = createSignal<{ transfer: boolean; message: string }>();
  const group = () => ws.cluster.value;
  const active = () => !!group()?.members.includes(host.id);
  const primary = () => group()?.primary === host.id;
  const member = (id: string) => ws.machines.value.find((m) => m.id === id);
  const label = (id: string) => member(id)?.profile.value.name ?? 'Removed machine';
  const replicas = () => group()?.members.filter((id) => id !== group()?.primary) ?? [];
  const [selected, select] = createSignal('');
  const candidate = () => (replicas().includes(selected()) ? selected() : replicas()[0]);
  function create() {
    const join = mode() === 'join';
    if (join && !target()) return;
    const other = group();
    ws.cluster.value =
      join && other
        ? { ...other, members: [...other.members, host.id] }
        : {
            name: name().trim(),
            primary: join ? target() : host.id,
            members: join ? [target(), host.id] : [host.id],
          };
    ws.notify(join ? 'Joined cluster' : 'Cluster created');
  }
  function apply() {
    const current = group();
    if (!current) return;
    if (confirm()?.transfer) {
      const next = candidate();
      ws.cluster.value = { ...current, primary: next };
      ws.notify('Primary transferred to ' + label(next));
    } else {
      const members = current.members.filter((id) => id !== host.id);
      ws.cluster.value = members.length
        ? { ...current, members, primary: primary() ? members[0] : current.primary }
        : null;
      ws.notify('Left ' + current.name);
      choose('join');
    }
    prompt(undefined);
  }
  return (
    <div class="r-narrow-page r-stack">
      {active() ? (
        <>
          <h1>{group()!.name}</h1>
          <Section title="Topology">
            <TreeView
              label="Cluster topology"
              defaultExpanded={[group()!.primary]}
              value={selected() || host.id}
              onValueChange={(value) => select(String(value))}
              items={[
                {
                  label: label(group()!.primary) + ' · Primary',
                  value: group()!.primary,
                  icon: <Glyph name="net" />,
                  children: replicas().map((id) => ({
                    label: label(id) + ' · Replica',
                    value: id,
                    icon: <Glyph name="desktop" />,
                  })),
                },
              ]}
            />
            <div class="r-rows">
              <For each={group()!.members}>
                {(id) => (
                  <Row
                    title={label(id)}
                    detail={id === group()!.primary ? 'Primary' : 'Replica'}
                    end={<ConnectionStatus text status={member(id)?.status.value ?? 'removed'} />}
                    onClick={() => {
                      const m = member(id);
                      if (m) ws.open(m, 'daemon');
                    }}
                  />
                )}
              </For>
            </div>
          </Section>
          <div class="r-buttons">
            {primary() && replicas().length > 0 && (
              <Button
                onClick={() =>
                  prompt({
                    transfer: true,
                    message: label(candidate()) + ' will become the primary machine.',
                  })
                }
              >
                Transfer primary
              </Button>
            )}
            {primary() && others().some((m) => !group()!.members.includes(m.id)) && (
              <Button
                onClick={() => {
                  const machine = others().find((m) => !group()!.members.includes(m.id))!;
                  ws.cluster.value = { ...group()!, members: [...group()!.members, machine.id] };
                  ws.notify(machine.profile.value.name + ' joined');
                }}
              >
                Add replica
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={() =>
                prompt({
                  transfer: false,
                  message: host.profile.value.name + ' will leave ' + group()!.name + '.',
                })
              }
            >
              Leave cluster
            </Button>
          </div>
        </>
      ) : (
        <>
          <h1>Set up a cluster</h1>
          <SegmentedControl
            label="Cluster action"
            value={mode()}
            onValueChange={choose}
            options={[
              { value: 'create', label: 'Create' },
              { value: 'join', label: 'Join' },
            ]}
          />
          {mode() === 'create' ? (
            <TextField label="Cluster name" value={name()} onValueChange={rename} />
          ) : (
            <Select
              label="Primary machine"
              options={others().map((m) => ({ label: m.profile.value.name, value: m.id }))}
              value={target()}
              onValueChange={(v) => point(String(v))}
            />
          )}
          <div class="r-buttons">
            <Button
              variant="primary"
              onClick={create}
              disabled={mode() === 'join' ? !target() : !name().trim()}
            >
              {mode() === 'join' ? 'Join cluster' : 'Create cluster'}
            </Button>
          </div>
        </>
      )}
      <Presence when={confirm()}>
        {(operation, bindings) => (
          <AlertDialog
            {...bindings}
            title={operation.transfer ? 'Transfer primary?' : 'Leave cluster?'}
            confirmLabel={operation.transfer ? 'Transfer' : 'Leave cluster'}
            onOpenChange={() => prompt(undefined)}
            onConfirm={apply}
          >
            {operation.message}
          </AlertDialog>
        )}
      </Presence>
    </div>
  );
}

function Clients(p: PanelProps & Navigate & { detail: boolean }) {
  const { tab, ws, go } = p,
    host = tab.host;
  const selected = () => host.clients.value.find((client) => client.name === tab.place.value.key);
  const [request, confirm] = createSignal<string>();
  const sessions = () => host.sessions.value.filter((s) => s.owner === selected()?.name && !s.ended);
  function apply() {
    const revoke = request() === 'revoke',
      client = selected();
    host.sessions.value = host.sessions.value.map((s) =>
      (revoke ? s.owner === client?.name : s.id === request()) ? { ...s, ended: true } : s,
    );
    if (revoke) {
      host.clients.value = host.clients.value.filter((other) => other !== client);
      go('clients');
    }
    confirm(undefined);
    ws.notify(revoke ? 'Access revoked' : 'Session ended');
  }
  return (
    <div class="r-narrow-page">
      <Show
        when={p.detail && selected()}
        keyed
        fallback={
          <Section title="Paired clients">
            <div class="r-rows">
              <For each={host.clients.value} fallback={<p>No paired clients</p>}>
                {(client) => (
                  <Row
                    title={client.name}
                    icon={client.device}
                    detail={client.platform + ' · ' + client.type}
                    end={<small>{client.last}</small>}
                    onClick={() => go('client', client.name)}
                  />
                )}
              </For>
            </div>
          </Section>
        }
      >
        {(client) => (
          <>
            <Section title={client.name}>
              <Facts
                rows={[
                  ['Platform', client.platform],
                  ['Access', client.type + ' approval'],
                  [
                    'Approved by',
                    client.type === 'Direct' ? '최종찬' : (ws.cluster.value?.name ?? 'Workshop'),
                  ],
                  ['Last active', client.last],
                  ['Access expires', 'Dec 19, 2027'],
                ]}
              />
            </Section>
            <Section title="Terminal sessions">
              <div class="r-rows">
                <For each={sessions()} fallback={<p class="r-note">No active sessions</p>}>
                  {(s) => (
                    <div class="r-session">
                      <StatusDot label="Running" tone="success" />
                      <strong>
                        {s.shell} · {s.id}
                      </strong>
                      <div class="r-space" />
                      <Button onClick={() => ws.open(host, 'terminal', { key: s.id })}>Open</Button>
                      <Button variant="ghost" onClick={() => confirm(s.id)}>
                        Close
                      </Button>
                    </div>
                  )}
                </For>
              </div>
            </Section>
            <Button variant="danger" onClick={() => confirm('revoke')}>
              Revoke access
            </Button>
            <Presence when={request()}>
              {(operation, bindings) => (
                <AlertDialog
                  {...bindings}
                  onOpenChange={() => confirm(undefined)}
                  title={operation === 'revoke' ? 'Revoke client access?' : 'End terminal session?'}
                  confirmLabel={operation === 'revoke' ? 'Revoke access' : 'End session'}
                  onConfirm={apply}
                >
                  {operation === 'revoke'
                    ? client.name + ' will lose access to this machine and its sessions.'
                    : 'Session ' + operation + ' will end on ' + host.profile.value.name + '.'}
                </AlertDialog>
              )}
            </Presence>
          </>
        )}
      </Show>
    </div>
  );
}

function Rpc(p: PanelProps) {
  const info = createMemo(() => support(p.tab.host));
  const [query, filter] = createSignal(''),
    [unsupported, restrict] = createSignal(false);
  const groups = createMemo(() =>
    info()
      .groups.map((group) => ({
        ...group,
        visible: group.methods.filter(
          (m) =>
            (group.label + ' ' + m.name).toLowerCase().includes(query().trim().toLowerCase()) &&
            (!unsupported() || m.supported === false),
        ),
      }))
      .filter((group) => group.visible.length),
  );
  return (
    <div class="r-narrow-page r-stack">
      <h1>{info().legacy ? 'Support unknown' : info().count + ' of ' + info().total + ' RPCs supported'}</h1>
      {!info().legacy && <Progress label="RPC support" max={info().total} value={info().count} />}
      <SearchField
        placeholder="Search methods"
        aria-label="Search methods"
        value={query()}
        onValueChange={filter}
      />
      {!info().legacy && (
        <Checkbox
          label="Unsupported only"
          checked={unsupported()}
          onChange={(e) => restrict(e.currentTarget.checked)}
        />
      )}
      <Show when={groups().length} fallback={<p>No matching methods</p>}>
        <Accordion
          items={groups().map((group) => ({
            value: group.id,
            label:
              group.label +
              '  ·  ' +
              (info().legacy ? 'Unknown' : group.count + ' / ' + group.methods.length),
            content: (
              <Table aria-label={group.label + ' methods'} class="r-rpc">
                <tbody>
                  <For each={group.visible}>
                    {(method) => (
                      <tr>
                        <th scope="row">
                          <code>{method.name}</code>
                        </th>
                        <td>
                          {method.supported === false ? (
                            <StatusDot showLabel tone="warning" label="Unsupported" />
                          ) : method.supported ? (
                            'Supported'
                          ) : (
                            'Unknown'
                          )}
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </Table>
            ),
          }))}
          multiple
        />
      </Show>
    </div>
  );
}

export function Daemon(p: PanelProps) {
  const { ws, tab } = p,
    start = startPlace(tab);
  const [edit, show] = createSignal(start.page === 'appearance');
  const page = () => {
    const key = tab.place.value.page;
    if (key === 'join') return 'cluster';
    return key && key in titles ? (key as Page) : 'overview';
  };
  const go = (page: Page, key?: string) => {
    tab.place.value = { page, key };
  };
  return (
    <>
      <Bar
        title={titles[page()]}
        parent={page() === 'client' ? 'Clients' : 'Daemon'}
        back={page() === 'overview' ? undefined : () => go(page() === 'client' ? 'clients' : 'overview')}
      >
        <ConnectionStatus status={tab.host.status.value} text />
      </Bar>
      <Show when={page()} keyed>
        {(part) => (
          <div class="r-scroll r-pad r-enter">
            {part === 'overview' && <Overview ws={ws} tab={tab} go={go} edit={() => show(true)} />}
            {part === 'updates' && <Updates ws={ws} tab={tab} />}
            {part === 'cluster' && <Cluster ws={ws} tab={tab} />}
            {(part === 'clients' || part === 'client') && (
              <Clients ws={ws} tab={tab} go={go} detail={part === 'client'} />
            )}
            {part === 'rpc' && <Rpc ws={ws} tab={tab} />}
          </div>
        )}
      </Show>
      <Presence when={edit()}>
        {(_, bindings) => (
          <Appearance
            bindings={bindings}
            ws={ws}
            tab={tab}
            close={() => {
              show(false);
              go('overview');
            }}
          />
        )}
      </Presence>
    </>
  );
}
