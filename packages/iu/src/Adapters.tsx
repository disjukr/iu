import { createMemo, createEffect, createSignal, For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { encode } from 'uqr';
import { colors } from './tokens.js';
import { Toolbar } from './Choices.js';
import { Button } from './Button.js';
import * as s from './primitives.css.js';
export type QRCodeProps = { value: string; label: string; size?: number; ecc?: 'L' | 'M' | 'Q' | 'H' };
export function QRCode(p: QRCodeProps) {
  const qr = createMemo(() => {
    try {
      const { data, size } = encode(p.value, { border: 4, ecc: p.ecc ?? 'M' });
      const path = data
        .map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join(''))
        .join('');
      return { path, size };
    } catch {
      return undefined;
    }
  });
  return (
    <>
      {qr() ? (
        <svg
          role="img"
          aria-label={p.label}
          viewBox={'0 0 ' + qr()!.size + ' ' + qr()!.size}
          width={p.size ?? 160}
          height={p.size ?? 160}
          style={{
            'max-width': '100%',
            height: 'auto',
            background: colors.white,
            'shape-rendering': 'crispEdges',
          }}
        >
          <path fill={colors.black} d={qr()!.path} />
        </svg>
      ) : (
        <span role="alert">Unable to encode this value.</span>
      )}
    </>
  );
}
export type ChartPoint = { label: string; value: number };
export type ChartProps = {
  label: string;
  data: readonly ChartPoint[];
  render?: (data: readonly ChartPoint[]) => JSX.Element;
};
export function Chart(p: ChartProps) {
  const scale = createMemo(() => {
    let min = 0,
      max = 0;
    for (const { value } of p.data) {
      if (!Number.isFinite(value)) continue;
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    return { min, range: max - min || 1 };
  });
  return (
    <figure class={s.stack}>
      <figcaption>{p.label}</figcaption>
      {p.render ? <div aria-hidden="true">{p.render(p.data)}</div> : null}
      <dl class={p.render ? s.hidden : s.chart}>
        <For each={p.data}>
          {(d) => (
            <div>
              <dt>{d.label}</dt>
              <dd>
                {!p.render && (
                  <span aria-hidden="true">
                    {Number.isFinite(d.value) && (
                      <span
                        class={s.bar}
                        style={{
                          'margin-inline-start':
                            ((Math.min(0, d.value) - scale().min) / scale().range) * 100 + '%',
                          'inline-size': (Math.abs(d.value) / scale().range) * 100 + '%',
                        }}
                      />
                    )}
                  </span>
                )}
                {Number.isFinite(d.value) ? d.value : '—'}
              </dd>
            </div>
          )}
        </For>
      </dl>
    </figure>
  );
}
export type EditorAdapter = {
  mount: (element: HTMLElement) => void | (() => void);
  command: (action: string) => void;
  focus?: () => void;
  setDisabled?: (disabled: boolean) => void;
};
export type RichTextEditorProps = {
  label: string;
  adapter: EditorAdapter;
  actions: readonly { label: string; command: string; active?: boolean; disabled?: boolean }[];
  disabled?: boolean;
};
export function RichTextEditor(p: RichTextEditorProps) {
  const [el, ref] = createSignal<HTMLDivElement>();
  createEffect(
    () => ({ adapter: p.adapter, node: el() }),
    ({ adapter, node }) => {
      if (node) return adapter.mount(node);
    },
  );
  createEffect(
    () => ({ adapter: p.adapter, disabled: p.disabled, node: el() }),
    ({ adapter, disabled, node }) => {
      if (node) adapter.setDisabled?.(!!disabled);
    },
  );
  return (
    <div role="group" aria-label={p.label} class={[s.panel, s.stack]}>
      <Toolbar label="Formatting">
        <For each={p.actions}>
          {(a) => (
            <Button
              disabled={p.disabled || a.disabled}
              aria-pressed={a.active == null ? undefined : a.active ? 'true' : 'false'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                p.adapter.command(a.command);
                p.adapter.focus?.();
              }}
            >
              {a.label}
            </Button>
          )}
        </For>
      </Toolbar>
      <div ref={ref} inert={p.disabled} />
    </div>
  );
}
