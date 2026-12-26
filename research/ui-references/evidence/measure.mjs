import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import * as iu from '../../../packages/iu/dist/index.js';

const ts = createRequire(new URL('../../../packages/iu/package.json', import.meta.url))('typescript');
const names = Object.keys(iu).filter(name => /^[A-Z]/.test(name)).sort();
const native = ['a', 'button', 'input', 'select', 'textarea', 'dialog', 'table', 'form', 'label', 'img'];
const count = (map, key) => map.set(key, (map.get(key) || 0) + 1);
const repositories = readFileSync(new URL('apps.tsv', import.meta.url), 'utf8')
  .trim().split('\n').slice(1).map(line => line.split('\t')[0]);
const apps = new Map(repositories.map(repo => [repo, { files: 0, skipped: 0, records: new Map() }]));
const totals = new Map([...names, ...native].map(name => [name, {
  apps: 0, files: 0, uses: 0, attributes: new Map(), byApp: new Map(),
}]));
const options = new Map();
const siblingSets = [['repository', 'buttons', 'variants', 'allLiteral', 'distinctVariants', 'example']];
const variantPerApp = new Map();
const sources = new Map();
const ignored = new Map();
function collision(name, path) {
  if (/^@react-pdf\/|^recharts$|\.svg(\?|$)/.test(path)) return true;
  if (name === 'Switch' && /^react-router/.test(path)) return true;
  if (name === 'Grid' && path === 'react-virtualized') return true;
  return name !== 'Icon' && /(^|\/)icons(\/|$)|^(lucide-react|react-feather|react-icons)/i.test(path);
}
function observe(table, field, repo) {
  if (!table.has(field)) table.set(field, { uses: 0, projects: new Set() });
  const result = table.get(field);
  result.uses++;
  result.projects.add(repo);
}

for await (const line of createInterface({ input: process.stdin })) {
  const [repo, commit, file, source] = JSON.parse(line);
  const app = apps.get(repo);
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.JSX;
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
  if (tree.parseDiagnostics.length) {
    app.skipped++;
    continue;
  }
  let containsJSX = false;
  const seen = new Set();
  const siblings = new Map();
  function permalink(node) {
    const line = tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1;
    const path = file.split('/').map(encodeURIComponent).join('/');
    return 'https://github.com/' + repo + '/blob/' + commit + '/' + path + '#L' + line;
  }
  const imports = new Map();
  for (const stmt of tree.statements) {
    if (!ts.isImportDeclaration(stmt)) continue;
    const specifier = stmt.moduleSpecifier.text;
    const bindings = stmt.importClause?.namedBindings;
    if (stmt.importClause?.name) imports.set(stmt.importClause.name.text, specifier);
    if (bindings && ts.isNamedImports(bindings)) {
      for (const named of bindings.elements) imports.set(named.name.text, specifier);
    }
  }
  function inspect(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      containsJSX = true;
      const tag = node.tagName.getText(tree);
      const total = totals.get(tag);
      const specifier = imports.get(tag) || '(local)';
      const origin = [tag, repo, specifier].join('\t');
      if (total && collision(tag, specifier)) {
        observe(ignored, origin, repo);
      } else if (total) {
        if (/^[A-Z]/.test(tag)) observe(sources, origin, repo);
        if (!app.records.has(tag)) {
          total.apps++;
          app.records.set(tag, { files: 0, uses: 0, url: '' });
        }
        const record = app.records.get(tag);
        if (!seen.has(tag)) {
          seen.add(tag);
          record.files++;
          total.files++;
          if (!record.url) record.url = permalink(node);
        }
        record.uses++;
        total.uses++;
        const attrs = new Set();
        let variant = '(omitted)';
        for (const attr of node.attributes.properties) {
          if (ts.isJsxSpreadAttribute(attr)) attrs.add('{...}');
          else {
            const key = attr.name.getText(tree);
            attrs.add(key);
            if (tag === 'Button' && ['variant', 'size', 'type'].includes(key)) {
              const init = attr.initializer;
              const literal = init && ts.isJsxExpression(init) ? init.expression : init;
              const value = literal && ts.isStringLiteralLike(literal) && /^[\w-]+$/.test(literal.text)
                ? literal.text : '(expression)';
              observe(options, [key, value].join('\t'), repo);
              if (key === 'variant') variant = value;
            }
          }
        }
        if (tag === 'Button') {
          count(variantPerApp, repo + '\t' + variant);
          const button = ts.isJsxOpeningElement(node) ? node.parent : node;
          const parent = button.parent;
          if (ts.isJsxElement(parent) || ts.isJsxFragment(parent)) {
            if (!siblings.has(parent)) siblings.set(parent, []);
            siblings.get(parent).push({ button, variant: attrs.has('{...}') ? '(spread)' : variant });
          }
        }
        for (const attr of attrs) {
          if (!total.byApp.has(attr)) total.byApp.set(attr, new Set());
          total.byApp.get(attr).add(repo);
          count(total.attributes, attr);
        }
      }
    }
    ts.forEachChild(node, inspect);
  }
  inspect(tree);
  for (const group of siblings.values()) {
    if (group.length < 2) continue;
    const values = group.map(item => item.variant);
    const literal = values.every(value => !value.startsWith('('));
    siblingSets.push([repo, values.length, values.join(' '), literal ? 'yes' : 'no',
      literal ? new Set(values).size : 'unknown', permalink(group[0].button)]);
  }
  if (containsJSX) app.files++;
}

function tsv(file, rows) {
  writeFileSync(new URL(file, import.meta.url), rows.map(row => row.join('\t')).join('\n') + '\n');
}
const summary = [['component', 'apps', 'files', 'uses', ...repositories]];
const props = [['component', 'attribute', 'apps', 'uses', 'totalUses']];
const samples = [['component', 'repository', 'files', 'uses', 'example']];
const sizes = [['repository', 'filesWithJSX', 'unparsedFiles']];
for (const [name, total] of totals) {
  const row = [name, total.apps, total.files, total.uses];
  for (const [repo, app] of apps) {
    const record = app.records.get(name);
    row.push(record?.files ?? 0);
    if (record) samples.push([name, repo, record.files, record.uses, record.url]);
  }
  summary.push(row);
  for (const [key, n] of [...total.attributes.entries()].sort((a, b) => b[1] - a[1])) {
    const appCount = total.byApp.get(key).size;
    if (appCount >= 2) props.push([name, key, appCount, n, total.uses]);
  }
}
for (const [repo, app] of apps) {
  if (!app.files) throw new Error('No JSX for ' + repo);
  sizes.push([repo, app.files, app.skipped]);
}
tsv('use.tsv', summary);
tsv('props.tsv', props);
tsv('examples.tsv', samples);
tsv('sizes.tsv', sizes);
const variants = [['attribute', 'value', 'apps', 'uses']];
for (const [key, { projects, uses }] of [...options].sort((a, b) => b[1].uses - a[1].uses)) {
  variants.push([...key.split('\t'), projects.size, uses]);
}
tsv('button-options.tsv', variants);
tsv('button-groups.tsv', siblingSets);
tsv('button-variants-by-app.tsv', [['repository', 'variant', 'uses'],
  ...[...variantPerApp.keys()].sort().map(key => [...key.split('\t'), variantPerApp.get(key)]),
]);
tsv('imports.tsv', [['component', 'repository', 'specifier', 'uses', 'included'],
  ...[sources, ignored].flatMap(table => [...table.keys()].sort()
    .map(key => [...key.split('\t'), table.get(key).uses, table === sources ? 'yes' : 'no'])),
]);
