import * as w from './workbench.css.js';
import { For, createSignal, createEffect, createUniqueId, createMemo, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Link } from './Content.js';
import { Button } from './Button.js';
import pause from '@iconify-icons/material-symbols/pause';
import play from '@iconify-icons/material-symbols/play-arrow';
import * as media from './media.css.js';
import check from '@iconify-icons/material-symbols/check';
import arrowBack from '@iconify-icons/material-symbols/arrow-back';
import chevronLeft from '@iconify-icons/material-symbols/chevron-left';
import chevronRight from '@iconify-icons/material-symbols/chevron-right';
import more from '@iconify-icons/material-symbols/more-horiz';
import expandMore from '@iconify-icons/material-symbols/expand-more';
import { Icon } from './Icon.js';
import { Floating } from './Floating.js';
import * as n from './navigation.css.js';
import {
  state,
  move,
  rtl,
  aria,
  clamp,
  disclosure,
  type Box,
  type Density,
  type OpenProps,
  type ValueProps,
} from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { observeWidth } from './measure.js';
import { choiceMotion } from './choiceMotion.js';
export type Destination = {
  label: string;
  href: string;
  icon?: JSX.Element;
  current?: boolean;
  onClick?: JSX.EventHandler<HTMLAnchorElement, MouseEvent>;
  disabled?: boolean;
};
/** An href navigates the browser. Omit it for a local action or a static label. */
export type BreadcrumbItem = { title?: string } & (
  | Destination
  | (Omit<Destination, 'href' | 'onClick'> & { href?: never; onClick?: () => void })
);
export type BreadcrumbsProps = {
  label?: string;
  items: readonly BreadcrumbItem[];
  maxItems?: number;
  density?: Density;
  /** Show an arrow before the path, including when static parents are collapsed. */
  onBack?: () => void;
  backLabel?: string;
};
type Submenu<T = Destination> = { label: string; links: readonly T[]; content?: JSX.Element };
function NavGroup(p: Submenu<BreadcrumbItem> & { compact?: boolean }) {
  const [open, show] = createSignal(false);
  const [anchor, ref] = createSignal<HTMLButtonElement>();
  const id = 'iu-nav-' + createUniqueId();
  return (
    <>
      <button
        type="button"
        aria-expanded={aria(open())}
        aria-controls={id}
        ref={ref}
        aria-label={p.label}
        class={[p.compact ? n.more : n.menuTrigger, !p.compact && s.expandTrigger]}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            show(true);
          }
        }}
        onClick={() => show(!open())}
      >
        {p.compact ? (
          <Icon icon={more} size="1.25em" />
        ) : (
          <>
            {p.label}
            <Icon icon={expandMore} size="1.125em" />
          </>
        )}
      </button>
      <Floating
        anchor={anchor()}
        role="group"
        label={p.label}
        id={id}
        open={open()}
        focus
        class={n.panel}
        close={() => show(false)}
      >
        <div class={n.section} onKeyDown={(e) => move(e, e.currentTarget, 'a[href],button', 'y')}>
          {p.content && <div class={n.extra}>{p.content}</div>}
          <For each={p.links}>
            {(d) => <TrailItem item={d} current={d.current} close={() => show(false)} />}
          </For>
        </div>
      </Floating>
    </>
  );
}

function TrailItem(p: { item: BreadcrumbItem; current?: boolean; close?: () => void }) {
  const d = p.item;
  const attrs = () => ({
    title: d.title ?? (p.close ? undefined : d.label),
    'aria-current': p.current ? 'page' as const : undefined,
  });
  if (d.href !== undefined) {
    return (
      <Link
        {...attrs()}
        href={d.href}
        disabled={d.disabled}
        onClick={(event) => {
          d.onClick?.(event);
          p.close?.();
        }}
      >
        {d.icon}
        {d.label}
      </Link>
    );
  }
  if (d.onClick) {
    return (
      <button
        {...attrs()}
        class={n.trailAction}
        type="button"
        disabled={d.disabled}
        onClick={() => {
          d.onClick?.();
          p.close?.();
        }}
      >
        {d.icon}
        {d.label}
      </button>
    );
  }
  return (
    <>
      {p.current ? <h2 {...attrs()}>{d.icon}{d.label}</h2> : <span {...attrs()}>{d.icon}{d.label}</span>}
    </>
  );
}

export function Breadcrumbs(p: BreadcrumbsProps) {
  const [element, ref] = createSignal<HTMLElement>();
  const [narrow, setNarrow] = createSignal(false);
  observeWidth(() => p.items.length > 3 ? element() : undefined, (width) => setNarrow(width < 21));
  const limit = () => narrow() ? 3 : Math.max(3, p.maxItems ?? 4);
  const visible = createMemo(() => {
    if (p.items.length <= limit()) return p.items;
    return [p.items[0], null, ...p.items.slice(2 - limit())];
  });
  const backLabel = () =>
    p.backLabel ?? (p.items.length > 1 ? 'Back to ' + p.items[p.items.length - 2].label : 'Back');
  return (
    <nav ref={ref} class={n.breadcrumbs} aria-label={p.label ?? 'Breadcrumbs'} data-density={p.density}>
      {p.onBack && (
        <Button variant="ghost" aria-label={backLabel()} title={backLabel()} onClick={() => p.onBack?.()}>
          <Icon icon={arrowBack} size="1.2em" />
        </Button>
      )}
      <ol class={n.trail}>
        <For each={visible()}>
          {(d, i) => {
            const current = () => i() === visible().length - 1;
            return (
              <li data-context={d && !current() && d.href === undefined && !d.onClick ? '' : undefined}>
                {d ? (
                  <TrailItem item={d} current={current()} />
                ) : (
                  <NavGroup compact label="Show parent pages" links={p.items.slice(1, 2 - limit())} />
                )}
                {!current() && <Icon icon={chevronRight} size="1.1em" />}
              </li>
            );
          }}
        </For>
      </ol>
    </nav>
  );
}
export type BottomNavigationProps = { label?: string; items: readonly Destination[]; density?: Density };
export function BottomNavigation(p: BottomNavigationProps) {
  return (
    <nav
      ref={choiceMotion(() => p.items.find((d) => d.current)?.href)}
      aria-label={p.label ?? 'Primary'}
      class={[s.choices, n.bottom]}
      data-density={p.density}
    >
      <For each={p.items}>
        {(d) => (
          <Link
            href={d.href}
            onClick={d.onClick}
            disabled={d.disabled}
            aria-current={d.current ? 'page' : undefined}
          >
            {d.icon}
            {d.label}
          </Link>
        )}
      </For>
    </nav>
  );
}
export type NavigationMenuProps = {
  label: string;
  density?: Density;
  items: readonly (Destination | Submenu)[];
};
export function NavigationMenu(p: NavigationMenuProps) {
  return (
    <nav aria-label={p.label} class={n.menu} data-density={p.density}>
      <For each={p.items}>
        {(item) =>
          'links' in item ? (
            <NavGroup {...item} />
          ) : (
            <Link
              href={item.href}
              disabled={item.disabled}
              onClick={item.onClick}
              aria-current={item.current ? 'page' : undefined}
            >
              {item.icon}
              {item.label}
            </Link>
          )
        }
      </For>
    </nav>
  );
}
export type SidebarProps = Box &
  OpenProps & {
    label: string;
    density?: Density;
    brand?: JSX.Element;
    navigation?: JSX.Element;
    action?: JSX.Element;
    collapsed?: boolean;
    listRef?: JSX.IntrinsicElements['nav']['ref'];
    listClass?: JSX.ClassValue;
  };
export function Sidebar(p: SidebarProps) {
  if ('brand' in p) {
    return (
      <aside
        class={[w.rail, p.class]}
        id={p.id}
        dir={p.dir}
        data-density={p.density}
        data-collapsed={p.collapsed || undefined}
        aria-label={p.label}
      >
        <div class={w.top} data-sidebar-top="">
          <div class={w.brand}>{p.brand}</div>
          {p.navigation}
        </div>
        <div class={w.heading} data-sidebar-heading="">
          {!p.collapsed && <h2>{p.label}</h2>}
          {p.action}
        </div>
        <nav ref={p.listRef} class={[w.list, p.listClass]} aria-label={p.label}>
          {p.children}
        </nav>
      </aside>
    );
  }
  const [open, set] = disclosure({
    get open() {
      return p.open;
    },
    defaultOpen: p.defaultOpen ?? true,
    onOpenChange: (v) => p.onOpenChange?.(v),
  });
  const id = 'iu-sidebar-' + createUniqueId();
  return (
    <aside class={[w.rail, p.class]} id={p.id} dir={p.dir} data-density={p.density}>
      <div data-sidebar-group="" data-expanded={open() || undefined}>
        <div data-sidebar-trigger="">
          <button
            type="button"
            disabled={p.disabled}
            aria-expanded={aria(open())}
            aria-controls={id}
            onClick={() => set(!open())}
          >
            <Icon icon={chevronRight} size="12px" />
            {p.label}
          </button>
        </div>
        <nav id={id} aria-label={p.label} data-sidebar-collapse="" aria-hidden={aria(!open())} inert={!open()}>
          <div>
            <div class={w.list}>{p.children}</div>
          </div>
        </nav>
      </div>
    </aside>
  );
}
export type PaginationProps = ValueProps<number> & { pages: number; label?: string; density?: Density };
export function Pagination(p: PaginationProps) {
  const [v, set] = state(p, 1),
    total = () => Math.max(1, Math.floor(p.pages)),
    page = () => clamp(v(), 1, total());
  const [element, attach] = createSignal<HTMLElement>();
  const [small, compact] = createSignal(false);
  observeWidth(element, (width) => compact(width < 18));
  // Keep previous and next in place at both ends of the result set.
  const pages = createMemo(() => {
    const count = total(),
      at = page();
    const from = (start: number, length: number) => Array.from({ length }, (_, i) => start + i);
    if (small() && count > 5) {
      if (at <= 3) return [1, 2, 3, null, count];
      if (at >= count - 2) return [1, null, ...from(count - 2, 3)];
      return [1, null, at, null, count];
    }
    if (count <= 7) return from(1, count);
    if (at <= 4) return [...from(1, 5), null, count];
    if (at >= count - 3) return [1, null, ...from(count - 4, 5)];
    return [1, null, at - 1, at, at + 1, null, count];
  });
  return (
    <nav
      ref={[choiceMotion(page), attach]}
      class={[s.choices, n.paging]}
      data-density={p.density}
      aria-label={p.label ?? 'Pagination'}
    >
      <button
        type="button"
        aria-label="Previous"
        title="Previous"
        class={n.page}
        disabled={p.disabled || page() === 1}
        onClick={() => set(page() - 1)}
      >
        <Icon icon={chevronLeft} size="1.5em" />
      </button>
      <For each={pages()}>
        {(number) =>
          number == null ? (
            <span aria-hidden="true" class={n.ellipsis}>
              …
            </span>
          ) : (
            <button
              type="button"
              class={n.page}
              disabled={p.disabled}
              aria-label={'Page ' + number}
              aria-current={page() === number ? 'page' : undefined}
              onClick={() => set(number)}
            >
              {number}
            </button>
          )
        }
      </For>
      <button
        type="button"
        aria-label="Next"
        title="Next"
        class={n.page}
        disabled={p.disabled || page() === total()}
        onClick={() => set(page() + 1)}
      >
        <Icon icon={chevronRight} size="1.5em" />
      </button>
    </nav>
  );
}
export type StepperProps = ValueProps<number> & {
  steps: readonly string[];
  density?: Density;
  label?: string;
  linear?: boolean;
};
export function Stepper(p: StepperProps) {
  const [v, set] = state(p, 0);
  const current = () => clamp(v(), 0, Math.max(0, p.steps.length - 1));
  return (
    <div class={n.stepContainer} data-density={p.density}>
      <ol class={n.steps} aria-label={p.label ?? 'Steps'}>
        <For each={p.steps}>
          {(label, i) => (
            <li class={n.step} data-reached={aria(i() <= current())}>
              <button
                type="button"
                class={n.stepButton}
                aria-current={i() === current() ? 'step' : undefined}
                data-complete={aria(i() < current())}
                aria-label={`${i() + 1}. ${label}`}
                disabled={p.disabled || (p.linear && i() > current() + 1)}
                onClick={() => set(i())}
              >
                <span aria-hidden="true" class={[n.number, i() < current() && motion.confirmedIcon]}>
                  {i() < current() ? <Icon icon={check} size="1.125em" /> : i() + 1}
                </span>{' '}
                <span class={n.name}>{label}</span>
              </button>
            </li>
          )}
        </For>
      </ol>
      {!!p.steps.length && (
        <div class={n.compactLabel} aria-hidden="true">
          {current() + 1} / {p.steps.length} · {p.steps[current()]}
        </div>
      )}
    </div>
  );
}
export type CarouselProps = ValueProps<number> & {
  label: string;
  slides: readonly JSX.Element[];
  loop?: boolean;
  /** Optional time between slides, in milliseconds. Stays paused after interaction. */
  autoPlay?: number;
};
export function Carousel(p: CarouselProps) {
  const [v, set] = state(p, 0),
    last = () => p.slides.length - 1;
  const position = createMemo<{ active: number; previous?: number }>((previous) => {
    const active = clamp(Math.floor(v()), 0, last());
    return previous?.active === active ? previous : { active, previous: previous?.active };
  });
  const index = () => position().active;
  const [backward, setBackward] = createSignal(false);
  let drag: { id: number; x: number; y: number } | undefined;
  const [paused, pauseSlides] = createSignal(false);
  const [reduced, reduce] = createSignal(false);
  const automatic = () => Boolean(p.autoPlay && p.autoPlay > 0 && last() > 0 && !p.disabled);
  const playing = () => automatic() && !paused() && !reduced() && !!(p.loop || index() < last());
  createEffect(automatic, (enabled) => {
    if (!enabled) return;
    const mediaQuery = matchMedia('(prefers-reduced-motion: reduce)');
    const adapt = () => {
      reduce(mediaQuery.matches);
      if (mediaQuery.matches) pauseSlides(true);
    };
    const suspend = () => {
      if (document.hidden) pauseSlides(true);
    };
    adapt();
    suspend();
    mediaQuery.addEventListener('change', adapt);
    document.addEventListener('visibilitychange', suspend);
    return () => {
      mediaQuery.removeEventListener('change', adapt);
      document.removeEventListener('visibilitychange', suspend);
    };
  });
  createEffect(
    () => ({ active: index(), run: playing(), delay: p.autoPlay }),
    ({ run, delay }) => {
      if (!run || !delay) return;
      const timer = setTimeout(() => go(1, true), Math.max(1000, delay));
      return () => clearTimeout(timer);
    },
  );
  function go(step: number, auto = false) {
    if (p.disabled || last() < 1) return;
    if (!auto) pauseSlides(true);
    setBackward(step < 0);
    set(p.loop ? (index() + step + p.slides.length) % p.slides.length : clamp(index() + step, 0, last()));
  }
  return (
    <section
      class={media.carousel}
      aria-label={p.label}
      aria-roledescription="carousel"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse' && automatic()) pauseSlides(true);
      }}
      onFocusIn={(e) => {
        if (automatic() && !(e.target as Element).closest('[data-playback]')) pauseSlides(true);
      }}
    >
      <div
        class={[motion.deck, media.carouselDeck]}
        tabindex={p.disabled || last() < 1 ? undefined : 0}
        onDragStart={(e) => {
          if (e.target instanceof HTMLImageElement) e.preventDefault();
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || e.altKey || e.ctrlKey || e.metaKey) return;
          const direction = rtl(e.currentTarget) ? -1 : 1;
          if (e.key === 'ArrowRight') go(direction);
          else if (e.key === 'ArrowLeft') go(-direction);
          else if (e.key === 'Home') go(-index());
          else if (e.key === 'End') go(last() - index());
          else return;
          e.preventDefault();
        }}
        onPointerDown={(e) => {
          if (
            p.disabled ||
            last() < 1 ||
            !e.isPrimary ||
            e.button !== 0 ||
            e.target.closest('a,button,input,textarea,select,[contenteditable]')
          )
            return;
          pauseSlides(true);
          drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          if (!drag || drag.id !== e.pointerId) return;
          const dx = e.clientX - drag.x,
            dy = e.clientY - drag.y;
          drag = undefined;
          if (Math.abs(dx) > Math.max(32, Math.abs(dy) * 1.5))
            go((dx < 0 ? 1 : -1) * (rtl(e.currentTarget) ? -1 : 1));
        }}
        onLostPointerCapture={() => {
          drag = undefined;
        }}
        data-backward={aria(p.loop ? backward() : index() < (position().previous ?? 0))}
      >
        <For each={p.slides}>
          {(slide, i) => (
            <div
              role="group"
              aria-roledescription="slide"
              aria-label={`${i() + 1} of ${p.slides.length}`}
              class={motion.slide}
              data-leaving={i() === position().previous ? '' : undefined}
              hidden={i() !== index()}
              inert={i() !== index()}
            >
              {slide}
            </div>
          )}
        </For>
      </div>
      <div class={media.carouselNav}>
        {automatic() && !reduced() && (
          <Button
            data-playback=""
            variant="ghost"
            padding="custom"
            class={media.playback}
            aria-label={playing() ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => {
              const wasPlaying = playing();
              if (!wasPlaying && index() === last() && !p.loop) go(-index());
              pauseSlides(wasPlaying);
            }}
          >
            <Icon icon={playing() ? pause : play} size="1.25em" />
          </Button>
        )}
        <Button
          aria-label="Previous"
          class={media.arrow}
          padding="custom"
          disabled={p.disabled || last() < 1}
          aria-disabled={aria(!p.loop && !index())}
          onClick={() => go(-1)}
        >
          <Icon icon={chevronLeft} size="1.375em" />
        </Button>
        <span role="status" class={media.position} aria-live={playing() ? 'off' : 'polite'} dir="ltr">
          {last() < 0 ? 0 : index() + 1} / {p.slides.length}
        </span>
        <Button
          aria-label="Next"
          class={media.arrow}
          padding="custom"
          disabled={p.disabled || last() < 1}
          aria-disabled={aria(!p.loop && index() === last())}
          onClick={() => go(1)}
        >
          <Icon icon={chevronRight} size="1.375em" />
        </Button>
      </div>
    </section>
  );
}
export type OverflowListProps = { items: readonly JSX.Element[]; max?: number; label?: string; density?: Density };
export function OverflowList(p: OverflowListProps) {
  const max = () => Math.max(0, Math.floor(p.max ?? 3));
  const [open, set] = createSignal(false),
    [limit, fit] = createSignal(max());
  const hidden = (i: number) => !open() && i >= limit();
  const extra = () => p.items.length - limit();
  let root: HTMLDivElement, trigger: HTMLButtonElement;
  createEffect(
    () => ({ items: p.items, max: max(), expanded: open() }),
    ({ items, max, expanded }) => {
      if (expanded && items.length > max) return;
      const parts = Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-part]'));
      let frame = 0;
      function measure() {
        const gap = parseFloat(getComputedStyle(root).columnGap) || 0;
        const width = root.clientWidth;
        let count = 0,
          used = 0;
        for (const part of parts) {
          if (count === max) break;
          const reserve = count < parts.length - 1 ? trigger.offsetWidth + gap : 0;
          used += part.getBoundingClientRect().width + (count ? gap : 0);
          if (used + reserve > width + 0.25) break;
          count++;
        }
        const focused = root.ownerDocument.activeElement;
        const moveFocus = !expanded && parts.slice(count).some((item) => item.contains(focused));
        const firstHidden = parts[limit()];
        fit(count);
        if (count === parts.length && expanded) set(false);
        if (moveFocus) onSettled(() => trigger.focus());
        else if (focused === trigger && count === parts.length) {
          onSettled(() => firstHidden?.querySelector<HTMLElement>('button:enabled,a[href]')?.focus());
        }
      }
      measure();
      const resize = new ResizeObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(measure);
      });
      for (const el of [root, ...parts, trigger]) resize.observe(el);
      return () => {
        resize.disconnect();
        cancelAnimationFrame(frame);
      };
    },
  );
  return (
    <div
      class={n.overflow}
      data-density={p.density}
      ref={(el) => {
        root = el;
      }}
    >
      <For each={p.items}>
        {(item, i) => (
          <span
            data-part=""
            class={[n.overflowItem, hidden(i()) && n.measured, i() >= limit() && motion.fade]}
            inert={hidden(i())}
          >
            {item}
          </span>
        )}
      </For>
      <Button
        variant="ghost"
        padding="fit"
        ref={(el) => {
          trigger = el;
        }}
        class={extra() <= 0 && n.measured}
        inert={extra() <= 0}
        aria-expanded={aria(open())}
        onClick={() => set(!open())}
      >
        {open() ? 'Show less' : (p.label ?? `${Math.max(0, extra())} more`)}
      </Button>
    </div>
  );
}
export type TableOfContentsProps = { target: string; label?: string; selector?: string; offset?: number; density?: Density };
function scrollingParent(el: Element) {
  for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
    if (/^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return node;
  }
  return undefined;
}
export function TableOfContents(p: TableOfContentsProps) {
  const [headings, set] = createSignal<HTMLElement[]>([]),
    [active, select] = createSignal('');
  let navigation: HTMLElement, scroller: Element | undefined;
  const offset = () => p.offset ?? (scroller ? 8 : 80);
  const top = () => (scroller?.getBoundingClientRect().top ?? 0) + offset();
  const id = 'iu-heading-' + createUniqueId();
  createEffect(
    () => [p.target, p.selector],
    ([target, selector]) => {
      const parent = document.querySelector(target!);
      if (!parent) return;
      scroller = scrollingParent(parent);
      const assigned = new Map<HTMLElement, string>();
      let list: HTMLElement[] = [],
        count = 0;
      function scroll() {
        const edge = top() + 1;
        const atEnd =
          scroller &&
          scroller.scrollTop > 0 &&
          scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
        select(
          (atEnd
            ? list.at(-1)
            : (list.filter((el) => el.getBoundingClientRect().top <= edge).at(-1) ?? list[0])
          )?.id ?? '',
        );
      }
      function scan() {
        list = Array.from(parent!.querySelectorAll<HTMLElement>(selector ?? 'h2,h3,h4'));
        for (const el of list)
          if (!el.id) {
            el.id = id + '-' + count++;
            assigned.set(el, el.id);
          }
        set(list);
        scroll();
      }
      scan();
      // The target may contain this outline. Ignore mutations from our own links.
      const observer = new MutationObserver((records) => {
        if (records.some((record) => !navigation.contains(record.target))) scan();
      });
      observer.observe(parent, { childList: true, subtree: true, characterData: true });
      window.addEventListener('scroll', scroll, true);
      window.addEventListener('resize', scroll);
      return () => {
        observer.disconnect();
        window.removeEventListener('scroll', scroll, true);
        window.removeEventListener('resize', scroll);
        assigned.forEach((value, node) => {
          if (node.id === value) node.removeAttribute('id');
        });
      };
    },
  );
  return (
    <nav
      ref={(el) => {
        navigation = el;
      }}
      class={n.toc}
      data-density={p.density}
      aria-label={p.label ?? 'On this page'}
    >
      {headings().map((h) => (
        <Link
          href={'#' + encodeURIComponent(h.id)}
          aria-current={active() === h.id ? 'location' : undefined}
          style={{
            'padding-inline-start': 0.75 + Math.max(0, (Number(h.tagName[1]) || 2) - 2) * 1.125 + 'em',
          }}
          onClick={(e) => {
            e.preventDefault();
            const delta = h.getBoundingClientRect().top - top();
            const behavior = matchMedia(motion.allowed).matches ? 'smooth' : 'instant';
            (scroller ?? window).scrollBy({ top: delta, behavior });
            select(h.id);
            if (!h.hasAttribute('tabindex')) {
              h.tabIndex = -1;
              h.addEventListener('blur', () => h.removeAttribute('tabindex'), { once: true });
            }
            h.focus({ preventScroll: true });
          }}
        >
          {h.textContent}
        </Link>
      ))}
    </nav>
  );
}
