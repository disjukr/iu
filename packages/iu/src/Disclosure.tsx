import { For, createUniqueId } from 'solid-js';
import type { JSX } from '@solidjs/web';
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
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { choiceMotion } from './choiceMotion.js';
export type Section = Option & { content: JSX.Element };
export type CollapsibleProps = OpenProps & Box & { label: JSX.Element };
export function Collapsible(p: CollapsibleProps) {
  const [open, set] = disclosure(p),
    id = 'iu-section-' + createUniqueId();
  return (
    <div id={p.id} dir={p.dir} class={p.class}>
      <button
        type="button"
        class={s.disclosure}
        aria-expanded={aria(open())}
        aria-controls={id}
        disabled={p.disabled}
        onClick={() => set(!open())}
      >
        {p.label}
        <Icon icon={expandMore} />
      </button>
      <div class={motion.fold} hidden={!open()} inert={!open()} id={id}>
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
};
export function Accordion(p: AccordionProps) {
  const [v, set] = state(p, []);
  return (
    <div
      class={s.stack}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).hasAttribute('data-accordion'))
          move(e, e.currentTarget, ':scope > div > h3 > button', 'y');
      }}
    >
      <For each={p.items}>
        {(o) => {
          const id = 'iu-accordion-' + createUniqueId(),
            open = () => v().includes(o.value);
          return (
            <div>
              <h3 style={{ font: 'inherit' }}>
                <button
                  type="button"
                  data-accordion=""
                  class={s.disclosure}
                  id={id}
                  aria-controls={id + '-panel'}
                  disabled={p.disabled || o.disabled}
                  aria-expanded={aria(open())}
                  onClick={() => set(p.multiple ? toggle(v(), o.value) : open() ? [] : [o.value])}
                >
                  {o.icon}
                  {o.label}
                  <Icon icon={expandMore} />
                </button>
              </h3>
              <div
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
  const id = 'iu-tabs-' + createUniqueId(),
    [v, set] = state(p, p.items.find((o) => !o.disabled)?.value ?? '');
  const selected = () =>
    p.items.find((o) => !o.disabled && o.value === v()) ?? p.items.find((o) => !o.disabled);
  return (
    <div class={p.orientation === 'vertical' ? s.row : s.stack}>
      <div
        ref={choiceMotion(selected)}
        role="tablist"
        aria-label={p.label}
        aria-orientation={p.orientation ?? 'horizontal'}
        class={[p.orientation === 'vertical' ? s.stack : s.row, s.choices]}
        onKeyDown={(e) =>
          move(e, e.currentTarget, 'button', p.orientation === 'vertical' ? 'y' : 'x', !p.manual)
        }
      >
        <For each={p.items}>
          {(o, i) => (
            <button
              type="button"
              class={s.item}
              id={id + '-' + i()}
              role="tab"
              disabled={p.disabled || o.disabled}
              tabindex={selected() === o ? 0 : -1}
              aria-controls={id + '-panel-' + i()}
              aria-selected={aria(selected() === o)}
              onClick={() => set(o.value)}
            >
              {o.icon}
              {o.label}
            </button>
          )}
        </For>
      </div>
      <For each={p.items}>
        {(o, i) => (
          <div
            role="tabpanel"
            class={motion.enter}
            tabindex={0}
            hidden={selected() !== o}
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
