import { For, Show, createMemo, createSignal, onSettled, untrack } from 'solid-js';
import { Button, Markdown, MenuButton, Textarea } from 'iu';
import { scenes } from '../pages/examples/scenes';
import type { Entry } from './data';
import { Blank, Glyph, IconButton } from './ui';
import { startPlace, type PanelProps } from './workspace';

const modeNames = {
  image: 'Image',
  markdown: 'Markdown',
  text: 'Text',
  pdf: 'PDF',
  hex: 'Hex',
  execute: 'Execute',
};
type Mode = keyof typeof modeNames;

function Hex(p: { bytes: Uint8Array }) {
  const [position, set] = createSignal(0);
  const format = (n: number, width = 2) => n.toString(16).toUpperCase().padStart(width, '0');
  const rows = createMemo(() => Array.from({ length: Math.ceil(p.bytes.length / 16) }, (_, i) => i * 16));
  return (
    <div class="r-hex r-scroll r-enter" role="region" aria-label="Hexadecimal data">
      <div class="r-hex-line">
        <strong>Offset</strong>
        <code>00 01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E 0F</code>
        <strong>ASCII</strong>
      </div>
      <For each={rows()}>
        {(offset) => {
          const slice = () => Array.from(p.bytes.slice(offset, offset + 16));
          return (
            <button
              type="button"
              class="r-hex-line"
              aria-pressed={position() === offset ? 'true' : 'false'}
              onClick={() => set(offset)}
            >
              <span>{format(offset, 8)}</span>
              <code>
                {slice()
                  .map((n) => format(n))
                  .join(' ')}
              </code>
              <code>
                {slice()
                  .map((n) => (n >= 32 && n < 127 ? String.fromCharCode(n) : '·'))
                  .join('')}
              </code>
            </button>
          );
        }}
      </For>
    </div>
  );
}

// Two local pages share the artwork and metadata in the sample folder.
function PrintPage(p: { page: number; zoom: number }) {
  const scene = () => scenes[p.page === 1 ? 0 : 3];
  return (
    <div class="r-paper-wrap" style={{ width: p.zoom + '%' }}>
      <article class="r-paper" aria-label={'Print guide, page ' + p.page}>
        <div class="r-line">
          <b>FIELD NOTES</b>
          <span>STUDIO 02 &nbsp; / &nbsp; WINTER</span>
        </div>
        <h1>{p.page === 1 ? 'Print guide' : 'Paper & ink'}</h1>
        <p>{p.page === 1 ? 'Edition 03 · Coast to coast' : 'Warm stock, cold shadows'}</p>
        <img src={scene().src} alt={scene().alt} width="960" height="600" />
        <div class="r-line">
          <b>{scene().title}</b>
          <span>420 × 594 mm</span>
        </div>
        <p>
          {p.page === 1
            ? 'Place the horizon at eye level. Hang each print with the same space between frames.'
            : 'Allow the print to dry overnight. Check the green ink against the signed proof before trimming.'}
        </p>
        <footer class="r-line">
          <span>Studio 02</span>
          <b>0{p.page} / 02</b>
        </footer>
      </article>
    </div>
  );
}

function Canvas(p: { file: Entry; mode: 'image' | 'pdf' }) {
  const [zoom, scale] = createSignal(100),
    [page, go] = createSignal(1);
  let viewport: HTMLDivElement;
  let start = { x: 0, y: 0 };
  const scene = () => scenes[p.file.scene ?? 0];
  function change(value: number) {
    const node = viewport;
    const x = (node.scrollLeft + node.clientWidth / 2) / node.scrollWidth;
    const y = (node.scrollTop + node.clientHeight / 2) / node.scrollHeight;
    scale(Math.min(400, Math.max(25, value)));
    onSettled(() => {
      node.scrollLeft = node.scrollWidth * x - node.clientWidth / 2;
      node.scrollTop = node.scrollHeight * y - node.clientHeight / 2;
    });
  }
  return (
    <div class="r-canvas">
      <div
        class="r-viewport"
        ref={(el) => {
          viewport = el;
        }}
        data-moving={zoom() > 100 || undefined}
        tabindex={0}
        role="region"
        aria-label="Page preview"
        onPointerDown={(e) => {
          if (e.button !== 0 || e.pointerType === 'touch') return;
          e.currentTarget.setPointerCapture(e.pointerId);
          start = { x: viewport.scrollLeft + e.clientX, y: viewport.scrollTop + e.clientY };
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch' || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          viewport.scrollTo(start.x - e.clientX, start.y - e.clientY);
        }}
        onDblClick={() => change(zoom() > 100 ? 100 : 200)}
      >
        {p.mode === 'image' ? (
          <img
            draggable={false}
            src={scene().src}
            alt={scene().alt}
            width="960"
            height="600"
            style={{ width: zoom() + '%', height: zoom() + '%' }}
          />
        ) : (
          <PrintPage page={page()} zoom={zoom()} />
        )}
      </div>
      <div class="r-zoom">
        {p.mode === 'pdf' && (
          <>
            <IconButton
              label="Previous page"
              icon="left"
              disabled={page() === 1}
              onClick={() => {
                go(1);
                viewport.scrollTop = 0;
              }}
            />
            <span>{page()} / 2</span>
            <IconButton
              label="Next page"
              icon="right"
              disabled={page() === 2}
              onClick={() => {
                go(2);
                viewport.scrollTop = 0;
              }}
            />
          </>
        )}
        <IconButton
          label="Zoom out"
          icon="minus"
          disabled={zoom() <= 25}
          onClick={() => change(zoom() - 25)}
        />
        <span>{zoom()}%</span>
        <IconButton label="Zoom in" icon="add" disabled={zoom() >= 400} onClick={() => change(zoom() + 25)} />
        <IconButton label="Fit to window" icon="fit" onClick={() => change(100)} />
      </div>
    </div>
  );
}

export function Viewer(p: PanelProps & { file: () => Entry; readonly: boolean }) {
  const { tab, ws } = p;
  const entry = untrack(p.file);
  const start = startPlace(tab);
  const modes: Mode[] =
    entry.kind === 'Image'
      ? ['image', 'hex']
      : entry.kind === 'Markdown'
        ? ['markdown', 'text', 'hex']
        : entry.kind === 'Text'
          ? ['text', 'hex']
          : entry.kind === 'PDF'
            ? ['pdf', 'hex']
            : entry.kind === 'Application'
              ? ['execute', 'hex']
              : ['hex'];
  const [mode, setMode] = createSignal<Mode>(
    modes.includes(start.page as Mode) ? (start.page as Mode) : modes[0],
  );
  const [warning, warn] = createSignal(entry.id === 'archive');
  const buffer = tab.host.drafts.get(entry.id);
  const draft = () => buffer?.value ?? p.file().text ?? '';
  function edit(text: string) {
    if (buffer) buffer.value = text === p.file().text ? undefined : text;
  }
  function switchMode(next: Mode) {
    setMode(next);
    tab.place.value = { key: entry.id, page: next };
  }
  function save() {
    if (p.readonly || !buffer || !tab.dirty()) return;
    const text = draft();
    const bytes = new TextEncoder().encode(text).length;
    tab.host.files.value = tab.host.files.value.map((file) =>
      file.id === entry.id ? { ...file, text, modified: 'Just now', size: bytes + ' B' } : file,
    );
    buffer.value = undefined;
    ws.notify(p.file().name + ' saved');
  }
  const bytes = createMemo(() => {
    if (entry.text !== undefined) return new TextEncoder().encode(draft());
    if (entry.scene !== undefined)
      return new TextEncoder().encode(
        decodeURIComponent(scenes[entry.scene].src.split(',').slice(1).join(',')),
      );
    // Fixed sample bytes, including a small TIFF excerpt for the large-file case.
    const buffer = Uint8Array.from(
      { length: entry.id === 'archive' ? 2048 : 384 },
      (_, i) => (31 * i + 27 * (i % 17)) & 255,
    );
    buffer.set(new TextEncoder().encode(entry.kind === 'PDF' ? '%PDF-1.7\nPrint guide' : entry.name));
    return buffer;
  });
  const canEdit = () => !p.readonly && modes.includes('text');
  return (
    <Show
      when={!warning()}
      fallback={
        <Blank icon="warning" title="Open a large file?" detail={entry.name + ' · ' + entry.size}>
          <Button onClick={() => warn(false)}>Open sample</Button>
        </Blank>
      }
    >
      {mode() === 'image' && <Canvas file={p.file()} mode="image" />}
      {mode() === 'pdf' && <Canvas file={p.file()} mode="pdf" />}
      {mode() === 'markdown' && (
        <div class="r-markdown r-enter r-scroll" role="region" aria-label="Markdown preview" tabindex={0}>
          <Markdown source={draft()} />
        </div>
      )}
      {mode() === 'hex' && <Hex bytes={bytes()} />}
      {mode() === 'execute' && (
        <Blank icon="apps" title={p.file().name}>
          <Button onClick={() => ws.open(tab.host, 'execute', { key: 'press', fresh: true })}>
            Launch preview
          </Button>
        </Blank>
      )}
      {mode() === 'text' && (
        <div class="r-editor r-enter">
          <Textarea
            aria-label="File contents"
            rows={12}
            value={draft()}
            onValueChange={edit}
            spellcheck={false}
            readonly={p.readonly}
            onKeyDown={(e) => {
              if (!e.isComposing && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
                e.preventDefault();
                save();
              }
            }}
          />
        </div>
      )}
      <footer class="r-view-status">
        {modes.length > 1 ? (
          <MenuButton
            label={modeNames[mode()]}
            actions={modes.map((m) => ({
              label: modeNames[m],
              onSelect: () => switchMode(m),
            }))}
          />
        ) : (
          <span>{modeNames[mode()]}</span>
        )}
        <span class="r-cut">
          {p.readonly ? 'Read only' : entry.kind === 'Data' || entry.kind === 'PDF' ? 'Sample · ' : ''}
          {entry.kind !== 'Text' && entry.kind !== 'Markdown' ? p.file().size : !p.readonly ? 'UTF-8' : ''}
        </span>
        <div class="r-space" />
        {canEdit() && mode() === 'markdown' && (
          <Button variant="ghost" onClick={() => switchMode('text')}>
            <Glyph name="edit" />
            Edit
          </Button>
        )}
        {canEdit() && (mode() === 'text' || tab.dirty()) && (
          <Button variant={tab.dirty() ? 'primary' : 'secondary'} disabled={!tab.dirty()} onClick={save}>
            <Glyph name="save" />
            Save
          </Button>
        )}
        {entry.kind !== 'Application' && !p.readonly && (
          <IconButton
            label="Open with app"
            icon="apps"
            onClick={() =>
              ws.open(tab.host, 'execute', {
                key: entry.text !== undefined ? 'writer' : 'preview',
                page: entry.id,
                fresh: true,
              })
            }
          />
        )}
      </footer>
    </Show>
  );
}
