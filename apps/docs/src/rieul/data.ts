import { createSignal } from 'solid-js';
import { scenes } from '../pages/examples/scenes';

export const tools = ['daemon', 'screen', 'files', 'apps', 'terminal'] as const;
export const names = {
  daemon: 'Daemon',
  screen: 'Screen',
  files: 'Files',
  apps: 'Apps',
  terminal: 'Terminal',
  processes: 'Processes',
  windows: 'Windows',
  execute: 'Execute',
  legacy: 'Agent',
};
export type Tool = keyof typeof names;
export type Device = 'desktop' | 'laptop' | 'mini' | 'server';
export type Connection = 'online' | 'offline' | 'unpaired' | 'connecting' | 'removed';
export type Entry = {
  id: string;
  parent: string;
  name: string;
  kind: 'Folder' | 'Image' | 'Markdown' | 'PDF' | 'Text' | 'Application' | 'Data';
  size: string;
  modified: string;
  scene?: number;
  text?: string;
  original?: string;
};
const readme = `# Coast to coast

Print sequence for the winter exhibition at **Studio 2**.

## Hanging order

1. Crossing — west wall
2. Before dawn — entrance
3. South fields — reading room
4. Last train — east wall

## Print notes

Use uncoated stock. Leave a 12 mm margin on the long edge.

> Check the blue on the proof in daylight.

Prepared by 최종찬`;

export function makeFiles(): Entry[] {
  const files: Entry[] = [];
  const add = (
    id: string,
    parent: string,
    name: string,
    kind: Entry['kind'],
    size: string,
    modified: string,
    extra?: Partial<Entry>,
  ) => files.push({ id, parent, name, kind, size, modified, ...extra });
  for (const [id, parent, name] of [
    ['users', 'root', 'Users'],
    ['applications', 'root', 'Applications'],
    ['system', 'root', 'System'],
    ['home', 'users', 'jongchan'],
    ['desktop', 'home', 'Desktop'],
    ['downloads', 'home', 'Downloads'],
    ['projects', 'home', 'Projects'],
    ['prints', 'projects', 'Field notes'],
    ['contact', 'projects', 'Contact sheets'],
    ['exports', 'prints', 'Exports'],
    ['proofs', 'prints', 'Print proofs'],
    ['source', 'prints', 'Source files'],
  ])
    add(id, parent, name, 'Folder', '—', 'Dec 19, 2026');
  add('cover', 'prints', 'Crossing.svg', 'Image', '128 KB', 'Today, 10:24', { scene: 0 });
  add('courtyard', 'prints', 'Courtyard.svg', 'Image', '224 KB', 'Today, 10:16', { scene: 1 });
  add('notes', 'prints', 'Exhibition.md', 'Markdown', '1 KB', 'Today, 09:50', { text: readme });
  add('train', 'prints', 'Last train.svg', 'Image', '192 KB', 'Yesterday, 17:32', { scene: 4 });
  add('guide', 'prints', 'Print guide.pdf', 'PDF', '2.8 MB', 'Yesterday, 16:08');
  add('list', 'prints', 'Production.txt', 'Text', '384 B', 'Dec 22, 2026', {
    text: 'Edition 03   /   Winter\n\nStock        Natural white, 240 gsm\nSize         420 × 594 mm\nQuantity     60 per print\n\nPick up the proofs at 14:30.\n',
  });
  add('hills', 'prints', 'South fields.svg', 'Image', '158 KB', 'Dec 21, 2026', { scene: 3 });
  add('palette', 'prints', 'Swatches.bin', 'Data', '384 B', 'Dec 18, 2026');
  add('archive', 'source', 'Original scans.tif', 'Data', '1.2 GB', 'Dec 16, 2026');
  add('press', 'applications', 'Print studio', 'Application', '38 MB', 'Dec 16, 2026');
  for (const [i, scene] of scenes.entries()) {
    add('export-' + i, 'exports', scene.title + '.png', 'Image', '1.2 MB', 'Yesterday, 14:10', { scene: i });
    add('proof-' + i, 'proofs', scene.title + ' v2.jpg', 'Image', '380 KB', 'Dec 14, 2026', { scene: i });
  }
  add('old', 'trash', 'Poster draft.svg', 'Image', '122 KB', 'Today, 11:20', {
    scene: 2,
    original: '~/Projects/Field notes',
  });
  add('old-list', 'trash', 'Prices.txt', 'Text', '224 B', 'Yesterday, 15:12', {
    original: '~/Desktop',
    text: 'A2      28,000 KRW\nA3      16,000 KRW',
  });
  return files;
}

export type AppEntry = {
  id: string;
  name: string;
  path: string;
  extensions: string;
  args: string;
  custom?: boolean;
};
function makeApps(): AppEntry[] {
  return [
    {
      id: 'press',
      name: 'Print studio',
      path: '/Applications/Print studio',
      extensions: '.pdf, .svg',
      args: '{file}',
      custom: true,
    },
    {
      id: 'preview',
      name: 'Preview',
      path: '/Applications/Preview',
      extensions: '.png, .jpg, .pdf',
      args: '{file}',
    },
    {
      id: 'writer',
      name: 'Text editor',
      path: '/Applications/Text editor',
      extensions: '.txt, .md',
      args: '{file}',
    },
    { id: 'files', name: 'File manager', path: '/System/Files', extensions: '', args: '' },
    { id: 'terminal', name: 'Terminal', path: '/System/Terminal', extensions: '', args: '' },
    { id: 'color', name: 'Color meter', path: '/System/Color meter', extensions: '', args: '' },
    { id: 'calendar', name: 'Calendar', path: '/Applications/Calendar', extensions: '.ics', args: '' },
    { id: 'music', name: 'Music', path: '/Applications/Music', extensions: '.wav, .mp3', args: '' },
  ];
}

export const clients = [
  {
    name: 'Studio laptop',
    type: 'Direct',
    last: 'This device',
    platform: 'Safari · macOS',
    device: 'laptop',
  },
  {
    name: 'Workshop PC',
    type: 'Cluster',
    last: '12 min ago',
    platform: 'Chrome · Windows',
    device: 'desktop',
  },
  { name: 'Reading room', type: 'Direct', last: 'Yesterday', platform: 'Firefox · Linux', device: 'mini' },
] as const;

export const processes = [
  [1, 'System', 0, 1.3, 49, 'System'],
  [112, 'Window server', 1, 8.3, 224, 'System'],
  [356, 'Rieul', 1, 1.2, 86, 'System'],
  [821, 'File manager', 1, 0.2, 127, 'jongchan'],
  [1280, 'Print studio', 1, 14.7, 843, 'jongchan'],
  [1292, 'Image renderer', 1280, 6.1, 218, 'jongchan'],
  [1293, 'Print spooler', 1280, 0.4, 52, 'jongchan'],
  [1318, 'Color converter', 1292, 0.9, 41, 'jongchan'],
  [1560, 'Terminal', 1, 0.1, 92, 'jongchan'],
  [1588, 'zsh', 1560, 0.0, 14, 'jongchan'],
  [1832, 'Text editor', 1, 0.6, 87, 'jongchan'],
  [2601, 'Preview', 1, 1.5, 302, 'jongchan'],
].map(([pid, name, parent, cpu, memory, user]) => ({
  pid: +pid,
  name: String(name),
  parent: +parent,
  cpu: +cpu,
  memory: +memory,
  user: String(user),
}));
export const windows = [
  { id: 22, title: 'Crossing.svg', pid: 1280, x: 185, y: 86, w: 1040, h: 720, state: 'Focused', scene: 0 },
  { id: 23, title: 'Field notes', pid: 821, x: 104, y: 48, w: 910, h: 620, state: 'Visible' },
  { id: 26, title: 'Production.txt', pid: 1832, x: 492, y: 125, w: 680, h: 540, state: 'Visible' },
  { id: 31, title: 'jongchan — zsh', pid: 1560, x: 326, y: 370, w: 770, h: 410, state: 'Minimized' },
  { id: 32, title: 'Print guide.pdf', pid: 2601, x: 290, y: 70, w: 560, h: 760, state: 'Minimized' },
];
export const cell = <T>(initial: T) => {
  const [read, write] = createSignal<T>(() => initial);
  return {
    get value() {
      return read();
    },
    set value(next: T) {
      write(() => next);
    },
  };
};
export type Session = {
  id: string;
  shell: string;
  owner: string;
  output: string[];
  history: string[];
  folder: string;
  ended: boolean;
};
export function listFolder(files: Entry[], folder: string) {
  const names = files
    .filter((file) => file.parent === folder)
    .map((file) => file.name + (file.kind === 'Folder' ? '/' : ''));
  const width = Math.max(1, ...names.map((name) => name.length)) + 2;
  const columns = Math.max(1, Math.min(3, Math.floor(56 / width)));
  const lines: string[] = [];
  for (let i = 0; i < names.length; i += columns) {
    lines.push(
      names
        .slice(i, i + columns)
        .map((name) => name.padEnd(width))
        .join('')
        .trimEnd(),
    );
  }
  return lines;
}

export function session(id: string, shell: string, files: Entry[], owner: string = clients[0].name): Session {
  const folder = 'prints';
  const path = filePath(files, folder);
  return {
    id,
    shell,
    owner,
    folder,
    ended: false,
    output: [
      'Last login: Sat Dec 26 09:41 on console',
      '❯ pwd',
      path,
      '',
      '❯ ls',
      ...listFolder(files, folder),
    ],
    history: ['pwd', 'ls'],
  };
}
export function machine(
  id: string,
  name: string,
  device: Device,
  os: string,
  status: Connection,
  options: { url?: string; version?: string; draft?: boolean } = {},
) {
  const url = options.url ?? 'https://' + id + '.example.invalid:9012';
  const shell = os.startsWith('Windows') ? 'PowerShell' : os.startsWith('macOS') ? 'zsh' : 'bash';
  const files = makeFiles();
  // Views of the same document share edits. A second machine has its own files.
  const drafts = new Map(
    files
      .filter((file) => file.text !== undefined)
      .map((file) => {
        const initial =
          options.draft && file.id === 'list' ? file.text + '\nLeave 12 mm on the long edge.\n' : undefined;
        return [file.id, cell<string | undefined>(initial)] as const;
      }),
  );
  return {
    id,
    os,
    shell,
    profile: cell({ name, url, device, shared: name, photo: '' }),
    status: cell(status),
    version: cell(options.version ?? '0.6.20'),
    files: cell(files),
    drafts,
    apps: cell(makeApps()),
    clients: cell<readonly (typeof clients)[number][]>([...clients]),
    sessions: cell([session('s1', shell, files), session('s2', shell, files, clients[1].name)]),
    stopped: cell<number[]>([]),
  };
}
export type Machine = ReturnType<typeof machine>;
export function pathParts(machine: Machine, item: string) {
  return parts(machine.files.value, item);
}

const trashPath = 'rieul://trash';

export function filePath(entries: Entry[], item: string) {
  const [root, ...rest] = parts(entries, item);
  const prefix = root.id === 'trash' ? trashPath : '';
  return [prefix, ...rest.map((node) => node.name)].join('/') || '/';
}

// Resolve against the current machine's live tree, including renamed files.
export function resolvePath(entries: Entry[], folder: string, value: string) {
  let path = value.trim();
  if (!path || path.startsWith('/')) folder = 'root';
  else if (path === '~' || path.startsWith('~/')) {
    folder = 'home';
    path = path.slice(1);
  } else if (path === trashPath || path.startsWith(trashPath + '/')) {
    folder = 'trash';
    path = path.slice(trashPath.length);
  }
  for (const name of path.split('/')) {
    if (!name) continue;
    const current = entries.find((entry) => entry.id === folder);
    if (current && current.kind !== 'Folder') return;
    if (name === '.') continue;
    if (name === '..') {
      folder = current?.parent ?? 'root';
      continue;
    }
    const child = entries.find(
      (entry) => entry.parent === folder && entry.name.toLowerCase() === name.toLowerCase(),
    );
    if (!child) return;
    folder = child.id;
  }
  return folder;
}

function parts(entries: Entry[], item: string): { id: string; name: string }[] {
  const result = [];
  let node = entries.find((f) => f.id === item);
  while (node) {
    result.unshift({ id: node.id, name: node.name });
    const parent = node.parent;
    if (parent === 'trash') return [{ id: 'trash', name: 'Trash' }, ...result];
    node = entries.find((f) => f.id === parent);
  }
  return [item === 'trash' ? { id: 'trash', name: 'Trash' } : { id: 'root', name: 'Root' }, ...result];
}
