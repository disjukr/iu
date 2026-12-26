import { For, createEffect, createMemo, createUniqueId, untrack } from 'solid-js';
import { dynamic, type JSX } from '@solidjs/web';
import type { HeadingProps } from './Heading.js';
import expandMore from '@iconify-icons/material-symbols/expand-more';
import { Icon } from './Icon.js';
import {
  aria,
  disclosure,
  state,
  toggle,
  move,
  type ValueProps,
  type OpenProps,
  type Box,
  type Option,
} from './state.js';
import * as c from './choice.css.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { choiceMotion } from './choiceMotion.js';
function foldFocus(open: () => boolean) {
  let panel: HTMLDivElement;
  createEffect(open, (visible) => {
    if (!visible && panel.contains(panel.ownerDocument.activeElement)) {
      const trigger = panel.previousElementSibling;
      (trigger instanceof HTMLButtonElement ? trigger : trigger?.querySelector('button'))?.focus();
    }
  });
  return (node: HTMLDivElement) => {
    panel = node;
  };
}

export type Section = Option & { content: JSX.Element };
export type CollapsibleProps = OpenProps & Box & { label: JSX.Element };
export function Collapsible(p: CollapsibleProps) {
  const [open, set] = disclosure(p),
    id = 'iu-section-' + createUniqueId();
  return (
    <div id={p.id} dir={p.dir} class={p.class}>
      <button
        type="button"
        class={c.details}
        aria-expanded={aria(open())}
        aria-controls={id}
        disabled={p.disabled}
        onClick={() => set(!open())}
      >
        {p.label}
        <Icon icon={expandMore} size="1.25em" />
      </button>
      <div ref={foldFocus(open)} class={motion.fold} hidden={!open()} inert={!open()} id={id}>
        <div class={motion.foldBody}>
          <div class={s.disclosurePanel}>{p.children}</div>
        </div>
      </div>
    </div>
  );
}
export type AccordionProps = ValueProps<readonly string[]> & {
  items: readonly Section[];
  multiple?: boolean;
  /** Match the surrounding document outline. Defaults to h3. */
  heading?: HeadingProps['as'];
};
export function Accordion(p: AccordionProps) {
  const Title = dynamic(() => p.heading ?? 'h3');
  const [v, set] = state(p, []);
  return (
    <div
      class={c.accordion}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).hasAttribute('data-accordion'))
          move(e, e.currentTarget, ':scope > div > * > button[data-accordion]', 'y');
      }}
    >
      <For each={p.items}>
        {(o) => {
          const id = 'iu-accordion-' + createUniqueId(),
            open = () => v().includes(o.value);
          return (
            <div>
              <Title style={{ font: 'inherit' }}>
                <button
                  type="button"
                  data-accordion=""
                  class={c.accordionTrigger}
                  id={id}
                  aria-controls={id + '-panel'}
                  disabled={p.disabled || o.disabled}
                  aria-expanded={aria(open())}
                  onClick={() => set(p.multiple ? toggle(v(), o.value) : open() ? [] : [o.value])}
                >
                  {o.icon}
                  {o.label}
                  <Icon icon={expandMore} size="1.25em" />
                </button>
              </Title>
              <div
                ref={foldFocus(open)}
                class={motion.fold}
                role="region"
                aria-labelledby={id}
                id={id + '-panel'}
                hidden={!open()}
                inert={!open()}
              >
                <div class={motion.foldBody}>
                  <div class={s.disclosurePanel}>{o.content}</div>
                </div>
              </div>
            </div>
          );
        }}
      </For>
    </div>
  );
}
export type TabsProps = ValueProps<string> & {
  label: string;
  items: readonly Section[];
  orientation?: 'horizontal' | 'vertical';
  manual?: boolean;
};
export function Tabs(p: TabsProps) {
  // Inline data can be rebuilt by a props getter. Both loops must see
  // the same snapshot and exactly one reachable tab for each selection.
  const items = createMemo(() => p.items);
  const id = 'iu-tabs-' + createUniqueId(),
    [v, set] = state(p, untrack(() => items().find((o) => !o.disabled)?.value ?? ''));
  const selected = createMemo(() =>
    (items().find((o) => !o.disabled && o.value === v()) ?? items().find((o) => !o.disabled))?.value,
  );
  return (
    <div class={p.orientation === 'vertical' ? c.vertical : s.stack}>
      <div
        ref={choiceMotion(selected)}
        role="tablist"
        aria-label={p.label}
        aria-orientation={p.orientation ?? 'horizontal'}
        class={[s.choices, c.tabs]}
        onKeyDown={(e) =>
          move(e, e.currentTarget, 'button', p.orientation === 'vertical' ? 'y' : 'x', !p.manual)
        }
      >
        <For each={items()}>
          {(o, i) => (
            <button
              type="button"
              class={c.tab}
              id={id + '-' + i()}
              role="tab"
              disabled={p.disabled || o.disabled}
              tabindex={selected() === o.value ? 0 : -1}
              aria-controls={id + '-panel-' + i()}
              aria-selected={aria(selected() === o.value)}
              onClick={() => set(o.value)}
            >
              {o.icon}
              {o.label}
            </button>
          )}
        </For>
      </div>
      <For each={items()}>
        {(o, i) => (
          <div
            role="tabpanel"
            class={[motion.enter, c.tabPanel]}
            tabindex={0}
            hidden={selected() !== o.value}
            id={id + '-panel-' + i()}
            aria-labelledby={id + '-' + i()}
          >
            {o.content}
          </div>
        )}
      </For>
    </div>
  );
}
