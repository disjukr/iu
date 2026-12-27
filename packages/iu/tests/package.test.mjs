import * as iu from '../dist/index.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { colors, typography, root } from '../dist/index.js';
import openColor from 'open-color' with { type: 'json' };
import { renderToString } from '@solidjs/web';
import { createComponent } from 'solid-js';
import { Button, ButtonGroup, CodeBlock, Tooltip, CopyButton } from '../dist/index.js';
test('palette is exactly Open Color; fonts remain app-owned', () => {
  assert.deepEqual(colors, openColor);
  assert.equal(typography.fontFamily, '"Inter Variable", "Noto Sans KR Variable", "Noto Sans KR", "Noto Sans Variable", "Noto Sans", system-ui, sans-serif');
  const css = readFileSync('dist/styles.css', 'utf8');
  assert.ok(root.length);
  assert.ok(!css.includes('@font-face'));
  assert.ok(!css.includes(':root'));
});
test('public package has only ESM and CSS exports', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.exports['.'].require, undefined);
  assert.deepEqual(pkg.sideEffects, ['**/*.css']);
});

test('Button renders on the server with native attributes and escaped children', () => {
  const html = renderToString(() => createComponent(Button, {
    children: '<Save>', disabled: true, name: 'action', value: 'save',
    variant: 'primary', padding: 'custom', class: { custom: true }, color: 'var(--brand)', style: 'padding-left:19px',
  }));
  assert.match(html, /<button/);
  assert.match(html, /type="button"/);
  assert.match(html, /disabled/);
  assert.match(html, /name="action"/);
  assert.match(html, /value="save"/);
  assert.match(html, /custom/);
  assert.match(html, /var\(--brand\)/);
  assert.match(html, /padding-left:19px/);
  assert.match(html, /&lt;Save(?:>|&gt;)/);
  assert.doesNotMatch(html, /\s(?:variant|padding|color)=/);
});

test('a loading Button keeps the label and exposes native busy and disabled states', () => {
  const html = renderToString(() => createComponent(Button, { loading: true, children: 'Save changes' }));
  assert.match(html, /<button[^>]* disabled/);
  assert.match(html, /aria-busy="true"/);
  assert.match(html, /Save changes/);
  assert.doesNotMatch(html, / loading[ =>]/);
});

test('ButtonGroup renders labeled native groups without leaking layout props', () => {
  const html = renderToString(() => createComponent(ButtonGroup, {
    'aria-label': 'History', orientation: 'vertical', dir: 'rtl', class: { custom: true },
    children: createComponent(Button, { children: 'Undo' }),
  }));
  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="History"/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /custom/);
  assert.match(html, /<button/);
  assert.doesNotMatch(html, / orientation=/);
});

test('Button with href renders an anchor, including an empty href', () => {
  const html = renderToString(() => Button({
    href: '', target: '_blank', rel: 'noopener', variant: 'primary', children: 'Docs',
  }));
  assert.match(html, /<a\b/);
  assert.match(html, /\shref(?:="")?(?=\s|>)/);
  assert.match(html, /target="_blank"/);
  assert.match(html, /rel="noopener"/);
  assert.doesNotMatch(html, /<button\b|\s(?:type|role|variant)=/);
});

test('CodeBlock renders escaped highlighted code and native pre attributes on the server', () => {
  const html = renderToString(() => createComponent(CodeBlock, {
    code: '<script>alert("<&")</script>\n  const value = 1;\n', language: 'tsx', theme: 'dark',
    id: 'source', 'aria-label': 'Source code', tabindex: -1, class: { custom: true }, style: 'max-width:240px',
  }));
  assert.match(html, /<pre/);
  assert.match(html, /<code/);
  assert.match(html, /custom/);
  assert.match(html, /tabindex="-1"/);
  assert.match(html, /aria-label="Source code"/);
  assert.match(html, /max-width:240px/);
  assert.match(html, /light-dark/);
  assert.doesNotMatch(html, /<script[ >]/);
  assert.doesNotMatch(html, /\s(?:language|theme|code)=/);
  for (const language of ['text', 'tsx', 'javascript', 'typescript', 'json', 'css', 'html', 'shellscript']) {
    assert.doesNotThrow(() => renderToString(() => createComponent(CodeBlock, { code: '', language })));
  }
});

test('Presence renders only the current value on the server without a wrapper', () => {
  const render = when => renderToString(() => createComponent(iu.Presence, {
    when,
    children: (value, bindings) => {
      assert.equal(bindings.open, true);
      return createComponent(Button, { children: value.label });
    },
  }));
  assert.doesNotMatch(render(undefined), /button/);
  const html = render({ label: 'Edit name' });
  assert.match(html, /Edit name/);
  assert.doesNotMatch(html, /<div/);
});

test('Tooltip has an SSR-stable description relationship and escaped content', () => {
  const html = renderToString(() => createComponent(Tooltip, {
    content: '<Save changes>', describedBy: 'existing', color: 'var(--brand)', style: 'letter-spacing:0px',
    children: trigger => createComponent(Button, { ...trigger, children: 'Save' }),
  }));
  assert.match(html, /role="tooltip"/);
  assert.match(html, /popover="manual"/);
  assert.match(html, /&lt;Save changes(?:>|&gt;)/);
  const id = html.match(/id="(iu-tooltip-[^"]+)"/)[1];
  assert.ok(html.includes(`aria-describedby="existing ${id}"`));
  assert.match(html, /var\(--brand\)/);
  assert.match(html, /letter-spacing:0px/);
  assert.doesNotMatch(html, /\s(?:delay|placement|content|color)=/);
});

test('CopyButton renders safely on the server and forwards Button props', () => {
  const html = renderToString(() => createComponent(CopyButton, {
    text: () => { throw new Error('Do not resolve during SSR'); }, padding: 'fit', variant: 'primary',
    'aria-label': 'Copy snippet', disabled: true, class: 'copy-test',
  }));
  assert.match(html, /type="button"/);
  assert.match(html, /aria-label="Copy snippet"/);
  assert.match(html, /disabled/);
  assert.match(html, /copy-test/);
  assert.match(html, /<svg/);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /role="status"/);
  assert.doesNotMatch(html, /secret/);
  assert.doesNotMatch(html, /\s(?:text|padding|variant|resetAfter|messages)=/);
});

function renderComponent(name, props) {
  return renderToString(() => createComponent(iu[name], props));
}
test('density is inherited unless explicitly set on a component boundary', () => {
  const items = [{ label: 'Work', value: 'work' }];
  for (const [name, props] of [
    ['Menubar', { label: 'File', menus: [] }],
    ['Toolbar', { label: 'Format', children: 'Bold' }],
    ['TreeView', { label: 'Files', items }],
    ['TreeSelect', { label: 'Folder', items }],
    ['Table', { caption: 'Files' }],
  ]) {
    assert.doesNotMatch(renderComponent(name, props), /data-density=/, name);
    for (const density of ['compact', 'normal']) {
      const html = renderComponent(name, { ...props, density });
      assert.ok(html.includes(`data-density="${density}"`), name);
      assert.doesNotMatch(html, /\sdensity=/, name);
    }
  }
});
test('a shared ContextMenu renders without an extra target or tab stop', () => {
  const props = { label: 'File actions', actions: [] };
  const simple = renderComponent('ContextMenu', { ...props, children: 'Notes' });
  assert.match(simple, /role="group"/);
  assert.match(simple, /aria-haspopup="menu"/);
  assert.match(simple, /Notes/);
  const shared = renderComponent('ContextMenu', { ...props, anchor: undefined, onClose() {} });
  assert.match(shared, /role="menu"/);
  assert.match(shared, /aria-label="File actions"/);
  assert.doesNotMatch(shared, /role="group"|tabindex="0"|<button/);
});
test('compact actions, connection states and flush panes keep accessible names', () => {
  const menu = renderComponent('MenuButton', { label: 'More files', icon: '…', actions: [] });
  assert.match(menu, /aria-label="More files"/);
  assert.match(menu, /…/);
  const status = renderComponent('StatusDot', { label: 'Connecting', tone: 'warning', pulse: true });
  assert.match(status, /role="img"[^>]*aria-label="Connecting"/);
  assert.match(status, /data-tone="warning"/);
  const visible = renderComponent('StatusDot', { label: 'Connected', tone: 'success', showLabel: true });
  assert.match(visible, /Connected/);
  assert.doesNotMatch(visible, /aria-label=/);
  const split = renderComponent('Splitter', { label: 'Files', first: 'A', second: 'B', flush: true });
  assert.match(split, /data-flush/);
  assert.match(split, /role="separator"[^>]*aria-label="Files"/);
});
test('docking a tab or a group preserves identity, order, focus and saved geometry', () => {
  const { createDockState, dockPanes, isDockState, updateDock } = iu;
  const start = createDockState(['a', 'b', 'c', 'b'], 'b');
  const right = updateDock(start, { type: 'move', tab: 'b', edge: 'right' });
  const [left, editor] = dockPanes(right);
  assert.deepEqual(left.tabs, ['a', 'c']);
  assert.equal(left.active, 'c');
  assert.equal(editor.active, 'b');
  assert.equal(right.focused, editor.id);
  const resized = updateDock(right, { type: 'resize', split: right.root.id, ratio: 63 });
  const nested = updateDock(resized, { type: 'open', tab: 'd', edge: 'top' });
  assert.equal(nested.root.ratio, 63);
  assert.equal(nested.root.second.direction, 'column');
  assert.deepEqual(dockPanes(nested).map((p) => p.tabs), [['a', 'c'], ['d'], ['b']]);
  const moved = updateDock(nested, { type: 'movePane', pane: left.id, target: editor.id, edge: 'bottom' });
  assert.equal(moved.focused, left.id);
  assert.deepEqual(dockPanes(moved).map((p) => p.tabs), [['d'], ['b'], ['a', 'c']]);
  const merged = updateDock(moved, { type: 'movePane', pane: left.id, target: editor.id, index: 0 });
  assert.deepEqual(dockPanes(merged).map((p) => p.tabs), [['d'], ['a', 'c', 'b']]);
  assert.equal(merged.root.second.active, 'c');
  assert.equal(merged.focused, editor.id);
  const ordered = updateDock(merged, { type: 'move', tab: 'a', index: 3 });
  assert.deepEqual(ordered.root.second.tabs, ['c', 'b', 'a']);
  const single = updateDock(ordered, { type: 'close', tab: 'd' });
  assert.deepEqual(single.root.tabs, ['c', 'b', 'a']);
  assert.equal(single.root.id, editor.id);
  assert.equal(updateDock(single, { type: 'move', tab: 'a', target: 'missing' }), single);
  assert.equal(updateDock(single, { type: 'movePane', pane: editor.id, edge: 'top' }), single);
  assert.equal(updateDock(single, { type: 'move', tab: 'missing' }), single);
  assert.deepEqual(start.root.tabs, ['a', 'b', 'c']);
  for (const v of [start, right, resized, nested, moved, merged, single, createDockState([])])
    assert.ok(isDockState(JSON.parse(JSON.stringify(v))));
  assert.ok(!isDockState({ ...single, focused: 'missing' }));
  assert.ok(!isDockState({ ...right, root: { ...right.root, ratio: 0 } }));
  assert.ok(!isDockState({ ...right, root: { ...right.root, second: left } }));
  assert.ok(!isDockState({ ...start, root: { ...start.root, tabs: ['a', 'b', 'a'] } }));
  const empty = ['c', 'a', 'b'].reduce((v, tab) => updateDock(v, { type: 'close', tab }), single);
  assert.equal(empty.root.active, null);
  assert.ok(isDockState(empty));
  assert.equal(updateDock(empty, { type: 'open', tab: 'first', edge: 'top' }).root.active, 'first');
});

test('floating panes share the tab tree and normalize the last empty drop target', () => {
  const { createDockState, dockPanes, isDockState, updateDock } = iu;
  const start = createDockState(['a', 'b', 'c']);
  let view = updateDock(start, { type: 'float', tab: 'c' });
  const editor = view.focused;
  assert.deepEqual(view.root.tabs, ['a', 'b']);
  assert.deepEqual(view.floating[0].tabs, ['c']);
  const bounds = { x: 12, y: 18, width: 54, height: 45 };
  view = updateDock(view, { type: 'bounds', pane: editor, bounds });
  view = updateDock(view, { type: 'move', tab: 'a', target: editor, index: 0 });
  assert.deepEqual(view.floating[0].tabs, ['a', 'c']);
  assert.deepEqual(view.floating[0].bounds, bounds);
  view = updateDock(view, { type: 'floatPane', pane: start.focused });
  assert.equal(view.root.active, null);
  assert.notEqual(view.root.id, start.focused);
  assert.ok(isDockState(view));
  view = updateDock(view, { type: 'focus', pane: editor });
  assert.equal(view.floating.at(-1).id, editor);
  view = updateDock(view, { type: 'movePane', pane: editor, target: view.root.id });
  view = updateDock(view, { type: 'movePane', pane: start.focused, edge: 'right' });
  assert.deepEqual(dockPanes(view).map((item) => item.tabs), [['a', 'c'], ['b']]);
  assert.equal(view.floating.length, 0);
  assert.ok(isDockState(view));
  assert.equal(updateDock(view, { type: 'float', tab: 'a', bounds: { ...bounds, width: NaN } }), view);
  const invalid = { ...view, floating: [{ id: 'win', tabs: ['new'], active: 'new', bounds: { ...bounds, y: 70 } }] };
  assert.ok(!isDockState(invalid));
  assert.ok(!isDockState({ ...start, root: { ...start.root, first: null } }));
});

test('closing the last tiled tab focuses the frontmost remaining window', () => {
  const { createDockState, updateDock, isDockState } = iu;
  let state = createDockState(['a', 'b', 'c']);
  state = updateDock(state, { type: 'float', tab: 'b' });
  state = updateDock(state, { type: 'float', tab: 'c' });
  state = updateDock(state, { type: 'select', tab: 'b' });
  state = updateDock(state, { type: 'select', tab: 'a' });
  for (const tab of ['a', 'b', 'c']) {
    state = updateDock(state, { type: 'close', tab });
    assert.ok(isDockState(state));
    assert.equal(state.root.active, null);
    assert.equal(state.focused, state.floating.at(-1)?.id ?? state.root.id);
  }
  assert.equal(updateDock(state, { type: 'open', tab: 'd' }).root.active, 'd');
});

test('the empty slot replaces the strip only when every floating and tiled tab has closed', () => {
  const render = (value) => renderComponent('DockLayout', {
    label: 'Prints', value, tabs: [], empty: 'Reopen prints',
    controls: () => 'Strip controls', children: (id) => 'Document ' + id,
  });
  const empty = render(iu.createDockState([]));
  assert.match(empty, /Reopen prints/);
  assert.doesNotMatch(empty, /data-pane=|role="tablist"|Strip controls|Pane 1 actions/);
  const dock = iu.createDockState(['a', 'b']);
  const floating = render(iu.updateDock(dock, { type: 'floatPane', pane: dock.focused }));
  assert.equal(floating.match(/role="tablist"/g).length, 1);
  assert.equal(floating.match(/role="tabpanel"/g).length, 2);
  assert.equal(floating.match(/Strip controls/g).length, 1);
  assert.match(floating, /Move floating pane 1/);
  assert.doesNotMatch(floating, /Reopen prints|Pane 2 actions/);
});

test('a dock renders one associated panel for each tab and one separator per split', () => {
  const value = iu.updateDock(iu.createDockState(['cover', 'notes', 'inside']), { type: 'move', tab: 'notes', edge: 'right' });
  const html = renderComponent('DockLayout', {
    label: 'Prints', value, density: 'compact',
    tabs: [{ id: 'notes', label: 'Notes', dirty: true }, { id: 'cover', label: 'Cover', closable: false }],
    children: (id) => 'Document ' + id,
  });
  assert.equal(html.match(/role="tablist"/g).length, 2);
  assert.equal(html.match(/role="tabpanel"/g).length, 3);
  assert.equal(html.match(/role="separator"/g).length, 1);
  assert.match(html, /Notes · Unsaved/);
  assert.doesNotMatch(html, /Close Cover/);
  assert.match(html, /data-density="compact"/);
  assert.equal(html.match(/Document notes/g).length, 1);
  assert.match(html, /aria-controls="[^"]*-panel-notes"/);
  assert.match(html, /aria-labelledby="[^"]*-tab-notes"/);
});
test('inline option getters retain a reachable selection and a visible tab panel', () => {
  const items = () => ['One', 'Two'].map((value) => ({ value, label: value, content: value + ' panel' }));
  const tabs = renderComponent('Tabs', { label: 'Details', get items() { return items(); } });
  assert.equal(tabs.match(/aria-selected="true"/g)?.length, 1);
  assert.equal(tabs.match(/role="tabpanel"[^>]* hidden/g)?.length, 1);
  for (const name of ['SegmentedControl', 'ToggleGroup']) {
    const html = renderComponent(name, { label: 'Details', get options() { return items(); } });
    assert.equal(html.match(/tabindex="0"/g)?.length, 1, name);
  }
});
test('compact virtual lists render the initial window with application row sizes taking precedence', () => {
  const list = (props) => renderComponent('Virtualizer', {
    label: 'Files', count: 10000, height: 160, overscan: 0, children: (i) => 'File ' + i, ...props,
  }).match(/role="listitem"/g).length;
  assert.equal(list({}), 6);
  assert.equal(list({ density: 'normal' }), 4);
  assert.equal(list({ density: 'compact' }), 6);
  assert.equal(list({ density: 'compact', rowHeight: 40 }), 4);
  const twice = (_index, height) => 2 * height;
  assert.equal(list({ density: 'compact', getRowHeight: twice }), 3);
  assert.equal(list({ rowHeight: 20, getRowHeight: twice }), 4);
  assert.equal(list({ density: 'compact', getRowHeight: (i) => i % 2 ? 20 : 60 }), 4);
});
test('each published standalone example has a public component and prop declaration', () => {
  const declarations = readdirSync('dist')
    .filter((f) => f.endsWith('.d.ts'))
    .map((f) => readFileSync('dist/' + f, 'utf8'))
    .join('\n');
  for (const file of readdirSync('../../apps/docs/src/pages/examples').filter((f) => f.endsWith('.tsx'))) {
    const name = file.slice(0, -4);
    assert.equal(typeof iu[name], 'function', name);
    assert.ok(declarations.includes('type ' + name + 'Props'), name + 'Props');
  }
});
test('read-only Markdown renders structure, escapes HTML and restricts URL protocols', () => {
  const source = [
    '# Release notes',
    '**Ready** and `safe`',
    '<script>bad()</script>',
    '[blocked](javascript:alert(1)) [mixed](JaVaScRiPt:alert(1))',
    '[scheme](data:text/html,hello) [network](//example.org)',
    '![tracking](https://example.org/p.png) [docs](/docs) [mail](mailto:help@example.org)',
    '~~~js\n<img src=x onerror=bad()>\n~~~',
  ].join('\n\n');
  const html = renderComponent('Markdown', { source });
  assert.match(html, /<h1\b/);
  assert.match(html, /<strong\b/);
  assert.match(html, /&lt;script/);
  assert.match(html, /href="\/docs"/);
  assert.match(html, /href="mailto:help@example.org"/);
  assert.equal(html.match(/href=/g).length, 2);
  assert.doesNotMatch(html, /<(?:script|img)\b/i);
  assert.match(
    renderComponent('Markdown', {
      source: '[ok](https://example.org)',
      components: { link: () => '<button>override</button>' },
    }),
    /&lt;button/,
  );
});
test('server rendering keeps form, disclosure and overlay relationships', () => {
  const html = renderComponent('Field', {
    label: 'Title',
    description: 'Required',
    error: 'Missing',
    children: (attrs) => createComponent(iu.TextField, { ...attrs, name: 'title' }),
  });
  const id = html.match(/for="([^"]+)"/)[1];
  assert.ok(html.includes('id="' + id + '"'));
  assert.ok(html.includes('aria-describedby="' + id + '-hint ' + id + '-error"'));
  assert.match(html, /aria-invalid="true"/);
  const tabs = renderComponent('Tabs', {
    label: 'Settings',
    items: [
      { label: 'A', value: 'a', content: 'One' },
      { label: 'B', value: 'b', content: 'Two' },
    ],
  });
  assert.equal(tabs.match(/aria-selected="true"/g).length, 1);
  for (const [, panel] of tabs.matchAll(/aria-controls="([^"]+)"/g))
    assert.ok(tabs.includes('id="' + panel + '"'));
  assert.match(
    renderComponent('AlertDialog', { trigger: 'Open', title: 'Confirm', onConfirm() {} }),
    /role="alertdialog"/,
  );
  assert.match(
    renderComponent('Listbox', {
      label: 'Region',
      multiple: true,
      defaultValue: ['a'],
      options: [{ label: 'A', value: 'a' }],
    }),
    /aria-selected="true"/,
  );
  assert.match(
    renderComponent('ChatToolCalls', {
      calls: [{ id: 'a', name: 'Input', status: 'pending', input: '<img src=x>' }],
    }),
    /&lt;img/,
  );
  assert.doesNotMatch(
    renderComponent('ChatMessage', { author: '<User>', text: '<script>', markdown: true }),
    /<script>|<User>/,
  );
});
test('charts handle one-sided ranges, zeros and custom renderers', () => {
  const chart = (...values) => renderComponent('Chart', {
    label: 'Changes', data: values.map((value, i) => ({ label: 'Row ' + i, value })),
  });
  assert.match(chart(0.1, 0.2), /--iu-chart-zero:0%.*--iu-chart-value:50%/);
  assert.match(chart(-2, -8), /--iu-chart-zero:100%.*--iu-chart-value:-25%/);
  assert.match(chart(0, 0), /--iu-chart-value:0%/);
  assert.doesNotMatch(chart(NaN, Infinity, 0), /NaN|Infinity/);
  const custom = renderComponent('Chart', {
    label: 'Total', data: [{ label: 'April', value: 20 }], render: () => 'Drawing',
  });
  assert.match(custom, /aria-hidden="true"[^>]*>Drawing/);
  assert.match(custom, /<dt>April<\/dt><dd>.*20/);
});

test('date, timer and large collections render deterministic initial content', () => {
  const stamp = renderComponent('Timestamp', { value: 0, relative: true });
  assert.match(stamp, /1970-01-01T00:00:00.000Z/);
  assert.match(renderComponent('Timer', { elapsed: 90061000 }), /25:01:01/);
  const calendar = renderComponent('Calendar', {
    label: 'February',
    range: true,
    defaultValue: ['2024-02-28', '2024-03-01'],
  });
  assert.equal(calendar.match(/aria-selected="true"/g).length, 3);
  assert.match(calendar, /February 29, 2024/);
  const list = renderComponent('Virtualizer', {
    label: 'Users',
    count: 100000,
    rowHeight: 40,
    height: 200,
    overscan: 2,
    children: (i) => 'Row ' + i,
  });
  assert.equal(list.match(/role="listitem"/g).length, 7);
  assert.match(list, /aria-setsize="100000"/);
});
test('color conversion round trips alpha and QR generation stays local', () => {
  for (const value of ['#000000', '#ffffff', '#4dabf7', '#d1010190', '#ff000000']) {
    assert.equal(iu.colorHex(iu.parseColor(value)), value);
  }
  assert.equal(iu.parseColor('rgb(1,2,3)'), undefined);
  assert.equal(iu.colorHex(iu.parseColor('#abc')), '#aabbcc');
  assert.equal(iu.colorHex(iu.parseColor('#f0a8')), '#ff00aa88');
  const html = renderComponent('QRCode', { label: 'Scan', value: 'https://example.org' });
  assert.match(html, /<path\b/);
  assert.doesNotMatch(html, /https:\/\/example.org/);
});

test('invalid calendar inputs fall back safely and unsafe participant links stay inert', () => {
  const calendar = renderComponent('Calendar', {
    label: 'Dates', value: 'not-a-date', min: '2026-01-01', max: '2026-12-31',
  });
  assert.match(calendar, /tabindex="0"/);
  const message = renderComponent('ChatMessage', {
    author: 'Alex',
    attachments: [{ name: 'File', href: 'javascript:bad()' }],
    citations: [{ label: 'Source', href: 'data:text/html,test' }],
  });
  assert.doesNotMatch(message, /href=/);
  assert.match(message, /Source/);
  assert.match(message, /File/);
});

test('AppShell keeps the sidebar and content mounted when collapsed or open to the backdrop', () => {
  const html = renderToString(() => createComponent(iu.AppShell, {
    sidebarWidth: 240, collapsed: true, opening: true, density: 'compact',
    get sidebar() {
      return createComponent(iu.Sidebar, {
        label: 'Projects', brand: 'Studio', collapsed: true, children: 'Notes',
      });
    },
    children: 'Editor',
  }));
  assert.match(html, /--iu-sidebar-size:\s*240px/);
  assert.match(html, /data-mini/);
  assert.match(html, /data-opening/);
  assert.match(html, /<nav[^>]*aria-label="Projects"[^>]*>.*Notes/);
  assert.match(html, /role="main"[^>]*>.*Editor/);
  assert.equal(html.split('Studio').length, 2);
  const standalone = renderToString(() => createComponent(iu.Sidebar, { label: 'Library', defaultOpen: false }));
  assert.match(standalone, /aria-expanded="false"/);
});

test('breadcrumbs distinguish browser destinations, tab actions and the current title', () => {
  const html = renderToString(() => createComponent(iu.Breadcrumbs, {
    label: 'Daemon location',
    items: [
      { label: 'Home', href: '/home' },
      { label: 'Clients', onClick() {} },
      { label: 'Client access', title: 'Chrome on Windows' },
    ],
    onBack() {},
  }));
  assert.match(html, /<nav[^>]*aria-label="Daemon location"/);
  assert.match(html, /<button[^>]*aria-label="Back to Clients"/);
  assert.match(html, /<a [^>]*href="\/home"/);
  assert.match(html, /<button[^>]*title="Clients"/);
  assert.match(html, /<h2[^>]*title="Chrome on Windows"[^>]*aria-current="page"/);
  assert.equal((html.match(/aria-current=/g) ?? []).length, 1);
  assert.doesNotMatch(html, /href="#"/);
});
