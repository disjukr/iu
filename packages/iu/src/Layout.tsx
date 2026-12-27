import * as w from './workbench.css.js';
import { createEffect, createSignal, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Box, Density } from './state.js';
import { shell } from './navigation.css.js';
import * as l from './layout.css.js';
import * as f from './field.css.js';
import * as s from './primitives.css.js';
type Div = Omit<JSX.IntrinsicElements['div'], 'style' | 'class'> & Box;
export type StackProps = Div & {
  direction?: 'row' | 'column';
  wrap?: boolean;
  gap?: string;
  rowGap?: string;
  align?: JSX.CSSProperties['align-items'];
  justify?: JSX.CSSProperties['justify-content'];
};
export function Stack(p: StackProps) {
  return (
    <div
      {...omit(p, 'direction', 'gap', 'rowGap', 'wrap', 'class', 'align', 'justify')}
      class={[s.stack, l.group, p.class]}
      style={{
        'flex-direction': p.direction ?? 'column',
        'row-gap': p.rowGap ?? p.gap,
        'column-gap': p.gap,
        'align-items': p.align,
        'justify-content': p.justify,
        'flex-wrap': p.wrap ? 'wrap' : 'nowrap',
      }}
    />
  );
}
export type GridProps = Div & { columns?: number; minWidth?: string; gap?: string };
export function Grid(p: GridProps) {
  const tracks = () => {
    const n = p.columns && Math.max(1, Math.floor(p.columns));
    if (n && !p.minWidth) return `repeat(${n},minmax(0,1fr))`;
    const min = p.minWidth ?? '14em',
      gap = p.gap ?? 'var(--iu-grid-gap)';
    const basis = n ? `max(${min},(100% - (${n - 1}) * ${gap}) / ${n})` : min;
    return `repeat(auto-fit,minmax(min(100%, ${basis}),1fr))`;
  };
  return (
    <div
      {...omit(p, 'columns', 'minWidth', 'gap', 'class')}
      class={[s.grid, l.group, p.class]}
      style={{
        'grid-template-columns': tracks(),
        gap: p.gap,
      }}
    />
  );
}
export type MasonryProps = GridProps;
export function Masonry(p: MasonryProps) {
  return (
    <div
      {...omit(p, 'columns', 'minWidth', 'gap', 'class')}
      class={[l.masonry, p.class]}
      style={{
        'column-count': p.columns ?? 'auto',
        'column-width': p.minWidth ?? (p.columns ? 'auto' : '14em'),
        '--iu-column-gap': p.gap,
      }}
    />
  );
}
export type AspectRatioProps = Div & { ratio?: number };
export function AspectRatio(p: AspectRatioProps) {
  return (
    <div
      {...omit(p, 'ratio', 'class')}
      class={[l.ratio, p.class]}
      style={{ 'aspect-ratio': String(p.ratio && p.ratio > 0 && Number.isFinite(p.ratio) ? p.ratio : 1) }}
    />
  );
}
export type ScrollAreaProps = Div & { height?: string; label: string };
export function ScrollArea(p: ScrollAreaProps) {
  const [el, ref] = createSignal<HTMLDivElement>();
  createEffect(el, (node) => {
    if (!node) return;
    const edges = () => {
      node.toggleAttribute('data-above', node.scrollTop > 1);
      node.toggleAttribute('data-below', node.scrollHeight - node.clientHeight - node.scrollTop > 1);
    };
    const resize = new ResizeObserver(edges);
    const observe = () => {
      resize.disconnect();
      resize.observe(node);
      for (const child of Array.from(node.children)) resize.observe(child);
      edges();
    };
    const changes = new MutationObserver(observe);
    changes.observe(node, { childList: true, subtree: true, characterData: true });
    node.addEventListener('scroll', edges, { passive: true });
    observe();
    return () => {
      changes.disconnect();
      resize.disconnect();
      node.removeEventListener('scroll', edges);
    };
  });
  return (
    <div
      tabindex={0}
      role="region"
      aria-label={p.label}
      {...omit(p, 'height', 'label', 'class', 'ref')}
      ref={[ref, p.ref]}
      class={[l.scroll, p.class]}
      style={{ 'max-height': p.height ?? '20em' }}
    />
  );
}
export type AppShellProps = Div & {
  /** A persistent Sidebar beside the scrollable content area. */
  sidebar?: JSX.Element;
  sidebarWidth?: number;
  collapsed?: boolean;
  opening?: boolean;
  backdrop?: JSX.Element;
  resizeHandle?: JSX.Element;
  contentClass?: JSX.ClassValue;
  density?: Density;
  /** Omit the main landmark when embedded inside another app. */
  embedded?: boolean;
  header?: JSX.Element;
  navigation?: JSX.Element;
  footer?: JSX.Element;
};
export function AppShell(p: AppShellProps) {
  const rest = omit(
    p,
    'class',
    'children',
    'density',
    'embedded',
    'header',
    'footer',
    'navigation',
    'sidebar',
    'sidebarWidth',
    'collapsed',
    'opening',
    'backdrop',
    'resizeHandle',
    'contentClass',
  );
  if ('sidebar' in p) {
    return (
      <div
        {...rest}
        class={[w.shell, p.class]}
        data-density={p.density}
        style={{ '--iu-sidebar-size': (p.sidebarWidth ?? 204) + 'px' }}
        data-mini={p.collapsed || undefined}
        data-opening={p.opening || undefined}
      >
        {p.backdrop}
        {p.sidebar}
        {p.resizeHandle}
        <div data-content="" class={[w.stage, p.contentClass]} role={p.embedded ? undefined : 'main'}>
          {p.header}
          {p.children}
          {p.footer}
        </div>
      </div>
    );
  }
  return (
    <div id={p.id} class={[shell, p.class]} dir={p.dir} data-density={p.density}>
      {p.header && <header>{p.header}</header>}
      {p.navigation && <aside>{p.navigation}</aside>}
      <div
        data-content=""
        role={p.embedded ? undefined : 'main'}
        style={{ 'grid-column': p.navigation ? undefined : '1/-1' }}
      >
        {p.children}
      </div>
      {p.footer && <footer>{p.footer}</footer>}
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
export type SeparatorProps = Box & {
  orientation?: 'horizontal' | 'vertical';
  decorative?: boolean;
  inset?: string;
};
export function Separator(p: SeparatorProps) {
  return (
    <div
      id={p.id}
      dir={p.dir}
      class={[l.boundary, p.class]}
      data-vertical={p.orientation === 'vertical' ? '' : undefined}
      style={{ '--iu-indent': p.inset ?? '0px' }}
      role={p.decorative ? 'none' : 'separator'}
      aria-orientation={p.decorative ? undefined : (p.orientation ?? 'horizontal')}
    />
  );
}
