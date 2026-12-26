// Build a portable, offline reference reader. No network or package install needed.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const read = (file) => readFileSync(resolve(root, file), 'utf8').trim();
function table(file) {
  const [head, ...lines] = read(file).split(/\r?\n/);
  const columns = head.split('\t');
  return lines.map((line, i) => {
    const values = line.split('\t');
    assert.equal(values.length, columns.length, file + ' line ' + (i + 2));
    return Object.fromEntries(columns.map((key, j) => [key, values[j]]));
  });
}
const evidence = (name) => table('evidence/' + name + '.tsv');
const sum = (list, key) => list.reduce((n, row) => n + Number(row[key]), 0);
const usage = evidence('use').filter((row) => /^[A-Z]/.test(row.component));
const examples = evidence('examples');
const props = evidence('props');
const gallery = evidence('gallery');
const buttons = evidence('buttons');
const measurements = [
  ...buttons.map((row) => ({ component: 'Button', ...row })),
  ...evidence('controls'),
  ...evidence('overlays'),
];
const apps = evidence('apps');
const groups = evidence('button-groups');
const refs = table('links.tsv');
const web = new Set();
for (const { url, match, topic, source } of refs) {
  assert.equal(new URL(url).protocol, 'https:');
  assert(['direct', 'related'].includes(match) && topic && source, url);
  web.add(url);
}
const notes = new Map();
let group;
for (const line of read('guide.md').split('\n')) {
  if (line.startsWith('## ')) group = line.slice(3);
  if (!/^\| [A-Z]\w+ \|/.test(line)) continue;
  const [name, label, sources, observe, trial] = line.slice(2, -2).split(' | ');
  const picks = [...sources.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)].map((m) => m[2]);
  assert(group && label && trial && observe && !notes.has(name), line);
  assert.equal(new Set(picks).size, 3, name);
  notes.set(name, { group, label, observe, trial, picks });
}
const families = {
  AvatarGroup: 'Avatar',
  Icon: 'Button',
  ChatMessageMetadata: 'ChatMessage',
  CopyButton: 'Clipboard',
  CodeBlock: 'Code',
  Input: 'TextField',
  Radio: 'RadioGroup',
  Heading: 'Typography',
  Text: 'Typography',
  Highlight: 'Typography',
  Prose: 'Typography',
  Quote: 'Typography',
  Paragraph: 'Typography',
};
// The measurements and usage inventory describe c947f91. Entries sourced
// from the later Rieul study have separate references and no baseline counts.
const todo = [...read('../../todo.md').matchAll(/^- \[x\] \*\*(\w+)\*\*(.*)$/gm)]
  .filter(([, , source]) => !source.includes('](research/rieul/README.md)'))
  .map(([, name]) => name);
const index = usage.map(({ component: name, apps: projects, files, uses }) => {
  const note = notes.get(name);
  assert(note, 'Missing entry for ' + name);
  const family = families[name] ?? name;
  const references = refs
    .filter((r) => r.component === name)
    .map(({ component, ...r }) => ({
      ...r,
      pick: note.picks.indexOf(r.url) + 1,
    }));
  const unique = new Set(references.map((r) => r.url));
  assert.equal(unique.size, references.length, name + ' duplicate reference');
  assert(
    unique.size >= 10 &&
      new Set(references.filter((r) => r.match === 'direct').map((r) => new URL(r.url).hostname)).size >= 5,
    name + ' coverage',
  );
  for (const url of note.picks) assert(unique.has(url), name + ' missing ' + url);
  const appLinks = examples.filter((x) => x.component === name);
  assert.equal(appLinks.length, Number(projects), name + ' apps');
  assert.equal(sum(appLinks, 'files'), Number(files), name + ' files');
  assert.equal(sum(appLinks, 'uses'), Number(uses), name + ' instances');
  for (const e of appLinks) {
    const commit = apps.find((a) => e.repository === a.repository)?.commit;
    assert(e.example.startsWith('https://github.com/' + e.repository + '/blob/' + commit + '/'));
    assert(/#L\d+$/.test(e.example));
  }
  const category = references.find((r) => r.type === 'gallery' && r.match === 'direct')?.url;
  const survey = gallery.find((r) => category && category.replace(/\/$/, '') === r.url.replace(/\/$/, ''));
  assert(!category || survey, name + ' category');
  const measured = measurements
    .filter((r) => r.component === name)
    .map(({ component, ...m }) => ({ ...m, frames: {} }));
  assert.equal(
    measured.length,
    new Set(measured.map((r) => r.system)).size,
    name + ' duplicated measurement',
  );
  for (const m of measured) {
    assert(
      m.system === 'iu'
        ? m.url.startsWith('#/components/')
        : references.some((r) => r.source === m.system && r.url === m.url),
      name + ' ' + m.url,
    );
  }
  return {
    name,
    family,
    group: note.group,
    label: note.label,
    observe: note.observe,
    trial: note.trial,
    projects: +projects,
    files: +files,
    uses: +uses,
    survey,
    references,
    appLinks,
    images: [],
    measured,
    props: props
      .filter(
        (r) =>
          r.component === name &&
          !['key', 'className', 'ref', 'style', '{...}', 'data-testid'].includes(r.attribute),
      )
      .slice(0, 6),
  };
});
assert.deepEqual(new Set(todo), new Set(index.map((x) => x.family)), 'Mismatch with todo.md');
assert.equal(notes.size, index.length);
assert.equal(index.flatMap((x) => x.references).length, refs.length);
assert.equal(usage.length, new Set(usage.map((x) => x.component)).size);
assert.equal(index.flatMap((i) => i.measured).length, measurements.length);
// Keep the paired observations usable with just the tracked sources. Derive
// the intersection from the study, independently of any local image files.
const examplesBySource = new Map();
const previews = evidence('previews').filter((r) => r.sample === 'example');
for (const { component, system, url } of previews) {
  if (!examplesBySource.has(component)) examplesBySource.set(component, new Map());
  const sources = examplesBySource.get(component);
  assert(!sources.has(system), component + ' duplicate ' + system);
  if (system !== 'iu')
    assert(
      refs.some((r) => r.component === component && r.source === system && r.url === url),
      url,
    );
  sources.set(system, system === 'iu' ? '' : url);
}
const pairs = evidence('pairs').map(({ first, second, ...note }) => {
  const a = examplesBySource.get(first);
  const b = examplesBySource.get(second);
  assert(a && b && first !== second && a.has('iu') && b.has('iu'), first + ' / ' + second);
  const rows = [...a.keys()]
    .filter((s) => b.has(s))
    .map((source) => ({ source, urls: [a.get(source), b.get(source)] }));
  assert(rows.length > 1 && rows[0].source === 'iu', first + ' / ' + second);
  return { ...note, names: [first, second], key: first + '-' + second, rows };
});
assert.equal(pairs.length, new Set(pairs.map((p) => p.key)).size);
// Frame controls within whitespace-heavy documentation pages while keeping the
// full screenshots for the viewer. A new capture size gets a full-frame view.
const viewports = table('reader/viewports.tsv').map(({ component, system, ...box }) => {
  const original = previews.find((r) => r.component === component && r.system === system);
  const { x, y, width, height } = box;
  assert(original && Object.values(box).every((v) => /^\d+$/.test(v)), component + ' ' + system);
  assert(+width && +height && +x + +width <= +original.width && +y + +height <= +original.height);
  return { component, system, original, area: { x: +x, y: +y, width: +width, height: +height } };
});
const [mode, ...manifests] = process.argv.slice(2);
assert(
  !mode || (mode === '--previews' && manifests.length),
  'Usage: node build.mjs [--previews manifest.json ...]',
);
let frames = 0;
for (const manifest of manifests) {
  for (const { name, source, url, path, state, fixture } of JSON.parse(readFileSync(manifest, 'utf8'))) {
    const entry = index.find((x) => x.name === name);
    assert(entry, name);
    const ref = entry.references.find((r) => r.source === source && r.url === url);
    assert((source === 'iu' && !url) || ref, 'Unlisted source ' + url);
    const data = readFileSync(resolve(dirname(manifest), path));
    assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    const png = {
      width: data.readUInt32BE(16),
      height: data.readUInt32BE(20),
      src: 'data:image/png;base64,' + data.toString('base64'),
    };
    if (state) {
      const sample = entry.measured.find((m) => m.system === source);
      const states = name === 'Button' ? ['rest', 'hover', 'press'] : ['off', 'on'];
      assert(
        sample && states.includes(state) && !(state in sample.frames),
        name + ' / ' + source + ' / ' + state,
      );
      sample.frames[state] = png;
      frames++;
    } else {
      assert(!entry.images.some((i) => i.source === source), name + ' / ' + source);
      const viewport = viewports.find((v) => v.component === name && v.system === source);
      if (viewport && png.width === +viewport.original.width && png.height === +viewport.original.height)
        png.area = viewport.area;
      entry.images.push({ source, url, fixture: Boolean(fixture), ...png });
    }
  }
}
for (const i of index) {
  if (i.images.length)
    assert(
      i.images.some((img) => img.source === 'iu'),
      i.name + ' needs an iu preview',
    );
  if (i.measured.some((m) => Object.keys(m.frames).length)) {
    for (const m of i.measured)
      assert.equal(Object.keys(m.frames).length, i.name === 'Button' ? 3 : 2, m.system);
  }
}
const stats = {
  date: '2026.12.26',
  urls: web.size,
  apps: apps.length,
  samples: sum(evidence('sizes'), 'filesWithJSX'),
  gallery: gallery.length,
  galleryExamples: sum(gallery, 'examples'),
  groups: groups.length,
  literalGroups: groups.filter((g) => g.allLiteral === 'yes').length,
  mixedGroups: groups.filter((g) => g.allLiteral === 'yes' && Number(g.distinctVariants) > 1).length,
};
const data = JSON.stringify({ index, stats, pairs }).replaceAll('<', '\\u003c');
const html = read('reader/index.html')
  .replace('/* STYLE */', () => read('reader/style.css'))
  .replace('/* DATA */', () => data)
  .replace('/* CODE */', () => read('reader/measures.js') + '\n' + read('reader/reader.js'));
mkdirSync(resolve(root, 'dist'), { recursive: true });
const output = resolve(root, manifests.length ? 'dist/iu-atlas.html' : 'dist/references.html');
writeFileSync(output, html + '\n');
console.log(output, {
  components: index.length,
  urls: stats.urls,
  examples: index.reduce((n, e) => n + e.images.length, 0),
  measurements: measurements.length,
  frames,
});
