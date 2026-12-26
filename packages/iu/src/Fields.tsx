import { omit, createSignal, createUniqueId, createEffect, For, onSettled } from 'solid-js';
import type { JSX } from '@solidjs/web';
import search from '@iconify-icons/material-symbols/search';
import visibility from '@iconify-icons/material-symbols/visibility';
import visibilityOff from '@iconify-icons/material-symbols/visibility-off';
import minus from '@iconify-icons/material-symbols/remove';
import plus from '@iconify-icons/material-symbols/add';
import editIcon from '@iconify-icons/material-symbols/edit-outline';
import close from '@iconify-icons/material-symbols/close';
import check from '@iconify-icons/material-symbols/check';
import { Icon } from './Icon.js';
import { InputGroup } from './Layout.js';
import { focusRing } from './root.css.js';
import { observeCompact } from './measure.js';
import * as f from './field.css.js';
import { label } from './input.css.js';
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
    <div dir={p.dir} class={[f.field, p.class]}>
      <label class={label} for={id()}>
        {p.label}
      </label>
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
    <fieldset {...omit(p, 'legend', 'children', 'class')} class={[f.set, p.class]}>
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
      class={[f.form, p.class]}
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
  // Padding can change the required height without changing clientWidth.
  const compact = observeCompact(() => (p.autoResize ? el() : undefined));
  createEffect(
    () => ({ node: el(), resize: p.autoResize, value: value(), compact: compact() }),
    ({ node, resize }) => {
      if (!node || !resize) return;
      const fit = () => {
        node.style.height = 'auto';
        node.style.height = `${node.scrollHeight + node.offsetHeight - node.clientHeight}px`;
      };
      fit();
      let width = node.clientWidth,
        frame = 0;
      const observer = new ResizeObserver(() => {
        if (width !== node.clientWidth) {
          width = node.clientWidth;
          // Write height outside the observer delivery cycle, especially when
          // a new scrollbar also changes the available line width.
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(fit);
        }
      });
      observer.observe(node);
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        node.style.height = '';
      };
    },
  );
  return (
    <>
      {p.label && (
        <label for={p.id ?? id} class={f.areaLabel}>
          {p.label}
        </label>
      )}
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
        class={[s.control, f.area, p.autoResize && f.expanding, p.class]}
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
    <InputGroup
      role="search"
      leading={p.onSearch ? undefined : <Icon icon={search} size="1.25em" />}
      trailing={
        <>
          <Button
            aria-label="Clear"
            title="Clear"
            variant="ghost"
            padding="custom"
            class={f.action}
            aria-hidden={!v() ? 'true' : undefined}
            disabled={p.disabled || p.readonly || !v()}
            onClick={() => {
              set('');
              el.focus();
            }}
          >
            <Icon icon={close} size="1.125em" />
          </Button>
          {p.onSearch && (
            <Button
              variant="ghost"
              padding="custom"
              class={f.action}
              aria-label="Search"
              title="Search"
              disabled={p.disabled}
              onClick={() => p.onSearch?.(v())}
            >
              <Icon icon={search} size="1.25em" />
            </Button>
          )}
        </>
      }
    >
      <TextField
        {...omit(p, 'defaultValue', 'onSearch', 'value', 'onValueChange', 'ref', 'class')}
        class={[f.search, p.class]}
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
    </InputGroup>
  );
}
export type PasswordFieldProps = Omit<TextFieldProps, 'type'>;
export function PasswordField(p: PasswordFieldProps) {
  const [visible, set] = createSignal(false);
  let input: HTMLInputElement;
  const action = () => (visible() ? 'Hide password' : 'Show password');
  return (
    <InputGroup
      trailing={
        <Button
          padding="custom"
          class={f.action}
          variant="ghost"
          disabled={p.disabled}
          aria-label={action()}
          title={action()}
          onMouseDown={(e) => {
            if (document.activeElement === input) e.preventDefault();
          }}
          onClick={() => {
            const start = input.selectionStart,
              end = input.selectionEnd,
              direction = input.selectionDirection;
            set(!visible());
            if (start !== null && end !== null) restoreSelection(input, start, end, direction ?? 'none');
          }}
        >
          <Icon icon={visible() ? visibilityOff : visibility} size="1.25em" />
        </Button>
      }
    >
      <TextField
        {...omit(p, 'ref')}
        ref={[
          (node) => {
            input = node;
          },
          p.ref,
        ]}
        type={visible() ? 'text' : 'password'}
      />
    </InputGroup>
  );
}
export type NumberFieldProps = Omit<InputProps, 'value' | 'defaultValue' | 'type' | 'onInput'> &
  ValueProps<number | null> & { steppers?: boolean };
export function NumberField(p: NumberFieldProps) {
  const [v, set] = state(p, null);
  let el: HTMLInputElement;
  const steps = () => p.steppers && p.step !== 'any';
  function step(n: number) {
    if (n > 0) el.stepUp();
    else el.stepDown();
    set(Number.isFinite(el.valueAsNumber) ? el.valueAsNumber : null);
    if (p.value !== undefined) reconcileInput(el, v);
    el.focus();
  }
  function stepper(increase: boolean) {
    const name = increase ? 'Increase' : 'Decrease';
    const limit = () => (increase ? p.max : p.min);
    const atLimit = () => {
      const bound = limit(),
        current = v();
      if (current == null || bound == null || bound === '') return false;
      return increase ? current >= Number(bound) : current <= Number(bound);
    };
    return (
      <Button
        padding="custom"
        variant="ghost"
        class={f.action}
        aria-label={name}
        title={name}
        disabled={p.disabled || p.readonly || atLimit()}
        onClick={() => step(increase ? 1 : -1)}
      >
        <Icon icon={increase ? plus : minus} size="1.25em" />
      </Button>
    );
  }
  const input = (
    <Input
      {...omit(p, 'value', 'defaultValue', 'onValueChange', 'steppers', 'ref', 'class')}
      class={[steps() && f.number, p.class]}
      ref={[
        (node) => {
          el = node;
        },
        p.ref,
      ]}
      type="number"
      value={v() ?? ''}
      onInput={(e) => {
        const node = e.currentTarget;
        if (node.validity.badInput) return;
        set(node.value === '' ? null : node.valueAsNumber);
        if (p.value !== undefined) reconcileInput(node, v);
      }}
    />
  );
  return (
    <>
      {steps() ? (
        <InputGroup leading={stepper(false)} trailing={stepper(true)}>
          {input}
        </InputGroup>
      ) : (
        input
      )}
    </>
  );
}

function restoreSelection(
  input: HTMLInputElement,
  start: number,
  end = start,
  direction: 'forward' | 'backward' | 'none' = 'none',
) {
  onSettled(() => input.setSelectionRange(start, end, direction));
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
  function update(node: HTMLInputElement, operation = '') {
    let digits = node.value.replace(/\D/g, '');
    let count = node.value.slice(0, node.selectionStart ?? node.value.length).replace(/\D/g, '').length;
    // Deleting a separator should also delete the adjacent digit, otherwise the
    // formatter puts the separator straight back and the edit looks lost.
    if (digits && format(digits) === format(v()) && operation.startsWith('deleteContent')) {
      if (operation.endsWith('Backward')) count = Math.max(0, count - 1);
      digits = digits.slice(0, count) + digits.slice(count + 1);
    }
    const next = format(digits);
    const position = format(digits.slice(0, count)).length;
    node.value = next;
    set(next);
    if (p.value !== undefined) reconcileInput(node, () => format(v()));
    restoreSelection(node, position);
  }
  return (
    <Input
      {...omit(p, 'mask', 'value', 'defaultValue', 'onValueChange', 'ref')}
      ref={[(node) => node.addEventListener('compositionend', () => update(node)), p.ref]}
      inputmode={p.inputmode ?? 'numeric'}
      value={format(v())}
      placeholder={p.placeholder ?? p.mask}
      onInput={(e) => {
        if (!e.isComposing) update(e.currentTarget, e.inputType);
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
  const count = () => Math.max(1, Math.trunc(p.length ?? 6));
  const nodes: HTMLInputElement[] = [];
  function enter(i: number, raw: string) {
    const digits = raw.replace(/\D/g, '');
    if (raw && !digits) {
      nodes[i].value = v()[i] ?? '';
      return;
    }
    const before = v();
    const index = digits.length >= count() ? 0 : Math.min(i, before.length);
    const next = (before.slice(0, index) + digits + before.slice(index + Math.max(1, digits.length))).slice(
      0,
      count(),
    );
    set(next);
    nodes[i].value = next[i] ?? '';
    if (p.value !== undefined) reconcileInput(nodes[i], () => v()[i] ?? '');
    if (digits) {
      const target = nodes[Math.min(index + digits.length, count() - 1)];
      target?.focus();
      target?.select();
    }
    if (next.length === count() && next !== before) p.onComplete?.(next);
  }
  return (
    <fieldset disabled={p.disabled} class={f.pin} data-split={count() === 6 ? '' : undefined}>
      <legend>{p.label}</legend>
      <input type="hidden" name={p.name} value={v()} />
      <For each={Array.from({ length: count() }, (_, i) => i)}>
        {(i) => (
          <input
            class={[s.control, f.digit]}
            ref={(el) => {
              nodes[i] = el;
            }}
            placeholder=" "
            aria-label={`Digit ${i + 1} of ${count()}`}
            inputmode="numeric"
            autocomplete={i === 0 ? 'one-time-code' : 'off'}
            value={v()[i] ?? ''}
            onFocus={(e) => e.currentTarget.select()}
            onClick={(e) => e.currentTarget.select()}
            onInput={(e) => {
              if (!e.isComposing)
                enter(i, e.inputType === 'insertText' && e.data ? e.data : e.currentTarget.value);
            }}
            onPaste={(e) => {
              e.preventDefault();
              const pasted = e.clipboardData?.getData('text');
              if (pasted) enter(i, pasted);
            }}
            onKeyDown={(e) => {
              if (e.isComposing) return;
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
  validate?: (value: string) => string | undefined;
};
export function Editable(p: EditableProps) {
  const [v, set] = state(p, ''),
    [editing, edit] = createSignal(false),
    [draft, write] = createSignal('');
  const [error, report] = createSignal<string>();
  const id = 'iu-edit-' + createUniqueId();
  let trigger: HTMLButtonElement, input: HTMLInputElement;
  function finish(save: boolean) {
    if (save) {
      const message = p.validate?.(draft());
      if (message) {
        report(message);
        input.focus();
        return;
      }
      set(draft());
    } else p.onCancel?.();
    report(undefined);
    edit(false);
    focusAfter(() => trigger);
  }
  return (
    <>
      {editing() ? (
        <div class={[f.edit, motion.fade]}>
          <label>
            <TextField
              aria-label={p.label}
              aria-invalid={error() ? 'true' : undefined}
              aria-describedby={error() ? id : undefined}
              disabled={p.disabled}
              ref={(el) => {
                input = el;
                onSettled(() => {
                  input.focus();
                  input.select();
                });
              }}
              value={draft()}
              onValueChange={(text) => {
                write(text);
                report(undefined);
              }}
              onKeyDown={(e) => {
                if (!e.isComposing && ['Enter', 'Escape'].includes(e.key)) {
                  e.preventDefault();
                  e.stopPropagation();
                  finish(e.key === 'Enter');
                }
              }}
            />
          </label>
          <Button
            padding="custom"
            class={f.action}
            variant="primary"
            aria-label="Save"
            title="Save"
            disabled={p.disabled}
            onClick={() => finish(true)}
          >
            <Icon icon={check} size="1.25em" />
          </Button>
          <Button
            padding="custom"
            class={f.action}
            variant="ghost"
            aria-label="Cancel"
            title="Cancel"
            onClick={() => finish(false)}
          >
            <Icon icon={close} size="1.25em" />
          </Button>
          {error() && (
            <span class={[f.issue, motion.fade]} id={id} role="alert">
              {error()}
            </span>
          )}
        </div>
      ) : (
        <button
          type="button"
          class={[f.title, focusRing]}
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
          <Icon icon={editIcon} />
        </button>
      )}
    </>
  );
}
