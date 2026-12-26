import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Box } from './state.js';
import * as f from './field.css.js';
import * as s from './primitives.css.js';
type Div = Omit<JSX.IntrinsicElements['div'], 'style' | 'class'> & Box;
export type StackProps = Div & {
  direction?: 'row' | 'column';
  wrap?: boolean;
  gap?: string;
  align?: JSX.CSSProperties['align-items'];
  justify?: JSX.CSSProperties['justify-content'];
};
export function Stack(p: StackProps) {
  return (
    <div
      {...omit(p, 'direction', 'gap', 'wrap', 'class', 'align', 'justify')}
      class={[s.stack, p.class]}
      style={{
        'flex-direction': p.direction ?? 'column',
        gap: p.gap ?? '.625em',
        'align-items': p.align,
        'justify-content': p.justify,
        'flex-wrap': p.wrap ? 'wrap' : 'nowrap',
      }}
    />
  );
}
export type GridProps = Div & { columns?: number; minWidth?: string; gap?: string };
export function Grid(p: GridProps) {
  return (
    <div
      {...omit(p, 'columns', 'minWidth', 'gap', 'class')}
      class={[s.grid, p.class]}
      style={{
        'grid-template-columns': p.columns
          ? `repeat(${p.columns}, minmax(0,1fr))`
          : `repeat(auto-fit,minmax(min(100%, ${p.minWidth ?? '14em'}),1fr))`,
        gap: p.gap ?? '.75em',
      }}
    />
  );
}
export type MasonryProps = GridProps;
export function Masonry(p: MasonryProps) {
  return (
    <div
      {...omit(p, 'columns', 'minWidth', 'gap', 'class')}
      class={[s.columns, p.class]}
      style={{
        'column-count': p.columns ?? 'auto',
        'column-width': p.minWidth ?? (p.columns ? 'auto' : '14em'),
        'column-gap': p.gap ?? '1em',
      }}
    />
  );
}
export type AspectRatioProps = Div & { ratio?: number };
export function AspectRatio(p: AspectRatioProps) {
  return (
    <div
      {...omit(p, 'ratio', 'class')}
      class={p.class}
      style={{ 'aspect-ratio': String(p.ratio ?? 1), overflow: 'hidden', width: '100%' }}
    />
  );
}
export type ScrollAreaProps = Div & { height?: string; label: string };
export function ScrollArea(p: ScrollAreaProps) {
  return (
    <div
      tabindex={0}
      role="region"
      aria-label={p.label}
      {...omit(p, 'height', 'label', 'class')}
      class={[s.scroller, p.class]}
      style={{ 'max-height': p.height ?? '20em' }}
    />
  );
}
export type AppShellProps = Box & { header?: JSX.Element; navigation?: JSX.Element; footer?: JSX.Element };
export function AppShell(p: AppShellProps) {
  return (
    <div id={p.id} class={[s.shell, p.class]} dir={p.dir}>
      {p.header && <header style={{ 'grid-column': '1/-1' }}>{p.header}</header>}
      {p.navigation && <aside>{p.navigation}</aside>}
      <div role="main" style={{ 'min-width': 0, 'grid-column': p.navigation ? 'auto' : '1/-1' }}>
        {p.children}
      </div>
      {p.footer && <footer style={{ 'grid-column': '1/-1' }}>{p.footer}</footer>}
    </div>
  );
}
export type InputGroupProps = Div & { leading?: JSX.Element; trailing?: JSX.Element };
export function InputGroup(p: InputGroupProps) {
  return (
    <div {...omit(p, 'leading', 'trailing', 'class', 'children')} class={[f.group, p.class]}>
      {p.leading != null && <span class={f.leading}>{p.leading}</span>}
      {p.children}
      {p.trailing != null && <span class={f.trailing}>{p.trailing}</span>}
    </div>
  );
}
export type SeparatorProps = Box & { orientation?: 'horizontal' | 'vertical'; decorative?: boolean };
export function Separator(p: SeparatorProps) {
  return (
    <div
      id={p.id}
      class={[s.divider, p.class]}
      role={p.decorative ? 'none' : 'separator'}
      aria-orientation={p.orientation ?? 'horizontal'}
    />
  );
}
