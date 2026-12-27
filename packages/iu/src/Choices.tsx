import { For, createSignal, createUniqueId, omit, onSettled, untrack } from 'solid-js';
import star from '@iconify-icons/material-symbols/star';
import starOutline from '@iconify-icons/material-symbols/star-outline';
import { Icon } from './Icon.js';
import { Button, type NativeButtonProps } from './Button.js';
import close from '@iconify-icons/material-symbols/close';
import check from '@iconify-icons/material-symbols/check';
import addIcon from '@iconify-icons/material-symbols/add';
import * as field from './input.css.js';
import {
  aria,
  clamp,
  reconcileInput,
  rtl,
  state,
  move,
  toggle,
  type Density,
  type ValueProps,
  type Option,
  type Box,
} from './state.js';
import * as range from './slider.css.js';
import * as c from './choice.css.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
import { choiceMotion } from './choiceMotion.js';

export type ToggleButtonProps = Omit<NativeButtonProps, 'onClick' | 'aria-pressed'> & {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
};
export function ToggleButton(p: ToggleButtonProps) {
  const [v, set] = state(
    {
      get value() {
        return p.pressed;
      },
      defaultValue: p.defaultPressed,
      get disabled() {
        return !!p.disabled;
      },
      onValueChange: (v) => p.onPressedChange?.(v),
    },
    false,
  );
  return (
    <Button
      {...omit(p, 'pressed', 'defaultPressed', 'onPressedChange', 'variant', 'class')}
      variant={v() ? (p.variant === 'primary' ? 'secondary' : 'primary') : p.variant}
      class={[v() && motion.confirmedIcon, p.class]}
      aria-pressed={aria(v())}
      onClick={() => set(!v())}
    />
  );
}
export type ToggleGroupProps = ValueProps<readonly string[]> & {
  label: string;
  options: readonly Option[];
  multiple?: boolean;
};
export function ToggleGroup(p: ToggleGroupProps) {
  const [v, set] = state(p, []);
  const [cursor, point] = createSignal<string>();
  const reachable = () =>
    p.options.find((o) => !o.disabled && o.value === cursor()) ??
    p.options.find((o) => !o.disabled && v().includes(o.value)) ??
    p.options.find((o) => !o.disabled);
  return (
    <div
      role="group"
      aria-label={p.label}
      ref={choiceMotion(v)}
      class={[!p.multiple && s.choices, c.toggles]}
      onKeyDown={(e) => move(e, e.currentTarget, 'button')}
    >
      <For each={p.options}>
        {(o) => (
          <button
            class={c.toggle}
            tabindex={reachable()?.value === o.value ? 0 : -1}
            onFocus={() => point(o.value)}
            type="button"
            disabled={p.disabled || o.disabled}
            aria-pressed={aria(v().includes(o.value))}
            onClick={() => set(p.multiple ? toggle(v(), o.value) : v().includes(o.value) ? [] : [o.value])}
          >
            {o.icon}
            {o.label}
          </button>
        )}
      </For>
    </div>
  );
}
export type SegmentedControlProps = ValueProps<string> & {
  label: string;
  name?: string;
  options: readonly Option[];
};
export function SegmentedControl(p: SegmentedControlProps) {
  const [v, set] = state(p, untrack(() => p.options.find((o) => !o.disabled)?.value ?? ''));
  return (
    <div
      ref={choiceMotion(v)}
      class={[s.choices, c.segments]}
      role="radiogroup"
      aria-label={p.label}
      onKeyDown={(e) => move(e, e.currentTarget, 'button', 'both', true)}
    >
      <For each={p.options}>
        {(o) => (
          <button
            class={c.segment}
            type="button"
            role="radio"
            aria-checked={aria(v() === o.value)}
            tabindex={
              (p.options.find((item) => item.value === v() && !item.disabled) ??
                p.options.find((item) => !item.disabled))?.value === o.value
                ? 0
                : -1
            }
            disabled={p.disabled || o.disabled}
            onClick={() => set(o.value)}
          >
            {o.icon}
            {o.label}
          </button>
        )}
      </For>
      {p.name && <input type="hidden" name={p.name} value={v()} disabled={p.disabled} />}
    </div>
  );
}
export type ToolbarProps = Box & {
  label: string;
  orientation?: 'horizontal' | 'vertical';
  density?: Density;
};
export function Toolbar(p: ToolbarProps) {
  return (
    <div
      id={p.id}
      dir={p.dir}
      class={[c.toolbar, p.class]}
      data-density={p.density}
      role="toolbar"
      aria-label={p.label}
      aria-orientation={p.orientation ?? 'horizontal'}
      onKeyDown={(e) =>
        !e.defaultPrevented &&
        move(e, e.currentTarget, 'button,a[href],[role=button]', p.orientation === 'vertical' ? 'y' : 'x')
      }
    >
      {p.children}
    </div>
  );
}
export type RatingProps = ValueProps<number> & {
  label: string;
  max?: number;
  readOnly?: boolean;
  name?: string;
};
export function Rating(p: RatingProps) {
  const [v, set] = state(p, 0),
    max = () => Math.max(1, Math.trunc(p.max ?? 5));
  const [preview, point] = createSignal<number>();
  const score = () => clamp(v(), 0, max());
  const filled = (n: number) => n <= (preview() ?? score());
  return (
    <div
      role={p.readOnly ? 'img' : 'radiogroup'}
      aria-label={p.readOnly ? `${p.label} ${score()} of ${max()}` : p.label}
      class={c.rating}
      onPointerLeave={() => point(undefined)}
      onPointerCancel={() => point(undefined)}
      onKeyDown={(e) => {
        point(undefined);
        move(e, e.currentTarget, 'button', 'both', true);
      }}
    >
      <For each={Array.from({ length: max() }, (_, i) => i + 1)}>
        {(n) =>
          p.readOnly ? (
            <Icon icon={n <= score() ? star : starOutline} size="1.125em" />
          ) : (
            <button
              type="button"
              class={[c.score, score() === n && motion.confirmedIcon]}
              data-filled={aria(filled(n))}
              data-preview={aria(filled(n) && preview() !== undefined && preview() !== score())}
              onPointerEnter={(e) => {
                if (!p.disabled && e.pointerType !== 'touch') point(n);
              }}
              role="radio"
              aria-label={`${n} of ${max()}`}
              aria-checked={aria(score() === n)}
              tabindex={n === (Math.round(score()) || 1) ? 0 : -1}
              disabled={p.disabled}
              onClick={() => {
                point(undefined);
                set(n);
              }}
            >
              <Icon icon={filled(n) ? star : starOutline} size="1.75em" />
            </button>
          )
        }
      </For>
      {p.name && <input type="hidden" name={p.name} value={v()} disabled={p.disabled} />}
    </div>
  );
}
export type SliderProps = ValueProps<number | readonly [number, number]> & {
  label: string;
  min?: number;
  max?: number;
  step?: number;
  name?: string;
  formatValue?: (value: number) => string;
};
export function Slider(p: SliderProps) {
  const min = () => p.min ?? 0;
  const max = () => Math.max(p.max ?? 100, min());
  const [v, set] = state(p, min());
  const pair = () => typeof v() !== 'number';
  const value = (i: 0 | 1) => {
    const n = v();
    return clamp(typeof n === 'number' ? n : n[i], min(), max());
  };
  const position = (i: 0 | 1) => (value(i) - min()) / (max() - min() || 1);
  const start = () => position(0) * 100 + '%';
  const end = () => 100 - position(1) * 100 + '%';
  const split = () => {
    const middle = (position(0) + position(1)) / 2;
    return `calc(${middle * 100}% + ${(0.5 - middle) * 1.375}em)`;
  };
  const format = (i: 0 | 1) => p.formatValue?.(value(i)) ?? String(value(i));
  function thumb(index: 0 | 1) {
    const low = () => (index ? value(0) : min());
    const high = () => (pair() && !index ? value(1) : max());
    return (
      <>
        <input
          class={[range.input, pair() && (index ? range.upper : range.lower)]}
          type="range"
          name={p.name}
          disabled={p.disabled}
          aria-label={p.label + (!pair() ? '' : index ? ' maximum' : ' minimum')}
          aria-valuetext={p.formatValue?.(value(index))}
          aria-valuemin={low()}
          aria-valuemax={high()}
          min={min()}
          max={max()}
          step={p.step ?? 1}
          value={value(index)}
          onInput={(e) => {
            const next = clamp(e.currentTarget.valueAsNumber, low(), high());
            if (p.value !== undefined) reconcileInput(e.currentTarget, () => value(index));
            if (next !== e.currentTarget.valueAsNumber) e.currentTarget.value = String(next);
            if (next === value(index)) return;
            set(!pair() ? next : index ? [value(0), next] : [next, value(1)]);
          }}
        />
        <span class={range.thumb} style={{ 'inset-inline-start': position(index) * 100 + '%' }} />
      </>
    );
  }
  return (
    <div>
      <div class={range.label}>
        {p.label}
        <output class={range.value} dir="auto">
          {format(0)}
          {pair() && ' – ' + format(1)}
        </output>
      </div>
      <div class={range.rail} style={{ '--iu-split': split() }}>
        <div class={range.track}>
          <span
            class={range.fill}
            style={{ 'inset-inline-start': pair() ? start() : 0, 'inset-inline-end': end() }}
          />
        </div>
        {thumb(0)}
        {pair() && thumb(1)}
      </div>
    </div>
  );
}
export type TagProps = Box & {
  label: string;
  disabled?: boolean;
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onRemove?: () => void;
};
export function Tag(p: TagProps) {
  function remove(node: HTMLButtonElement) {
    const parent = node.parentElement!.parentElement;
    const buttons = Array.from(
      parent?.querySelectorAll<HTMLButtonElement>(':scope > [data-iu-tag] > [data-remove]:enabled') ?? [],
    );
    const index = buttons.indexOf(node);
    const neighbor = buttons[index + 1] ?? buttons[index - 1];
    p.onRemove?.();
    onSettled(() => {
      if (!node.isConnected && node.ownerDocument.activeElement === node.ownerDocument.body)
        neighbor?.focus();
    });
  }
  return (
    <span id={p.id} dir={p.dir} class={[c.tag, motion.enter, p.class]} data-iu-tag="">
      {p.onSelectedChange ? (
        <button
          class={[c.tagAction, p.selected && motion.confirmedIcon]}
          type="button"
          disabled={p.disabled}
          aria-pressed={aria(p.selected)}
          onClick={() => p.onSelectedChange?.(!p.selected)}
        >
          <Icon icon={p.selected ? check : addIcon} size="1.125em" />
          {p.label}
        </button>
      ) : (
        <span class={c.tagText}>{p.label}</span>
      )}
      {p.onRemove && (
        <button
          class={c.tagAction}
          type="button"
          data-remove=""
          aria-label={'Remove ' + p.label}
          disabled={p.disabled}
          onClick={(e) => remove(e.currentTarget)}
        >
          <Icon icon={close} size="1.125em" />
        </button>
      )}
    </span>
  );
}
export type TagsInputProps = ValueProps<readonly string[]> & {
  label: string;
  name?: string;
  placeholder?: string;
};
export function TagsInput(p: TagsInputProps) {
  const [v, set] = state(p, []),
    [draft, write] = createSignal('');
  const id = 'iu-tags-' + createUniqueId();
  let el: HTMLInputElement;
  function add(text: string) {
    const next = [
      ...new Set([
        ...v(),
        ...text
          .split(/[,\n]/)
          .map((x) => x.trim())
          .filter(Boolean),
      ]),
    ];
    if (next.length !== v().length) set(next);
    write('');
  }
  return (
    <div class={s.stack} style={{ gap: '.375em' }}>
      <label class={field.label} for={id}>
        {p.label}
      </label>
      <div
        class={[field.compound, c.tags]}
        onClick={(e) => {
          if (e.target === e.currentTarget) el.focus();
        }}
        onKeyDown={(e) => {
          const previous = rtl(el) ? 'ArrowRight' : 'ArrowLeft';
          if (e.isComposing || e.shiftKey || e.metaKey || e.ctrlKey) return;
          if (e.target === el && (e.key !== previous || el.selectionStart !== 0 || el.selectionEnd !== 0))
            return;
          move(e, e.currentTarget, 'button,input[type=text]', 'x');
        }}
      >
        <For each={v()}>
          {(tag) => (
            <>
              <Tag
                label={tag}
                disabled={p.disabled}
                onRemove={() => {
                  set(v().filter((x) => x !== tag));
                  el.focus();
                }}
              />
              {p.name && <input disabled={p.disabled} type="hidden" name={p.name} value={tag} />}
            </>
          )}
        </For>
        <input
          id={id}
          type="text"
          class={field.inner}
          ref={(node) => {
            el = node;
          }}
          placeholder={p.placeholder}
          value={draft()}
          disabled={p.disabled}
          onInput={(e) => write(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.isComposing) return;
            if (['Enter', ','].includes(e.key)) {
              e.preventDefault();
              if (draft().trim()) add(draft());
            }
            if (e.key === 'Backspace' && !draft() && v().length) set(v().slice(0, -1));
          }}
          onPaste={(e) => {
            const text = e.clipboardData?.getData('text');
            if (text && /[,\n]/.test(text)) {
              e.preventDefault();
              add(draft() + text);
            }
          }}
        />
      </div>
    </div>
  );
}
