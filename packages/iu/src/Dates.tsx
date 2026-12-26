import { createEffect, For, Show, createSignal, createUniqueId, createMemo } from 'solid-js';
import { Button } from './Button.js';
import { Floating } from './Floating.js';
import { reconcileInput, state, aria, rtl, focusAfter, type ValueProps } from './state.js';
import * as s from './primitives.css.js';
import * as motion from './motion.css.js';
export type DateSelection = string | readonly [string, string];
type DateOptions = ValueProps<DateSelection> & {
  label: string;
  range?: boolean;
  min?: string;
  max?: string;
  locale?: string;
  name?: string;
  required?: boolean;
};
const part = (n: number) => String(n).padStart(2, '0');
const iso = (d: Date) => d.toISOString().slice(0, 10);
function dateOf(day: string) {
  return new Date(day + 'T00:00:00Z');
}
function shift(day: string, amount: number, month = false) {
  const d = dateOf(day);
  if (month) {
    const n = d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + amount);
    const last = new Date(d);
    last.setUTCMonth(last.getUTCMonth() + 1, 0);
    d.setUTCDate(Math.min(n, last.getUTCDate()));
  } else d.setUTCDate(d.getUTCDate() + amount);
  return iso(d);
}
const pair = (v: DateSelection): readonly [string, string] => (typeof v === 'string' ? [v, ''] : v);
export type CalendarProps = DateOptions & {
  defaultMonth?: string;
  weekStartsOn?: 0 | 1;
  isDateDisabled?: (day: string) => boolean;
};
export function Calendar(p: CalendarProps) {
  const [v, set] = state(p, p.range ? ['', ''] : '');
  const today = iso(new Date());
  function valid(day: string | undefined): day is string {
    if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const date = dateOf(day);
    return Number.isFinite(date.getTime()) && iso(date) === day;
  }
  const limits = createMemo(() => [valid(p.min) ? p.min : '0001-01-01', valid(p.max) ? p.max : '9999-12-31']);
  function bounded(day: string) {
    const [min, max] = limits();
    return day < min ? min : day > max ? max : day;
  }
  const initial = pair(v())[0] || p.defaultMonth || today;
  const firstDay = initial.length === 7 ? initial + '-01' : initial;
  const [cursor, point] = createSignal(bounded(valid(firstDay) ? firstDay : today));
  createEffect(
    () => ({ value: p.value, limits: limits() }),
    ({ value }) => {
      const day = value && pair(value)[0];
      point(bounded(valid(day) ? day : cursor()));
    },
    { defer: true },
  );
  const month = () => cursor().slice(0, 7);
  const start = () => p.weekStartsOn ?? 0;
  const days = createMemo(() => {
    const first = month() + '-01',
      offset = (dateOf(first).getUTCDay() - start() + 7) % 7;
    return Array.from({ length: 42 }, (_, i) => shift(first, i - offset));
  });
  const format = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(p.locale ?? 'en-US', { timeZone: 'UTC', ...opts });
  const header = createMemo(() => format({ year: 'numeric', month: 'long' }));
  const weekday = createMemo(() => format({ weekday: 'short' }));
  const full = createMemo(() => format({ dateStyle: 'full' }));
  const disabled = (day: string) => p.disabled || bounded(day) !== day || p.isDateDisabled?.(day);
  const selected = (day: string) => {
    const [a, b] = pair(v());
    return day === a || (!!b && a <= day && day <= b);
  };
  function choose(day: string) {
    if (disabled(day)) return;
    const changedMonth = !day.startsWith(month());
    point(day);
    if (changedMonth) focusAfter(() => grid.querySelector<HTMLElement>('[tabindex="0"]'));
    const [a, b] = pair(v());
    set(!p.range ? day : !a || b ? [day, ''] : day < a ? [day, a] : [a, day]);
  }
  let grid: HTMLDivElement;
  function key(e: KeyboardEvent, day: string) {
    const startOffset = (dateOf(day).getUTCDay() + 7 - start()) % 7,
      dir = rtl(grid) ? -1 : 1;
    const steps: Record<string, number> = {
      ArrowRight: dir,
      ArrowLeft: -dir,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -startOffset,
      End: 6 - startOffset,
      PageUp: e.shiftKey ? -12 : -1,
      PageDown: e.shiftKey ? 12 : 1,
    };
    if (!Object.hasOwn(steps, e.key)) return;
    e.preventDefault();
    const next = bounded(shift(day, steps[e.key], e.key.startsWith('Page')));
    point(next);
    focusAfter(() => grid.querySelector<HTMLElement>('[tabindex="0"]'));
  }
  return (
    <div class={s.stack} style={{ 'max-inline-size': '24em' }}>
      <div class={s.row} style={{ 'justify-content': 'space-between' }}>
        <Button
          padding="fit"
          disabled={p.disabled || (!!p.min && month() <= p.min.slice(0, 7))}
          onClick={() => point(bounded(shift(cursor(), -1, true)))}
        >
          Previous
        </Button>
        <strong aria-live="polite">{header().format(dateOf(cursor()))}</strong>
        <Button
          padding="fit"
          disabled={p.disabled || (!!p.max && month() >= p.max.slice(0, 7))}
          onClick={() => point(bounded(shift(cursor(), 1, true)))}
        >
          Next
        </Button>
      </div>
      <div
        role="grid"
        ref={(el) => {
          grid = el;
        }}
        aria-label={p.label}
        aria-multiselectable={aria(p.range)}
      >
        <div role="row" class={s.grid} style={{ 'grid-template-columns': 'repeat(7,minmax(0,1fr))', gap: 0 }}>
          {days()
            .slice(0, 7)
            .map((day) => (
              <span role="columnheader" class={s.muted} style={{ 'text-align': 'center' }}>
                {weekday().format(dateOf(day))}
              </span>
            ))}
        </div>
        <Show when={month()} keyed>
          {(visibleMonth) => (
            <div role="rowgroup" class={motion.fade}>
              <For each={[0, 1, 2, 3, 4, 5]}>
                {(week) => (
                  <div
                    role="row"
                    class={s.grid}
                    style={{ 'grid-template-columns': 'repeat(7,minmax(0,1fr))', gap: 0 }}
                  >
                    <For each={days().slice(week * 7, week * 7 + 7)}>
                      {(day) => (
                        <button
                          type="button"
                          role="gridcell"
                          class={s.item}
                          style={{
                            padding: '.15em',
                            'justify-content': 'center',
                            opacity: disabled(day) ? 0.36 : day.startsWith(visibleMonth) ? 1 : 0.65,
                          }}
                          aria-label={full().format(dateOf(day))}
                          aria-current={day === today ? 'date' : undefined}
                          aria-selected={aria(selected(day))}
                          disabled={p.disabled}
                          aria-disabled={aria(disabled(day))}
                          tabindex={day === cursor() ? 0 : -1}
                          onKeyDown={(e) => key(e, day)}
                          onClick={() => choose(day)}
                        >
                          {Number(day.slice(-2))}
                        </button>
                      )}
                    </For>
                  </div>
                )}
              </For>
            </div>
          )}
        </Show>
      </div>
    </div>
  );
}
export type DateFieldProps = DateOptions & { granularity?: 'day' | 'month' | 'year' };
export type TimeFieldProps = DateOptions & { step?: number };
export type DatePickerProps = DateFieldProps;
export type TimePickerProps = TimeFieldProps & { interval?: number };
export type DateTimePickerProps = TimePickerProps & { timeZone?: string };
type FieldsProps = DateFieldProps &
  DateTimePickerProps & { kind: 'date' | 'time' | 'datetime-local'; picker?: boolean };
function DateInputs(p: FieldsProps) {
  const [v, set] = state(p, p.range ? ['', ''] : '');
  const type = () => (p.granularity === 'month' ? 'month' : p.granularity === 'year' ? 'number' : p.kind);
  function field(index: 0 | 1) {
    const [anchor, ref] = createSignal<HTMLButtonElement>(),
      [open, show] = createSignal(false),
      id = 'iu-date-' + createUniqueId();
    const value = () => pair(v())[index];
    const min = () => {
      const start = pair(v())[0];
      return index && start && (!p.min || start > p.min) ? start : p.min;
    };
    const max = () => {
      const end = pair(v())[1];
      return !index && end && (!p.max || end < p.max) ? end : p.max;
    };
    const label = () =>
      p.label +
      (p.range ? (index ? ' end' : ' start') : '') +
      (p.kind === 'datetime-local' ? ' (' + (p.timeZone ?? 'local') + ')' : '');
    const day = () => value().split('T')[0],
      time = () => (p.kind === 'time' ? value() : (value().split('T')[1] ?? ''));
    function update(text: string) {
      set(p.range ? (index ? [pair(v())[0], text] : [text, pair(v())[1]]) : text);
    }
    function close() {
      show(false);
      anchor()?.focus();
    }
    function choose(text: string) {
      update(text);
      close();
    }
    const times = createMemo(() => {
      const interval = Math.max(1, Math.floor(p.interval ?? 30));
      return Array.from(
        { length: Math.ceil(1440 / interval) },
        (_, i) => part(Math.floor((i * interval) / 60)) + ':' + part((i * interval) % 60),
      );
    });
    const month = () => Number(day().slice(0, 4)) || new Date().getUTCFullYear();
    return (
      <div class={s.row}>
        <label class={s.stack}>
          {label()}
          <input
            type={type()}
            name={p.name}
            class={s.control}
            lang={p.locale}
            required={p.required}
            disabled={p.disabled}
            value={value()}
            min={min() ?? (type() === 'number' ? 1 : undefined)}
            max={max() ?? (type() === 'number' ? 9999 : undefined)}
            step={p.step}
            onInput={(e) => {
              update(e.currentTarget.value);
              if (p.value !== undefined) reconcileInput(e.currentTarget, value);
            }}
          />
        </label>
        {p.picker && (
          <>
            <Button
              ref={ref}
              disabled={p.disabled}
              aria-haspopup="dialog"
              aria-controls={id}
              aria-expanded={aria(open())}
              aria-label={'Choose ' + label()}
              onClick={() => show(!open())}
            >
              Choose
            </Button>
            <Floating
              anchor={anchor()}
              open={open() && !p.disabled}
              id={id}
              role="dialog"
              label={label()}
              focus
              close={() => show(false)}
            >
              {p.kind !== 'time' &&
                (p.granularity === 'year' || p.granularity === 'month' ? (
                  <PeriodPicker
                    year={month()}
                    months={p.granularity === 'month'}
                    min={min()}
                    max={max()}
                    choose={choose}
                  />
                ) : (
                  <Calendar
                    label={label()}
                    locale={p.locale}
                    value={day()}
                    min={min()?.slice(0, 10)}
                    max={max()?.slice(0, 10)}
                    onValueChange={(x) => {
                      if (p.kind === 'date') choose(String(x));
                      else update(x + 'T' + (time() || '00:00'));
                    }}
                  />
                ))}
              {p.kind !== 'date' && (
                <div class={s.popupList}>
                  <For each={times()}>
                    {(t) => {
                      const candidate = () => (p.kind === 'time' ? t : (day() || iso(new Date())) + 'T' + t);
                      return (
                        <button
                          class={s.item}
                          type="button"
                          disabled={(!!min() && candidate() < min()!) || (!!max() && candidate() > max()!)}
                          data-active={time() === t ? 'true' : 'false'}
                          onClick={() => choose(candidate())}
                        >
                          {t}
                        </button>
                      );
                    }}
                  </For>
                </div>
              )}
            </Floating>
          </>
        )}
      </div>
    );
  }
  return (
    <div class={s.row}>
      {field(0)}
      {p.range && field(1)}
    </div>
  );
}
function PeriodPicker(p: {
  year: number;
  months: boolean;
  choose: (value: string) => void;
  min?: string;
  max?: string;
}) {
  const [year, set] = createSignal(p.year),
    step = p.months ? 1 : 12;
  return (
    <div class={s.stack}>
      <div class={s.row}>
        <Button onClick={() => set(year() - step)}>Previous</Button>
        {year()}
        <Button onClick={() => set(year() + step)}>Next</Button>
      </div>
      <div class={s.grid} style={{ 'grid-template-columns': 'repeat(3,1fr)' }}>
        {Array.from({ length: 12 }, (_, i) =>
          p.months ? year() + '-' + part(i + 1) : String(year() - 5 + i),
        ).map((x) => (
          <Button disabled={(!!p.min && x < p.min) || (!!p.max && x > p.max)} onClick={() => p.choose(x)}>
            {x}
          </Button>
        ))}
      </div>
    </div>
  );
}
export function DateField(p: DateFieldProps) {
  return <DateInputs {...p} kind="date" />;
}
export function TimeField(p: TimeFieldProps) {
  return <DateInputs {...p} kind="time" />;
}
export function DatePicker(p: DatePickerProps) {
  return <DateInputs {...p} kind="date" picker />;
}
export function TimePicker(p: TimePickerProps) {
  return <DateInputs {...p} kind="time" picker />;
}
/** Wall time in the declared zone. Applications resolve DST and convert to instants. */
export function DateTimePicker(p: DateTimePickerProps) {
  return <DateInputs {...p} kind="datetime-local" picker />;
}
