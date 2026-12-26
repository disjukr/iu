import { createSignal, omit, For, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Box } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
type Native<T extends keyof JSX.IntrinsicElements> = Omit<JSX.IntrinsicElements[T], 'class'> & {
  class?: JSX.ClassValue;
};
export type VisuallyHiddenProps = Native<'span'>;
export function VisuallyHidden(p: VisuallyHiddenProps) {
  return <span {...omit(p, 'class')} class={[s.description, p.class]} />;
}
export type QuoteProps = Native<'blockquote'>;
export function Quote(p: QuoteProps) {
  return <blockquote {...omit(p, 'class')} class={[s.quote, p.class]} />;
}
export type HighlightProps = Native<'mark'>;
export function Highlight(p: HighlightProps) {
  return <mark {...omit(p, 'class')} class={[s.mark, p.class]} />;
}
export type KeyboardKeyProps = Native<'kbd'>;
export function KeyboardKey(p: KeyboardKeyProps) {
  return <kbd {...omit(p, 'class')} class={[s.key, p.class]} />;
}
export type BadgeProps = Native<'span'>;
export function Badge(p: BadgeProps) {
  return <span {...omit(p, 'class')} class={[s.chip, p.class]} />;
}
export type LinkProps = Omit<Native<'a'>, 'onClick'> & {
  onClick?: JSX.EventHandler<HTMLAnchorElement, MouseEvent>;
} & { disabled?: boolean };
export function Link(p: LinkProps) {
  return (
    <a
      {...omit(p, 'class', 'href', 'disabled', 'onClick')}
      class={[s.link, p.class]}
      href={p.disabled ? undefined : p.href}
      role={p.disabled ? 'link' : p.role}
      aria-disabled={p.disabled ? 'true' : undefined}
      onClick={(e) => {
        if (p.disabled) e.preventDefault();
        else p.onClick?.(e);
      }}
    />
  );
}
export type IndicatorProps = Box & { label: string; color?: string };
export function Indicator(p: IndicatorProps) {
  return (
    <span id={p.id} dir={p.dir} class={p.class} style={{ position: 'relative', display: 'inline-flex' }}>
      {p.children}
      <span
        role="img"
        aria-label={p.label}
        class={s.dot}
        style={{
          position: p.children != null ? 'absolute' : 'static',
          'inset-inline-end': '-.15em',
          top: '-.15em',
          'background-color': p.color,
        }}
      />
    </span>
  );
}
export type AlertProps = Box & { title?: string; urgent?: boolean; onDismiss?: () => void };
export function Alert(p: AlertProps) {
  return (
    <div
      id={p.id}
      dir={p.dir}
      class={[s.panel, s.row, motion.enter, p.urgent && s.error, p.class]}
      role={p.urgent ? 'alert' : 'status'}
    >
      {p.title && <strong>{p.title}</strong>}
      <div style={{ flex: '1' }}>{p.children}</div>
      {p.onDismiss && (
        <button type="button" class={s.item} onClick={() => p.onDismiss?.()}>
          Dismiss
        </button>
      )}
    </div>
  );
}
export type EmptyStateProps = Box & { title: string; actions?: JSX.Element };
export function EmptyState(p: EmptyStateProps) {
  return (
    <section id={p.id} dir={p.dir} class={[s.stack, s.panel, motion.fade, p.class]}>
      <strong>{p.title}</strong>
      {p.children}
      {p.actions}
    </section>
  );
}
export type ResultProps = EmptyStateProps & { status: 'success' | 'error' | 'info' };
export function Result(p: ResultProps) {
  return (
    <section
      id={p.id}
      dir={p.dir}
      class={[s.stack, s.panel, motion.fade, p.class]}
      style={{ 'align-items': 'center', 'text-align': 'center' }}
    >
      <div role={p.status === 'error' ? 'alert' : 'status'} class={p.status === 'error' && s.error}>
        <span class={s.hidden}>{p.status}</span>
        <h2 style={{ 'font-size': '1.25em', 'font-weight': 600 }}>{p.title}</h2>
      </div>
      {p.children}
      {p.actions}
    </section>
  );
}
export type ListProps = Box & { ordered?: boolean; items?: readonly JSX.Element[] };
export function List(p: ListProps) {
  const content = () => (p.items ? p.items.map((x) => <li>{x}</li>) : p.children);
  return (
    <>
      {p.ordered ? (
        <ol
          id={p.id}
          dir={p.dir}
          class={p.class}
          style={{ 'padding-inline-start': '1.5em', 'list-style': 'decimal' }}
        >
          {content()}
        </ol>
      ) : (
        <ul
          id={p.id}
          dir={p.dir}
          class={p.class}
          style={{ 'padding-inline-start': '1.5em', 'list-style': 'disc' }}
        >
          {content()}
        </ul>
      )}
    </>
  );
}
export type DataListProps = Box & { items: readonly { label: string; value: JSX.Element }[] };
export function DataList(p: DataListProps) {
  return (
    <dl
      id={p.id}
      dir={p.dir}
      class={[s.grid, p.class]}
      style={{ 'grid-template-columns': 'minmax(0,1fr) minmax(0,2fr)', 'overflow-wrap': 'anywhere' }}
    >
      <For each={p.items}>
        {(item) => (
          <>
            <dt class={s.muted}>{item.label}</dt>
            <dd>{item.value}</dd>
          </>
        )}
      </For>
    </dl>
  );
}
export type TimelineProps = Box & { items: readonly { time: string; content: JSX.Element }[] };
export function Timeline(p: TimelineProps) {
  return (
    <ol
      id={p.id}
      dir={p.dir}
      class={[s.stack, p.class]}
      style={{ 'padding-inline-start': '1.25em', 'border-inline-start': s.line, 'list-style': 'disc' }}
    >
      <For each={p.items}>
        {(item) => (
          <li>
            <div class={s.muted}>{item.time}</div>
            {item.content}
          </li>
        )}
      </For>
    </ol>
  );
}
export type ImageProps = Omit<Native<'img'>, 'alt' | 'src' | 'onLoad' | 'onError'> & {
  src: string;
  alt: string;
  fallback?: JSX.Element;
  placeholder?: JSX.Element;
  onError?: () => void;
  onLoad?: () => void;
};
export function Image(p: ImageProps) {
  const [state, setState] = createSignal<'loading' | 'loaded' | 'failed'>(() => {
    // Reset on a new request, including a return to a previously failed source.
    void p.src;
    void p.srcset;
    return 'loading' as const;
  });
  function finish(result: 'loaded' | 'failed') {
    if (state() === result) return;
    setState(result);
    if (result === 'loaded') p.onLoad?.();
    else p.onError?.();
  }
  function checkImage(image: HTMLImageElement) {
    // A cached server-rendered image can finish before hydration attaches listeners.
    onSettled(() => {
      if (image.isConnected && image.complete) finish(image.naturalWidth ? 'loaded' : 'failed');
    });
  }
  const sized = () => Number(p.width) > 0 && Number(p.height) > 0;
  const content = () => (
    <>
      {state() === 'failed' ? (
        <span
          role="img"
          aria-label={p.alt}
          class={s.imageFallback}
          style={
            sized()
              ? { 'inline-size': p.width + 'px', 'aspect-ratio': p.width + ' / ' + p.height }
              : undefined
          }
        >
          {p.fallback ?? p.alt}
        </span>
      ) : (
        <img
          {...omit(p, 'placeholder', 'fallback', 'onLoad', 'onError', 'ref')}
          ref={[p.ref, checkImage]}
          onLoad={() => finish('loaded')}
          onError={() => finish('failed')}
        />
      )}
    </>
  );
  return (
    <>
      {p.placeholder != null ? (
        <span class={s.imageFrame}>
          {content()}
          {state() === 'loading' && (
            <span class={s.imagePlaceholder} style={{ contain: sized() ? 'size' : undefined }}>
              {p.placeholder}
            </span>
          )}
        </span>
      ) : (
        content()
      )}
    </>
  );
}
export type AvatarProps = Box & { name: string; src?: string };
export function Avatar(p: AvatarProps) {
  const initials = () =>
    p.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => Array.from(w)[0])
      .join('')
      .toLocaleUpperCase();
  return (
    <span id={p.id} dir={p.dir} class={[s.avatar, p.class]} role="img" aria-label={p.name} title={p.name}>
      {p.src ? (
        <Image
          src={p.src}
          alt=""
          style={{ width: '100%', height: '100%', 'object-fit': 'cover' }}
          fallback={initials()}
        />
      ) : (
        initials()
      )}
    </span>
  );
}
export type AvatarGroupProps = Box & { items: readonly AvatarProps[]; max?: number };
export function AvatarGroup(p: AvatarGroupProps) {
  const n = () => Math.max(0, p.max ?? p.items.length);
  return (
    <div id={p.id} dir={p.dir} class={[s.row, p.class]}>
      {p.items.slice(0, n()).map((a) => (
        <Avatar {...a} />
      ))}
      {p.items.length > n() && (
        <span
          class={s.avatar}
          role="img"
          aria-label={p.items
            .slice(n())
            .map((a) => a.name)
            .join(', ')}
        >
          +{p.items.length - n()}
        </span>
      )}
    </div>
  );
}
