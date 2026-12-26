import { For, createSignal, omit } from 'solid-js';
import star from '@iconify-icons/material-symbols/star';
import starOutline from '@iconify-icons/material-symbols/star-outline';
import { Icon } from './Icon.js';
import { Button, type NativeButtonProps } from './Button.js';
import { TextField } from './Fields.js';
import {
  aria,
  clamp,
  reconcileInput,
  state,
  move,
  toggle,
  type ValueProps,
  type Option,
  type Box,
} from './state.js';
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
      {...omit(p, 'pressed', 'defaultPressed', 'onPressedChange', 'variant')}
      variant={v() ? 'primary' : p.variant}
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
  return (
    <div
      role="group"
      aria-label={p.label}
      ref={choiceMotion(v)}
      class={[s.row, !p.multiple && s.choices]}
      onKeyDown={(e) => move(e, e.currentTarget, 'button')}
    >
      <For each={p.options}>
        {(o) => (
          <button
            class={s.item}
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
  const [v, set] = state(p, p.options.find((o) => !o.disabled)?.value ?? '');
  return (
    <div
      ref={choiceMotion(v)}
      class={[s.row, s.choices]}
      role="radiogroup"
      aria-label={p.label}
      onKeyDown={(e) => move(e, e.currentTarget, 'button', 'both', true)}
    >
      <For each={p.options}>
        {(o) => (
          <button
            class={s.item}
            type="button"
            role="radio"
            aria-checked={aria(v() === o.value)}
            tabindex={
              (p.options.find((item) => item.value === v() && !item.disabled) ??
                p.options.find((item) => !item.disabled)) === o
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
export type ToolbarProps = Box & { label: string; orientation?: 'horizontal' | 'vertical' };
export function Toolbar(p: ToolbarProps) {
  return (
    <div
      id={p.id}
      dir={p.dir}
      class={[p.orientation === 'vertical' ? s.stack : s.row, p.class]}
      role="toolbar"
      aria-label={p.label}
      aria-orientation={p.orientation ?? 'horizontal'}
      onKeyDown={(e) =>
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
    max = () => Math.max(1, p.max ?? 5);
  return (
    <div
      role={p.readOnly ? 'img' : 'radiogroup'}
      aria-label={p.readOnly ? `${p.label} ${v()} of ${max()}` : p.label}
      class={s.row}
      style={{ gap: 0 }}
      onKeyDown={(e) => move(e, e.currentTarget, 'button', 'both', true)}
    >
      <For each={Array.from({ length: max() }, (_, i) => i + 1)}>
        {(n) =>
          p.readOnly ? (
            <Icon icon={n <= v() ? star : starOutline} />
          ) : (
            <button
              type="button"
              class={[s.item, v() === n && motion.confirmedIcon]}
              style={{ padding: '.25em' }}
              role="radio"
              aria-label={`${n} of ${max()}`}
              aria-checked={aria(v() === n)}
              tabindex={n === (v() || 1) ? 0 : -1}
              disabled={p.disabled}
              onClick={() => set(n)}
            >
              <Icon icon={n <= v() ? star : starOutline} />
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
};
export function Slider(p: SliderProps) {
  const min = () => p.min ?? 0,
    max = () => p.max ?? 100;
  const [v, set] = state(p, min());
  function thumb(index: 0 | 1) {
    const lower = () => {
        const a = v();
        return typeof a === 'number' ? a : a[0];
      },
      upper = () => {
        const a = v();
        return typeof a === 'number' ? a : a[1];
      };
    return (
      <input
        class={s.range}
        type="range"
        name={p.name}
        disabled={p.disabled}
        aria-label={p.label + (typeof v() === 'number' ? '' : index ? ' maximum' : ' minimum')}
        min={min()}
        max={max()}
        step={p.step ?? 1}
        value={index ? upper() : lower()}
        onInput={(e) => {
          const n = e.currentTarget.valueAsNumber;
          if (p.value !== undefined) reconcileInput(e.currentTarget, index ? upper : lower);
          if (typeof v() === 'number') set(n);
          else {
            const next = clamp(n, index ? lower() : min(), index ? max() : upper());
            e.currentTarget.value = String(next);
            set(index ? [lower(), next] : [next, upper()]);
          }
        }}
      />
    );
  }
  return (
    <div class={s.stack}>
      <span>
        {p.label}{' '}
        <output>{typeof v() === 'number' ? String(v()) : (v() as readonly number[]).join(' – ')}</output>
      </span>
      {thumb(0)}
      {typeof v() !== 'number' && thumb(1)}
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
  return (
    <span id={p.id} dir={p.dir} class={[s.chip, motion.enter, p.class]}>
      {p.onSelectedChange ? (
        <button
          class={s.item}
          type="button"
          disabled={p.disabled}
          aria-pressed={aria(p.selected)}
          onClick={() => p.onSelectedChange?.(!p.selected)}
        >
          {p.label}
        </button>
      ) : (
        p.label
      )}
      {p.onRemove && (
        <Button
          padding="fit"
          variant="ghost"
          aria-label={'Remove ' + p.label}
          disabled={p.disabled}
          onClick={() => p.onRemove?.()}
        >
          Remove
        </Button>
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
  let el: HTMLInputElement;
  function add(text: string) {
    set([
      ...new Set([
        ...v(),
        ...text
          .split(/[,\n]/)
          .map((x) => x.trim())
          .filter(Boolean),
      ]),
    ]);
    write('');
  }
  return (
    <div class={s.row}>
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
      <TextField
        label={p.label}
        ref={(node) => {
          el = node;
        }}
        placeholder={p.placeholder}
        value={draft()}
        disabled={p.disabled}
        onValueChange={write}
        onKeyDown={(e) => {
          if (e.isComposing) return;
          if (['Enter', ','].includes(e.key)) {
            e.preventDefault();
            if (draft().trim()) add(draft());
          }
          if (e.key === 'Backspace' && !draft()) set(v().slice(0, -1));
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
  );
}
