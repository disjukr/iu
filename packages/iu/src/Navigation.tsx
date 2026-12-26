import { For, createSignal, createEffect, createUniqueId, createMemo } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Link } from './Content.js';
import { Button } from './Button.js';
import { Collapsible } from './Disclosure.js';
import { state, aria, clamp, disclosure, type Box, type OpenProps, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { choiceMotion } from './choiceMotion.js';
export type Destination = {
  label: string;
  href: string;
  icon?: JSX.Element;
  current?: boolean;
  disabled?: boolean;
};
export type BreadcrumbsProps = { label?: string; items: readonly Destination[] };
export function Breadcrumbs(p: BreadcrumbsProps) {
  return (
    <nav aria-label={p.label ?? 'Breadcrumbs'}>
      <ol class={s.row} style={{ 'list-style': 'none' }}>
        <For each={p.items}>
          {(d, i) => (
            <li class={s.row}>
              {i() > 0 && <span aria-hidden="true">/</span>}
              <Link
                href={d.href}
                disabled={d.disabled}
                aria-current={i() === p.items.length - 1 ? 'page' : undefined}
              >
                {d.label}
              </Link>
            </li>
          )}
        </For>
      </ol>
    </nav>
  );
}
export type BottomNavigationProps = BreadcrumbsProps;
export function BottomNavigation(p: BottomNavigationProps) {
  return (
    <nav
      aria-label={p.label ?? 'Primary'}
      class={[s.row, s.panel]}
      style={{
        position: 'sticky',
        bottom: 0,
        'justify-content': 'space-around',
        'padding-block-end': 'max(.5em,env(safe-area-inset-bottom))',
      }}
    >
      <For each={p.items}>
        {(d) => (
          <Link
            class={s.item}
            href={d.href}
            disabled={d.disabled}
            aria-current={d.current ? 'page' : undefined}
            style={{ 'flex-direction': 'column' }}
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
  items: readonly (Destination | { label: string; links: readonly Destination[]; content?: JSX.Element })[];
};
export function NavigationMenu(p: NavigationMenuProps) {
  return (
    <nav aria-label={p.label} class={s.row}>
      <For each={p.items}>
        {(item) =>
          'links' in item ? (
            <Collapsible label={item.label}>
              <div class={[s.panel, s.stack]}>
                {item.content}
                <For each={item.links}>
                  {(d) => (
                    <Link href={d.href} disabled={d.disabled} aria-current={d.current ? 'page' : undefined}>
                      {d.icon}
                      {d.label}
                    </Link>
                  )}
                </For>
              </div>
            </Collapsible>
          ) : (
            <Link href={item.href} disabled={item.disabled} aria-current={item.current ? 'page' : undefined}>
              {item.icon}
              {item.label}
            </Link>
          )
        }
      </For>
    </nav>
  );
}
export type SidebarProps = Box & OpenProps & { label: string };
export function Sidebar(p: SidebarProps) {
  const [open, set] = disclosure({
    get open() {
      return p.open;
    },
    defaultOpen: p.defaultOpen ?? true,
    onOpenChange: (v) => p.onOpenChange?.(v),
  });
  const id = 'iu-sidebar-' + createUniqueId();
  return (
    <aside class={[s.stack, p.class]} id={p.id} dir={p.dir} style={{ gap: 0 }}>
      <Button
        disabled={p.disabled}
        aria-expanded={aria(open())}
        aria-controls={id}
        onClick={() => set(!open())}
      >
        {p.label}
      </Button>
      <nav id={id} aria-label={p.label} class={motion.fold} hidden={!open()} inert={!open()}>
        <div class={motion.foldBody}>
          <div class={s.stack} style={{ 'padding-block-start': '.625em' }}>
            {p.children}
          </div>
        </div>
      </nav>
    </aside>
  );
}
export type PaginationProps = ValueProps<number> & { pages: number; label?: string };
export function Pagination(p: PaginationProps) {
  const [v, set] = state(p, 1),
    total = () => Math.max(1, Math.floor(p.pages)),
    page = () => clamp(v(), 1, total());
  const visible = () =>
    Array.from(new Set([1, page() - 1, page(), page() + 1, total()])).filter((x) => x >= 1 && x <= total());
  return (
    <nav ref={choiceMotion(page)} class={[s.row, s.choices]} aria-label={p.label ?? 'Pagination'}>
      <Button disabled={p.disabled || page() === 1} onClick={() => set(page() - 1)}>
        Previous
      </Button>
      <For each={visible()}>
        {(n, i) => (
          <>
            {n - visible()[i() - 1] > 1 && <span aria-hidden="true">…</span>}
            <button
              type="button"
              class={s.item}
              disabled={p.disabled}
              aria-label={'Page ' + n}
              aria-current={page() === n ? 'page' : undefined}
              onClick={() => set(n)}
            >
              {n}
            </button>
          </>
        )}
      </For>
      <Button disabled={p.disabled || page() === total()} onClick={() => set(page() + 1)}>
        Next
      </Button>
    </nav>
  );
}
export type StepperProps = ValueProps<number> & {
  steps: readonly string[];
  label?: string;
  linear?: boolean;
};
export function Stepper(p: StepperProps) {
  const [v, set] = state(p, 0);
  return (
    <ol
      ref={choiceMotion(v)}
      class={[s.row, s.choices]}
      aria-label={p.label ?? 'Steps'}
      style={{ 'list-style': 'none' }}
    >
      <For each={p.steps}>
        {(label, i) => (
          <li>
            <button
              type="button"
              class={s.item}
              aria-current={i() === v() ? 'step' : undefined}
              disabled={p.disabled || (p.linear && i() > v() + 1)}
              onClick={() => set(i())}
            >
              {i() + 1}. {label}
            </button>
          </li>
        )}
      </For>
    </ol>
  );
}
export type CarouselProps = ValueProps<number> & {
  label: string;
  slides: readonly JSX.Element[];
  loop?: boolean;
};
export function Carousel(p: CarouselProps) {
  const [v, set] = state(p, 0),
    last = () => p.slides.length - 1;
  const position = createMemo<{ active: number; previous?: number }>((previous) => {
    const active = clamp(v(), 0, last());
    return previous?.active === active ? previous : { active, previous: previous?.active };
  });
  const index = () => position().active;
  const [backward, setBackward] = createSignal(false);
  function go(step: number) {
    setBackward(step < 0);
    set(p.loop ? (index() + step + p.slides.length) % p.slides.length : clamp(index() + step, 0, last()));
  }
  return (
    <section class={s.stack} aria-label={p.label} aria-roledescription="carousel">
      <div
        class={motion.deck}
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
      <div class={s.row}>
        <Button disabled={p.disabled || last() < 1 || (!p.loop && !index())} onClick={() => go(-1)}>
          Previous
        </Button>
        <span role="status" dir="ltr">
          {last() < 0 ? 0 : index() + 1} / {p.slides.length}
        </span>
        <Button disabled={p.disabled || last() < 1 || (!p.loop && index() === last())} onClick={() => go(1)}>
          Next
        </Button>
      </div>
    </section>
  );
}
export type OverflowListProps = { items: readonly JSX.Element[]; max?: number; label?: string };
export function OverflowList(p: OverflowListProps) {
  const n = () => Math.max(0, p.max ?? 3),
    [open, set] = createSignal(false);
  return (
    <div class={s.row}>
      <For each={p.items}>
        {(item, i) => (
          <span class={i() >= n() && motion.fade} hidden={i() >= n() && !open()}>
            {item}
          </span>
        )}
      </For>
      {n() < p.items.length && (
        <Button aria-expanded={aria(open())} onClick={() => set(!open())}>
          {open() ? 'Show less' : (p.label ?? `${p.items.length - n()} more`)}
        </Button>
      )}
    </div>
  );
}
export type TableOfContentsProps = { target: string; label?: string; selector?: string };
export function TableOfContents(p: TableOfContentsProps) {
  const [headings, set] = createSignal<HTMLElement[]>([]),
    [active, select] = createSignal('');
  let navigation: HTMLElement;
  const id = 'iu-heading-' + createUniqueId();
  createEffect(
    () => [p.target, p.selector],
    ([target, selector]) => {
      const parent = document.querySelector(target!);
      if (!parent) return;
      const assigned = new Map<HTMLElement, string>();
      let list: HTMLElement[] = [],
        count = 0;
      function scroll() {
        select((list.filter((el) => el.getBoundingClientRect().top <= 80).at(-1) ?? list[0])?.id ?? '');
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
      return () => {
        observer.disconnect();
        window.removeEventListener('scroll', scroll, true);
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
      class={s.stack}
      aria-label={p.label ?? 'On this page'}
    >
      {headings().map((h) => (
        <Link
          href={'#' + encodeURIComponent(h.id)}
          aria-current={active() === h.id ? 'location' : undefined}
          style={{ 'padding-inline-start': Math.max(0, Number(h.tagName[1]) - 2) + 'em' }}
          onClick={(e) => {
            e.preventDefault();
            h.scrollIntoView();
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
