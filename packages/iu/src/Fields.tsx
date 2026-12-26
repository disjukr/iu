import { omit, createSignal, createUniqueId, createEffect, For } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Button } from './Button.js';
import { Input, type InputProps } from './Input.js';
import { rtl, focusAfter, reconcileInput, state, type ValueProps, type Box } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type FieldProps = Omit<Box, 'children'> & {
  label: JSX.Element;
  description?: JSX.Element;
  error?: JSX.Element;
  children: (attrs: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: 'true' }) => JSX.Element;
};
export function Field(p: FieldProps) {
  const uid = 'iu-field-' + createUniqueId(),
    id = () => p.id ?? uid;
  const attrs = {
    get id() {
      return id();
    },
    get 'aria-describedby'() {
      return (
        [p.description && id() + '-hint', p.error && id() + '-error'].filter(Boolean).join(' ') || undefined
      );
    },
    get 'aria-invalid'() {
      return p.error ? ('true' as const) : undefined;
    },
  };
  return (
    <div dir={p.dir} class={[s.stack, p.class]}>
      <label for={id()}>{p.label}</label>
      {p.children(attrs)}
      {p.description && (
        <span id={id() + '-hint'} class={s.muted}>
          {p.description}
        </span>
      )}
      {p.error && (
        <span role="alert" class={s.error} id={id() + '-error'}>
          {p.error}
        </span>
      )}
    </div>
  );
}
export type FieldsetProps = JSX.IntrinsicElements['fieldset'] & { legend: JSX.Element };
export function Fieldset(p: FieldsetProps) {
  return (
    <fieldset {...omit(p, 'legend', 'children', 'class')} class={[s.panel, s.stack, p.class]}>
      <legend>{p.legend}</legend>
      {p.children}
    </fieldset>
  );
}
export type FormProps = Omit<JSX.IntrinsicElements['form'], 'onSubmit'> & {
  onSubmit?: (e: SubmitEvent & { currentTarget: HTMLFormElement }) => void;
  onValidSubmit?: (data: FormData, e: SubmitEvent) => void;
};
export function Form(p: FormProps) {
  return (
    <form
      {...omit(p, 'onValidSubmit', 'onSubmit', 'class')}
      class={[s.stack, p.class]}
      onSubmit={(e) => {
        p.onSubmit?.(e);
        if (!e.defaultPrevented && p.onValidSubmit) {
          e.preventDefault();
          if (e.currentTarget.reportValidity())
            p.onValidSubmit(new FormData(e.currentTarget, e.submitter), e);
        }
      }}
    />
  );
}
export type TextFieldProps = Omit<InputProps, 'value' | 'onInput' | 'defaultValue'> &
  ValueProps<string> & { onInput?: JSX.EventHandler<HTMLInputElement, InputEvent> };
export function TextField(p: TextFieldProps) {
  const [value, set] = state(p, '');
  return (
    <Input
      {...omit(p, 'value', 'defaultValue', 'onValueChange', 'onInput')}
      value={value()}
      onInput={(e) => {
        p.onInput?.(e);
        if (!e.defaultPrevented) set(e.currentTarget.value);
        if (p.value !== undefined && !e.isComposing) reconcileInput(e.currentTarget, value);
      }}
    />
  );
}
export type TextareaProps = Omit<JSX.IntrinsicElements['textarea'], 'value' | 'defaultValue' | 'onInput'> &
  ValueProps<string> & {
    label?: JSX.Element;
    autoResize?: boolean;
    onInput?: JSX.EventHandler<HTMLTextAreaElement, InputEvent>;
  };
export function Textarea(p: TextareaProps) {
  const [value, set] = state(p, '');
  const id = 'iu-textarea-' + createUniqueId();
  const [el, ref] = createSignal<HTMLTextAreaElement>();
  createEffect(
    () => ({ node: el(), resize: p.autoResize, value: value() }),
    ({ node, resize }) => {
      if (!node || !resize) return;
      const fit = () => {
        node.style.height = 'auto';
        node.style.height = `${node.scrollHeight + node.offsetHeight - node.clientHeight}px`;
      };
      fit();
      let width = node.clientWidth;
      const observer = new ResizeObserver(() => {
        if (width !== node.clientWidth) {
          width = node.clientWidth;
          fit();
        }
      });
      observer.observe(node);
      return () => {
        observer.disconnect();
        node.style.height = '';
      };
    },
  );
  return (
    <>
      {p.label && <label for={p.id ?? id}>{p.label}</label>}
      <textarea
        {...omit(
          p,
          'value',
          'defaultValue',
          'onValueChange',
          'onInput',
          'label',
          'class',
          'id',
          'autoResize',
          'ref',
        )}
        id={p.id ?? id}
        ref={[ref, p.ref]}
        class={[s.control, p.class]}
        value={value()}
        onInput={(e) => {
          p.onInput?.(e);
          if (!e.defaultPrevented) set(e.currentTarget.value);
          if (p.value !== undefined && !e.isComposing) reconcileInput(e.currentTarget, value);
        }}
      />
    </>
  );
}
export type SearchFieldProps = Omit<TextFieldProps, 'type' | 'onKeyDown'> & {
  onSearch?: (query: string) => void;
};
export function SearchField(p: SearchFieldProps) {
  const [v, set] = state(p, '');
  let el: HTMLInputElement;
  return (
    <div class={s.row} role="search">
      <TextField
        {...omit(p, 'defaultValue', 'onSearch', 'value', 'onValueChange', 'ref')}
        ref={[
          (node) => {
            el = node;
          },
          p.ref,
        ]}
        value={v()}
        type="search"
        onValueChange={set}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.isComposing && p.onSearch) {
            e.preventDefault();
            p.onSearch(v());
          }
        }}
      />
      <Button
        disabled={p.disabled || p.readonly || !v()}
        onClick={() => {
          set('');
          el.focus();
        }}
      >
        Clear
      </Button>
      {p.onSearch && (
        <Button disabled={p.disabled} onClick={() => p.onSearch?.(v())}>
          Search
        </Button>
      )}
    </div>
  );
}
export type PasswordFieldProps = Omit<TextFieldProps, 'type'>;
export function PasswordField(p: PasswordFieldProps) {
  const [visible, set] = createSignal(false);
  return (
    <div class={s.row}>
      <TextField {...p} type={visible() ? 'text' : 'password'} />
      <Button
        disabled={p.disabled}
        aria-pressed={visible() ? 'true' : 'false'}
        onClick={() => set(!visible())}
      >
        Show password
      </Button>
    </div>
  );
}
export type NumberFieldProps = Omit<InputProps, 'value' | 'defaultValue' | 'type' | 'onInput'> &
  ValueProps<number | null> & { steppers?: boolean };
export function NumberField(p: NumberFieldProps) {
  const [v, set] = state(p, null);
  let el: HTMLInputElement;
  function step(n: number) {
    if (n > 0) el.stepUp();
    else el.stepDown();
    set(Number.isFinite(el.valueAsNumber) ? el.valueAsNumber : null);
    if (p.value !== undefined) reconcileInput(el, v);
    el.focus();
  }
  return (
    <div class={s.row}>
      <Input
        {...omit(p, 'value', 'defaultValue', 'onValueChange', 'steppers', 'ref')}
        ref={[
          (node) => {
            el = node;
          },
          p.ref,
        ]}
        type="number"
        value={v() ?? ''}
        onInput={(e) => {
          set(e.currentTarget.value === '' ? null : e.currentTarget.valueAsNumber);
          if (p.value !== undefined) reconcileInput(e.currentTarget, v);
        }}
      />
      {p.steppers && p.step !== 'any' && (
        <>
          <Button disabled={p.disabled || p.readonly} onClick={() => step(-1)}>
            Decrease
          </Button>
          <Button disabled={p.disabled || p.readonly} onClick={() => step(1)}>
            Increase
          </Button>
        </>
      )}
    </div>
  );
}
export type MaskedFieldProps = Omit<TextFieldProps, 'onInput' | 'type'> & { mask: string };
export function MaskedField(p: MaskedFieldProps) {
  const [v, set] = state(p, '');
  function format(text: string) {
    const digits = text.replace(/\D/g, '');
    let result = '',
      i = 0;
    for (const c of p.mask) {
      if (i === digits.length) break;
      result += c === '#' ? digits[i++] : c;
    }
    return result;
  }
  return (
    <TextField
      {...omit(p, 'mask', 'value', 'defaultValue', 'onValueChange')}
      inputmode="numeric"
      value={format(v())}
      placeholder={p.placeholder ?? p.mask}
      onInput={(e) => {
        const node = e.currentTarget,
          before = node.value.slice(0, node.selectionStart ?? node.value.length);
        node.value = format(node.value);
        const pos = format(before).length;
        node.setSelectionRange(pos, pos);
        set(node.value);
      }}
    />
  );
}
export type PinInputProps = ValueProps<string> & {
  label: string;
  length?: number;
  name?: string;
  onComplete?: (value: string) => void;
};
export function PinInput(p: PinInputProps) {
  const [v, set] = state(p, '');
  const count = () => Math.max(1, p.length ?? 6);
  const nodes: HTMLInputElement[] = [];
  function enter(i: number, raw: string) {
    const digits = raw.replace(/\D/g, '');
    if (raw && !digits) {
      nodes[i].value = v()[i] ?? '';
      return;
    }
    i = Math.min(i, v().length);
    const next = (v().slice(0, i) + digits + v().slice(i + Math.max(1, digits.length))).slice(0, count());
    set(next);
    nodes[i].value = next[i] ?? '';
    if (p.value !== undefined) reconcileInput(nodes[i], () => v()[i] ?? '');
    if (digits) nodes[Math.min(i + digits.length, count() - 1)]?.focus();
    if (next.length === count() && next !== v()) p.onComplete?.(next);
  }
  return (
    <fieldset disabled={p.disabled} class={s.row}>
      <legend>{p.label}</legend>
      <input type="hidden" name={p.name} value={v()} />
      <For each={Array.from({ length: count() }, (_, i) => i)}>
        {(i) => (
          <input
            class={s.control}
            ref={(el) => {
              nodes[i] = el;
            }}
            style={{ width: '2.5em', padding: '.4em', 'text-align': 'center' }}
            aria-label={`Digit ${i + 1} of ${count()}`}
            inputmode="numeric"
            autocomplete={i === 0 ? 'one-time-code' : 'off'}
            value={v()[i] ?? ''}
            onFocus={(e) => e.currentTarget.select()}
            onInput={(e) => enter(i, e.currentTarget.value)}
            onPaste={(e) => {
              e.preventDefault();
              enter(i, e.clipboardData?.getData('text') ?? '');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                nodes[e.key === 'Home' ? 0 : Math.min(v().length, count() - 1)]?.focus();
              }
              if (e.key === 'Backspace' && !v()[i] && i) {
                e.preventDefault();
                enter(i - 1, '');
                nodes[i - 1].focus();
              }
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                nodes[i + (e.key === 'ArrowRight' ? 1 : -1) * (rtl(e.currentTarget) ? -1 : 1)]?.focus();
              }
            }}
          />
        )}
      </For>
    </fieldset>
  );
}
export type EditableProps = ValueProps<string> & {
  label: string;
  placeholder?: string;
  onCancel?: () => void;
};
export function Editable(p: EditableProps) {
  const [v, set] = state(p, ''),
    [editing, edit] = createSignal(false),
    [draft, write] = createSignal('');
  let trigger: HTMLButtonElement;
  function finish(save: boolean) {
    if (save) set(draft());
    else p.onCancel?.();
    edit(false);
    focusAfter(() => trigger);
  }
  return (
    <>
      {editing() ? (
        <div class={[s.row, motion.fade]}>
          <TextField
            label={p.label}
            ref={(el) => focusAfter(() => el)}
            value={draft()}
            onValueChange={write}
            onKeyDown={(e) => {
              if (!e.isComposing && ['Enter', 'Escape'].includes(e.key)) {
                e.preventDefault();
                finish(e.key === 'Enter');
              }
            }}
          />
          <Button onClick={() => finish(true)}>Save</Button>
          <Button onClick={() => finish(false)}>Cancel</Button>
        </div>
      ) : (
        <Button
          disabled={p.disabled}
          ref={(el) => {
            trigger = el;
          }}
          aria-label={p.label + ' ' + v()}
          onClick={() => {
            write(v());
            edit(true);
          }}
        >
          {v() || p.placeholder || p.label}
        </Button>
      )}
    </>
  );
}
