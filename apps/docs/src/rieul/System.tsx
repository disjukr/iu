import { For, Show, createMemo, createSignal } from 'solid-js';
import {
  AlertDialog,
  Button,
  CopyButton,
  Presence,
  SearchField,
  StatusDot,
  Table,
  Tabs,
  TreeView,
  type TreeNode,
} from 'iu';
import { scenes } from '../pages/examples/scenes';
import { processes, windows, type Machine } from './data';
import { Bar, Blank, Facts, Glyph, IconButton, Row, Section } from './ui';
import type { PanelProps } from './workspace';

type Process = (typeof processes)[number];
type WindowItem = (typeof windows)[number];
const processName = (pid: number) => processes.find((item) => item.pid === pid)?.name;
const live = (host: Machine) => processes.filter((item) => !host.stopped.value.includes(item.pid));
function tree(list: Process[], parent?: number): TreeNode[] {
  return list
    .filter((item) =>
      parent !== undefined ? item.parent === parent : !list.some((other) => other.pid === item.parent),
    )
    .map((item) => ({
      value: String(item.pid),
      label: item.name + ' · ' + item.pid,
      children: tree(list, item.pid),
    }));
}
const icon = (pid: number) =>
  pid === 1280
    ? 'print'
    : pid === 821
      ? 'files'
      : pid === 1560
        ? 'terminal'
        : pid === 1832
          ? 'text'
          : pid === 2601
            ? 'photo'
            : 'box';

function ProcessDetails(
  p: PanelProps & { process: Process; stop: (entry: Process) => void; open: (pid?: number) => void },
) {
  const { ws, tab } = p,
    host = tab.host,
    entry = p.process;
  const children = () => tree(live(host), entry.pid);
  const files = () => host.files.value.filter((file) => ['cover', 'list', 'guide'].includes(file.id));
  const related = windows.filter((w) => w.pid === entry.pid);
  const parent = () => live(host).find((item) => item.pid === entry.parent);
  return (
    <div class="r-scroll r-pad r-enter">
      <div class="r-narrow-page">
        <div class="r-process-heading">
          <span class="r-app-icon">
            <Glyph name={icon(entry.pid)} size="1.6em" />
          </span>
          <div class="r-space">
            <h1>{entry.name}</h1>
            <span class="r-note">PID {entry.pid}</span>
          </div>
          <Button variant="danger" disabled={entry.user === 'System'} onClick={() => p.stop(entry)}>
            Stop process
          </Button>
        </div>
        <Section title="Process information">
          <Facts
            rows={[
              ['User', entry.user],
              ['CPU', entry.cpu.toFixed(1) + '%'],
              ['Memory', entry.memory + ' MB'],
              [
                'Parent',
                parent() ? (
                  <Button variant="ghost" padding="fit" onClick={() => p.open(entry.parent)}>
                    {parent()!.name} · {entry.parent}
                    <Glyph name="right" />
                  </Button>
                ) : (
                  '—'
                ),
              ],
              [
                'Application',
                <Button
                  variant="ghost"
                  padding="fit"
                  onClick={() =>
                    ws.open(host, 'files', {
                      key: entry.user === 'System' ? 'system' : 'applications',
                    })
                  }
                >
                  <Glyph name="files" />
                  Show in Files
                </Button>,
              ],
            ]}
          />
          <For each={related}>
            {(win) => (
              <Row
                title={win.title}
                icon="windows"
                detail="Window"
                onClick={() => ws.open(host, 'windows', { key: String(win.id) })}
              />
            )}
          </For>
        </Section>
        <Tabs
          label="Process details"
          items={[
            {
              value: 'children',
              label: 'Children',
              content: children().length ? (
                <TreeView
                  label="Child processes"
                  defaultExpanded={children().map((t) => t.value)}
                  items={children()}
                  onValueChange={(pid) => p.open(Number(pid))}
                />
              ) : (
                <p class="r-note">No child processes</p>
              ),
            },
            {
              value: 'resources',
              label: 'Resources',
              content: (
                <div class="r-rows">
                  <For each={files()}>
                    {(file) => (
                      <Row
                        icon="text"
                        title={file.name}
                        end={<small>{file.size}</small>}
                        onClick={() => ws.open(host, 'files', { key: file.id })}
                      />
                    )}
                  </For>
                </div>
              ),
            },
            {
              value: 'sockets',
              label: 'Sockets',
              content: (
                <Facts
                  rows={[
                    ['Local service', 'Print queue'],
                    ['Transport', 'Local socket'],
                    ['State', 'Connected'],
                  ]}
                />
              ),
            },
            {
              value: 'modules',
              label: 'Modules',
              content: (
                <Facts
                  rows={[
                    ['Image I/O', '2.3.1'],
                    ['Text layout', '4.1.0'],
                    ['Color management', '2.0.4'],
                  ]}
                />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
}

export function Processes(p: PanelProps) {
  const { tab, ws } = p,
    host = tab.host;
  const [stopping, confirm] = createSignal<Process>();
  const [query, filter] = createSignal(''),
    [nested, toggle] = createSignal(false);
  const columns = [
    ['name', 'Process'],
    ['pid', 'PID'],
    ['cpu', 'CPU'],
    ['memory', 'Memory'],
    ['user', 'User'],
  ] as const;
  const [sort, order] = createSignal<(typeof columns)[number][0]>('cpu'),
    [asc, direction] = createSignal(false);
  const selected = () => live(host).find((item) => String(item.pid) === tab.place.value.key);
  const rows = createMemo(() =>
    live(host)
      .filter((entry) =>
        (entry.name + ' ' + entry.pid + ' ' + entry.user)
          .toLowerCase()
          .includes(query().trim().toLowerCase()),
      )
      .sort((a, b) => {
        const x = a[sort()],
          y = b[sort()];
        return (typeof x === 'string' ? x.localeCompare(String(y)) : x - Number(y)) * (asc() ? 1 : -1);
      }),
  );
  function open(id?: number) {
    tab.place.value = { key: id == null ? undefined : String(id) };
  }
  return (
    <>
      <Bar
        title={selected()?.name ?? 'Processes'}
        parent={selected() ? 'Processes' : undefined}
        back={selected() ? () => open() : undefined}
      >
        {!selected() && (
          <>
            <IconButton
              label={nested() ? 'Show list' : 'Show tree'}
              icon={nested() ? 'list' : 'net'}
              pressed={nested()}
              onClick={() => toggle(!nested())}
            />
            <IconButton
              label="Refresh processes"
              icon="refresh"
              onClick={() => ws.notify(live(host).length + ' processes')}
            />
          </>
        )}
      </Bar>
      <Show
        when={selected()}
        keyed
        fallback={
          <>
            <div class="r-find">
              <SearchField
                aria-label="Search processes"
                placeholder="Name, PID or user"
                value={query()}
                onValueChange={filter}
              />
            </div>
            <div class="r-scroll r-system">
              {!rows().length ? (
                <Blank title="No matching processes" icon="search" />
              ) : nested() ? (
                <TreeView
                  label="Process tree"
                  items={tree(rows())}
                  defaultExpanded={rows().map((entry) => String(entry.pid))}
                  onValueChange={(pid) => open(Number(pid))}
                />
              ) : (
                <Table interactive class="r-table" aria-label="Processes">
                  <thead>
                    <tr>
                      <For each={columns}>
                        {([col, label]) => (
                          <th
                            scope="col"
                            data-sys={col}
                            aria-sort={col === sort() ? (asc() ? 'ascending' : 'descending') : undefined}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                direction(col !== sort() || !asc());
                                order(col);
                              }}
                            >
                              {label}
                              {col === sort() && <Glyph name={asc() ? 'up' : 'down'} size="1em" />}
                            </button>
                          </th>
                        )}
                      </For>
                    </tr>
                  </thead>
                  <tbody>
                    <For each={rows()}>
                      {(entry) => (
                        <tr onClick={() => open(entry.pid)}>
                          <td>
                            <button type="button" class="r-filename">
                              <Glyph name={icon(entry.pid)} />
                              <span class="r-cut">{entry.name}</span>
                            </button>
                          </td>
                          <td data-sys="pid">{entry.pid}</td>
                          <td data-sys="cpu">{entry.cpu.toFixed(1)}%</td>
                          <td data-sys="memory">{entry.memory} MB</td>
                          <td data-sys="user">{entry.user}</td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </Table>
              )}
            </div>
            <footer class="r-status">
              <span>{rows().length} processes</span>
              <span>{host.profile.value.name}</span>
            </footer>
          </>
        }
      >
        {(proc) => <ProcessDetails ws={ws} tab={tab} process={proc} open={open} stop={confirm} />}
      </Show>
      <Presence when={stopping()}>
        {(entry, bindings) => (
          <AlertDialog
            {...bindings}
            title={'Stop ' + entry.name + '?'}
            onOpenChange={() => confirm(undefined)}
            onConfirm={() => {
              host.stopped.value = [...host.stopped.value, entry.pid];
              open();
              ws.notify(entry.name + ' stopped');
            }}
            confirmLabel="Stop process"
          >
            Its windows will close in this example.
          </AlertDialog>
        )}
      </Presence>
    </>
  );
}

function WindowDetails(p: PanelProps & { window: WindowItem }) {
  const item = p.window,
    host = p.tab.host;
  return (
    <div class="r-scroll r-pad r-enter">
      <div class="r-narrow-page">
        <div class="r-process-heading">
          <span class="r-app-icon">
            <Glyph name={icon(item.pid)} size="1.5em" />
          </span>
          <div class="r-space">
            <h1>{item.title}</h1>
            <small>Window {item.id}</small>
          </div>
          <StatusDot label={item.state} tone={item.state === 'Focused' ? 'success' : 'neutral'} showLabel />
        </div>
        <div class="r-placement" aria-label="Window position" role="img">
          <div
            style={{
              left: item.x / 16 + '%',
              top: item.y / 10 + '%',
              width: item.w / 16 + '%',
              height: item.h / 10 + '%',
            }}
          >
            {item.scene !== undefined ? (
              <img alt="" src={scenes[item.scene].src} width="960" height="600" />
            ) : (
              <Glyph name={icon(item.pid)} size="2.5em" />
            )}
          </div>
        </div>
        <Facts
          rows={[
            ['Position', item.x + ', ' + item.y],
            ['Size', item.w + ' × ' + item.h],
            ['Visible', item.state === 'Minimized' ? 'No' : 'Yes'],
            [
              'Window ID',
              <span>
                {item.id} <CopyButton text={String(item.id)} aria-label="Copy window ID" variant="ghost" />
              </span>,
            ],
          ]}
        />
        <Row
          title={processName(item.pid) ?? 'Process'}
          icon="processes"
          detail={'PID ' + item.pid}
          onClick={() => p.ws.open(host, 'processes', { key: String(item.pid) })}
        />
      </div>
    </div>
  );
}

export function Windows(p: PanelProps) {
  const { ws, tab } = p;
  const [query, filter] = createSignal('');
  const available = () => windows.filter((win) => !tab.host.stopped.value.includes(win.pid));
  const selected = () => available().find((item) => String(item.id) === tab.place.value.key);
  const results = () =>
    available().filter((win) =>
      (win.title + ' ' + processName(win.pid) + ' ' + win.pid)
        .toLowerCase()
        .includes(query().trim().toLowerCase()),
    );
  return (
    <>
      <Bar
        title={selected()?.title ?? 'Windows'}
        parent={selected() ? 'Windows' : undefined}
        back={
          selected()
            ? () => {
                tab.place.value = {};
              }
            : undefined
        }
      >
        {!selected() && (
          <IconButton
            label="Refresh windows"
            icon="refresh"
            onClick={() => ws.notify(available().length + ' windows')}
          />
        )}
      </Bar>
      <Show
        when={selected()}
        keyed
        fallback={
          <>
            <div class="r-find">
              <SearchField
                aria-label="Search windows"
                placeholder="Title, process or PID"
                value={query()}
                onValueChange={filter}
              />
            </div>
            <div class="r-scroll r-system">
              <Table interactive class="r-table" aria-label="Windows">
                <thead>
                  <tr>
                    <th scope="col">Window</th>
                    <th data-sys="owner" scope="col">
                      Process
                    </th>
                    <th data-sys="pid" scope="col">
                      PID
                    </th>
                    <th data-sys="size" scope="col">
                      Size
                    </th>
                    <th data-sys="state" scope="col">
                      State
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <For each={results()}>
                    {(win) => (
                      <tr
                        onClick={() => {
                          tab.place.value = { key: String(win.id) };
                        }}
                      >
                        <td>
                          <button type="button" class="r-filename">
                            <Glyph name={icon(win.pid)} />
                            <span class="r-cut">{win.title}</span>
                          </button>
                        </td>
                        <td data-sys="owner">{processName(win.pid)}</td>
                        <td data-sys="pid">{win.pid}</td>
                        <td data-sys="size">
                          {win.w} × {win.h}
                        </td>
                        <td data-sys="state">
                          {win.state === 'Focused' ? (
                            <StatusDot tone="success" label="Focused" showLabel />
                          ) : (
                            win.state
                          )}
                        </td>
                      </tr>
                    )}
                  </For>
                </tbody>
              </Table>
              {!results().length && <Blank title="No matching windows" icon="search" />}
            </div>
            <footer class="r-status">
              <span>{results().length} windows</span>
              <span>{tab.host.profile.value.name}</span>
            </footer>
          </>
        }
      >
        {(item) => <WindowDetails ws={ws} tab={tab} window={item} />}
      </Show>
    </>
  );
}
