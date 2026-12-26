import { Button } from './Button.js';
import { Icon } from './Icon.js';
import check from '@iconify-icons/material-symbols/check-circle-outline';
import warning from '@iconify-icons/material-symbols/error-outline';
import info from '@iconify-icons/material-symbols/info-outline';
import close from '@iconify-icons/material-symbols/close';
import * as f from './feedback.css.js';
import { Show, createSignal, omit, For, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import type { Box } from './state.js';
import * as d from './data.css.js';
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
export type HighlightProps = Native<'mark'> & { current?: boolean };
export function Highlight(p: HighlightProps) {
  return (
    <mark
      {...omit(p, 'class', 'current')}
      data-current={p.current ? '' : undefined}
      class={[s.mark, p.class]}
    />
  );
}
export type KeyboardKeyProps = Native<'kbd'>;
export function KeyboardKey(p: KeyboardKeyProps) {
  return <kbd {...omit(p, 'class')} class={[s.key, p.class]} />;
}
export type BadgeProps = Native<'span'> & { tone?: 'neutral' | 'success' | 'warning' | 'danger' };
export function Badge(p: BadgeProps) {
  return <span {...omit(p, 'class', 'tone')} data-tone={p.tone} class={[f.badge, p.class]} />;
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
export type IndicatorProps = Box & { label: string; color?: string; position?: 'top' | 'bottom' };
export function Indicator(p: IndicatorProps) {
  return (
    <span id={p.id} dir={p.dir} class={[f.indicator, p.class]}>
      {p.children}
      <Show when={p.label} keyed>
        {(label) => (
          <span
            role="img"
            aria-label={label}
            class={f.dot}
            data-position={p.children != null ? (p.position ?? 'top') : undefined}
            style={{ 'background-color': p.color }}
          />
        )}
      </Show>
    </span>
  );
}
export type AlertProps = Box & {
  title?: string;
  urgent?: boolean;
  onDismiss?: () => void;
  icon?: JSX.Element;
};
export function Alert(p: AlertProps) {
  return (
    <div id={p.id} dir={p.dir} class={[f.alert, motion.enter, p.class]} role={p.urgent ? 'alert' : 'status'}>
      <span class={f.sign} aria-hidden="true">
        {p.icon ?? <Icon icon={p.urgent ? warning : info} size="1.25em" />}
      </span>
      <div class={f.detail}>
        {p.title && <strong>{p.title}</strong>}
        {p.children != null && <div class={p.title ? f.copy : undefined}>{p.children}</div>}
      </div>
      {p.onDismiss && (
        <Button
          variant="ghost"
          padding="fit"
          class={f.dismiss}
          aria-label="Dismiss"
          onClick={() => p.onDismiss?.()}
        >
          <Icon icon={close} size="1.125em" />
        </Button>
      )}
    </div>
  );
}
export type EmptyStateProps = Box & { title: string; actions?: JSX.Element; icon?: JSX.Element };
export function EmptyState(p: EmptyStateProps) {
  return (
    <section id={p.id} dir={p.dir} class={[f.status, motion.fade, p.class]}>
      {p.icon && (
        <span class={f.symbol} aria-hidden="true">
          {p.icon}
        </span>
      )}
      <h2>{p.title}</h2>
      {p.children != null && <div class={f.copy}>{p.children}</div>}
      {p.actions && <div class={f.actions}>{p.actions}</div>}
    </section>
  );
}
export type ResultProps = EmptyStateProps & { status: 'success' | 'error' | 'info' };
export function Result(p: ResultProps) {
  return (
    <section id={p.id} dir={p.dir} class={[f.status, motion.fade, p.class]}>
      <Show when={p.status} keyed>
        {(status) => (
          <span class={[f.symbol, motion.confirmedIcon]} data-status={status} aria-hidden="true">
            {p.icon ?? <Icon icon={{ success: check, error: warning, info }[status]} size="2em" />}
          </span>
        )}
      </Show>
      <div role={p.status === 'error' ? 'alert' : 'status'}>
        <span class={s.hidden}>{p.status}</span>
        <h2>{p.title}</h2>
      </div>
      {p.children != null && <div class={f.copy}>{p.children}</div>}
      {p.actions && <div class={f.actions}>{p.actions}</div>}
    </section>
  );
}
export type ListProps = Box & { ordered?: boolean; navigation?: boolean; items?: readonly JSX.Element[] };
export function List(p: ListProps) {
  const content = () => (p.items ? p.items.map((x) => <li>{x}</li>) : p.children);
  return (
    <>
      {p.ordered ? (
        <ol id={p.id} dir={p.dir} class={[d.list, p.class]} data-navigation={p.navigation ? '' : undefined}>
          {content()}
        </ol>
      ) : (
        <ul id={p.id} dir={p.dir} class={[d.list, p.class]} data-navigation={p.navigation ? '' : undefined}>
          {content()}
        </ul>
      )}
    </>
  );
}
export type DataListProps = Box & { items: readonly { label: string; value: JSX.Element }[] };
export function DataList(p: DataListProps) {
  return (
    <dl id={p.id} dir={p.dir} class={[d.details, p.class]}>
      <For each={p.items}>
        {(item) => (
          <div>
            <dt>{item.label}</dt>
            <dd>{item.value ?? '—'}</dd>
          </div>
        )}
      </For>
    </dl>
  );
}
export type TimelineProps = Box & {
  items: readonly { time: string; dateTime?: string; current?: boolean; content: JSX.Element }[];
};
export function Timeline(p: TimelineProps) {
  return (
    <ol id={p.id} dir={p.dir} class={[d.timeline, p.class]}>
      <For each={p.items}>
        {(item) => (
          <li aria-current={item.current ? 'step' : undefined}>
            <div>{item.content}</div>
            {item.dateTime ? (
              <time datetime={item.dateTime} class={d.stamp}>
                {item.time}
              </time>
            ) : (
              <span class={d.stamp}>{item.time}</span>
            )}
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
