import { Button } from './Button.js';
import { Icon } from './Icon.js';
import { focusRing } from './root.css.js';
import check from '@iconify-icons/material-symbols/check-circle-outline';
import warning from '@iconify-icons/material-symbols/error-outline';
import info from '@iconify-icons/material-symbols/info-outline';
import close from '@iconify-icons/material-symbols/close';
import * as f from './feedback.css.js';
import { Floating } from './Floating.js';
import person from '@iconify-icons/material-symbols/person-outline';
import { observeCompact, observeWidth } from './measure.js';
import * as m from './media.css.js';
import { Show, createSignal, createUniqueId, omit, For, onSettled } from 'solid-js';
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
  /** Keep the same corners during loading, failure and recovery. */
  radius?: string;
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
          role={p.alt ? 'img' : undefined}
          aria-hidden={!p.alt ? 'true' : undefined}
          aria-label={p.alt || undefined}
          class={[m.imageFallback, p.class]}
          style={{
            'inline-size': sized() ? p.width + 'px' : undefined,
            'aspect-ratio': sized() ? p.width + ' / ' + p.height : undefined,
            'border-radius': p.radius,
          }}
        >
          {p.fallback ?? p.alt}
        </span>
      ) : (
        <img
          {...omit(p, 'placeholder', 'fallback', 'onLoad', 'onError', 'ref', 'class', 'radius')}
          class={[m.image, p.class]}
          ref={[p.ref, checkImage]}
          onLoad={() => finish('loaded')}
          onError={() => finish('failed')}
        />
      )}
    </>
  );
  return (
    <>
      {p.placeholder != null || p.radius != null ? (
        <span class={m.imageFrame} style={{ 'border-radius': p.radius }}>
          {content()}
          {state() === 'loading' && p.placeholder != null && (
            <span
              class={m.imagePlaceholder}
              aria-hidden="true"
              style={{ contain: sized() ? 'size' : undefined }}
            >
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
export type AvatarProps = Box & {
  name: string;
  src?: string;
  /** Hide a duplicate name beside visible text. */ decorative?: boolean;
};
let segments: Intl.Segmenter | undefined;
const firstLetter = (word: string) =>
  typeof Intl.Segmenter === 'function'
    ? (segments ??= new Intl.Segmenter('en')).segment(word)[Symbol.iterator]().next().value?.segment
    : Array.from(word)[0];
export function Avatar(p: AvatarProps) {
  const initials = () => p.name.trim().split(/\s+/).slice(0, 2).map(firstLetter).join('').toUpperCase();
  return (
    <span
      id={p.id}
      dir={p.dir}
      class={[m.avatar, p.class]}
      role={p.decorative ? undefined : 'img'}
      aria-label={p.decorative ? undefined : p.name}
      aria-hidden={p.decorative ? 'true' : undefined}
      title={p.decorative ? undefined : p.name}
    >
      <span class={m.initials} aria-hidden="true">
        {initials() || <Icon icon={person} size="1.375em" />}
      </span>
      {p.src && <Image src={p.src} alt="" fallback={false} />}
    </span>
  );
}
export type AvatarGroupProps = Box & { items: readonly AvatarProps[]; max?: number; label?: string };
export function AvatarGroup(p: AvatarGroupProps) {
  const [available, measure] = createSignal(Infinity);
  const [open, show] = createSignal(false);
  const [anchor, attach] = createSignal<HTMLButtonElement>();
  const id = 'iu-people-' + createUniqueId();
  const [root, ref] = createSignal<HTMLDivElement>();
  const compact = observeCompact(root);
  observeWidth(root, (width) => measure(width));
  // Each circle after the first overlaps its predecessor by half an em.
  const capacity = () => Math.max(1, Math.floor((available() - 0.5) / (compact() ? 1.5 : 2)));
  const count = () =>
    Math.max(
      0,
      Math.min(
        Math.floor(p.max ?? p.items.length),
        p.items.length > capacity() ? capacity() - 1 : capacity(),
      ),
    );
  const extra = () => p.items.length - count();
  return (
    <div
      id={p.id}
      dir={p.dir}
      class={[m.avatars, p.class]}
      ref={ref}
      role="group"
      aria-label={p.label ?? 'People'}
    >
      <For each={p.items.slice(0, count())}>{(a) => <Avatar {...a} />}</For>
      {extra() > 0 && (
        <>
          <button
            type="button"
            class={m.peopleButton}
            ref={attach}
            aria-label={`+${extra()} · Show all ${p.items.length} people`}
            aria-haspopup="dialog"
            aria-controls={id}
            aria-expanded={open() ? 'true' : 'false'}
            onClick={() => show(!open())}
          >
            <span class={m.initials} dir="ltr">
              +{extra()}
            </span>
          </button>
          <Floating
            anchor={anchor()}
            open={open()}
            id={id}
            role="dialog"
            tabIndex={0}
            class={[m.people, focusRing]}
            label={p.label ?? 'People'}
            close={() => show(false)}
            focus
            placement="bottom-end"
          >
            <ul>
              <For each={p.items}>
                {(item) => (
                  <li>
                    <Avatar name={item.name} src={item.src} decorative />
                    <bdi>{item.name}</bdi>
                  </li>
                )}
              </For>
            </ul>
          </Floating>
        </>
      )}
    </div>
  );
}
