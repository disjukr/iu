import { createSignal, createUniqueId, For, omit, onSettled, createMemo } from 'solid-js';
import { Textarea, type TextareaProps, TextField } from './Fields.js';
import { Select } from './Select.js';
import { Button } from './Button.js';
import { Tag } from './Choices.js';
import { state, aria, type Option, type ValueProps } from './state.js';
import { Floating } from './Floating.js';
import * as f from './field.css.js';
import * as s from './primitives.css.js';
export type Suggestion = Option & { trigger?: string };
export type MentionsProps = Omit<TextareaProps, 'ref' | 'onKeyDown' | 'onInput' | 'onBlur' | 'onClick'> & {
  suggestions: readonly Suggestion[];
  onSelectSuggestion?: (item: Suggestion) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  ref?: (node: HTMLTextAreaElement) => void;
};
// Mirror the textarea's wrapping to locate the caret on any line. Measure
// only while suggestions are open. No user text is parsed as markup.
function caretRect(input: HTMLTextAreaElement) {
  const doc = input.ownerDocument;
  const style = getComputedStyle(input);
  const mirror = doc.createElement('div');
  Object.assign(mirror.style, {
    position: 'fixed',
    inset: '0 auto auto 0',
    visibility: 'hidden',
    pointerEvents: 'none',
    boxSizing: 'border-box',
    width: input.clientWidth + 'px',
    padding: style.padding,
    margin: 0,
    font: style.font,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    tabSize: style.tabSize,
    direction: style.direction,
    textAlign: style.textAlign,
    whiteSpace: 'pre-wrap',
    overflowWrap: 'break-word',
  });
  const marker = doc.createElement('span');
  marker.textContent = input.value.slice(input.selectionStart) || '\u200b';
  mirror.append(input.value.slice(0, input.selectionStart), marker);
  doc.body.append(mirror);
  const bounds = input.getBoundingClientRect(),
    line = marker.getClientRects()[0];
  mirror.remove();
  if (!line) return bounds;
  const x = style.direction === 'rtl' ? line.right : line.left;
  return new DOMRect(
    bounds.left + input.clientLeft + x - input.scrollLeft,
    bounds.top + input.clientTop + line.top - input.scrollTop,
    0,
    line.height,
  );
}

export function Mentions(p: MentionsProps) {
  const [v, set] = state(p, ''),
    [caret, move] = createSignal(-1),
    [index, point] = createSignal(0),
    [composing, ime] = createSignal(false);
  const id = 'iu-suggestions-' + createUniqueId();
  let input: HTMLTextAreaElement;
  const [anchor, attach] = createSignal<HTMLTextAreaElement>();
  const token = () => v().slice(0, Math.max(0, caret())).split(/\s/).at(-1) ?? '';
  const matches = createMemo(() =>
    composing() || !token() || p.disabled || p.readonly
      ? []
      : p.suggestions.filter((o) => {
          const trigger = o.trigger ?? '@',
            q = token().slice(trigger.length).toLowerCase();
          return (
            token().startsWith(trigger) &&
            !o.disabled &&
            (o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q))
          );
        }),
  );
  const visible = createMemo(() => matches().length > 0);
  function update() {
    move(input.selectionStart);
    point(0);
  }
  function choose(item: Suggestion) {
    const prefix = v().slice(0, caret() - token().length) + (item.trigger ?? '@') + item.value + ' ';
    set(prefix + v().slice(caret()));
    move(-1);
    p.onSelectSuggestion?.(item);
    onSettled(() => {
      input.focus();
      input.setSelectionRange(prefix.length, prefix.length);
    });
  }
  function key(e: KeyboardEvent) {
    if (e.isComposing || composing() || e.keyCode === 229) return;
    const list = matches();
    if (list.length) {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        move(-1);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        point((index() + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length);
        onSettled(() => {
          document.getElementById(id + '-' + index())?.scrollIntoView({ block: 'nearest' });
        });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        choose(list[index()] ?? list[0]);
        return;
      }
    }
    p.onKeyDown?.(e);
  }
  return (
    <div>
      <Textarea
        {...omit(
          p,
          'suggestions',
          'onSelectSuggestion',
          'ref',
          'onKeyDown',
          'value',
          'defaultValue',
          'onValueChange',
        )}
        ref={(el) => {
          input = el;
          attach(el);
          p.ref?.(el);
        }}
        aria-autocomplete="list"
        aria-controls={matches().length ? id : undefined}
        aria-activedescendant={matches().length ? id + '-' + index() : undefined}
        value={v()}
        onValueChange={set}
        onInput={update}
        onClick={update}
        onBlur={() => move(-1)}
        onCompositionStart={() => ime(true)}
        onCompositionEnd={() => {
          ime(false);
          update();
        }}
        onKeyDown={key}
      />
      <Floating
        open={visible()}
        close={() => move(-1)}
        anchor={anchor()}
        referenceRect={() => caretRect(input)}
        class={f.matches}
        id={id}
        role="listbox"
        label="Suggestions"
      >
        <div class={s.popupList}>
          <For each={matches()}>
            {(o, i) => (
              <div
                id={id + '-' + i()}
                class={s.item}
                role="option"
                aria-selected={aria(i() === index())}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => choose(o)}
              >
                <span>
                  {o.icon}
                  {o.label}
                </span>
                <span class={s.muted}>
                  {o.trigger ?? '@'}
                  {o.value}
                </span>
              </div>
            )}
          </For>
        </div>
      </Floating>
    </div>
  );
}
export type FilterToken = { field: string; operator: string; value: string };
export type SearchFacet = Option & { operators: readonly string[]; suggestions?: readonly string[] };
export type PowerSearchProps = ValueProps<readonly FilterToken[]> & {
  fields: readonly SearchFacet[];
  onSearch?: (tokens: readonly FilterToken[]) => void;
};
export function PowerSearch(p: PowerSearchProps) {
  const [tokens, set] = state(p, []),
    [field, pick] = createSignal(p.fields[0]?.value ?? ''),
    [operator, op] = createSignal(''),
    [draft, write] = createSignal(''),
    [editing, edit] = createSignal(-1);
  const facet = () => p.fields.find((o) => o.value === field()),
    current = () => operator() || facet()?.operators[0] || '';
  const id = 'iu-values-' + createUniqueId();
  function clear() {
    edit(-1);
    write('');
  }
  function save() {
    if (!current() || !draft().trim() || !facet() || p.disabled) return;
    const token = { field: field(), operator: current(), value: draft().trim() };
    set(editing() < 0 ? [...tokens(), token] : tokens().map((t, i) => (i === editing() ? token : t)));
    clear();
  }
  return (
    <div class={s.stack} role="search">
      <div class={s.row}>
        <For each={tokens()}>
          {(t, i) => (
            <Tag
              label={[p.fields.find((o) => o.value === t.field)?.label ?? t.field, t.operator, t.value].join(
                ' ',
              )}
              disabled={p.disabled}
              selected={i() === editing()}
              onSelectedChange={() => {
                pick(t.field);
                op(t.operator);
                write(t.value);
                edit(i());
              }}
              onRemove={() => {
                set(tokens().filter((_, j) => j !== i()));
                clear();
              }}
            />
          )}
        </For>
      </div>
      <div class={s.row}>
        <Select
          native
          label="Field"
          disabled={p.disabled}
          options={p.fields}
          value={field()}
          onValueChange={(x) => {
            pick(String(x));
            op('');
            write('');
          }}
        />
        <Select
          native
          label="Operator"
          disabled={p.disabled}
          options={(facet()?.operators ?? []).map((value) => ({ label: value, value }))}
          value={current()}
          onValueChange={(x) => op(String(x))}
        />
        <TextField
          label="Value"
          list={id}
          disabled={p.disabled}
          value={draft()}
          onValueChange={write}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.isComposing) {
              e.preventDefault();
              save();
            }
          }}
        />
        <datalist id={id}>
          {facet()?.suggestions?.map((x) => (
            <option value={x} />
          ))}
        </datalist>
        <Button disabled={p.disabled || !current() || !draft().trim()} onClick={save}>
          {editing() < 0 ? 'Add filter' : 'Update filter'}
        </Button>
        {editing() >= 0 && <Button onClick={clear}>Cancel</Button>}
        {p.onSearch && (
          <Button disabled={p.disabled} onClick={() => p.onSearch?.(tokens())}>
            Search
          </Button>
        )}
      </div>
    </div>
  );
}
