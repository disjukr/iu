import { createEffect, For, Show, createSignal, createUniqueId, createMemo } from 'solid-js';
import prev from '@iconify-icons/material-symbols/chevron-left';
import next from '@iconify-icons/material-symbols/chevron-right';
import calendarIcon from '@iconify-icons/material-symbols/calendar-month-outline';
import clock from '@iconify-icons/material-symbols/schedule';
import check from '@iconify-icons/material-symbols/check';
import { Icon } from './Icon.js';
import * as f from './date.css.js';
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
const iso = (d: Date) => d.toISOString().split('T')[0];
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
  return <Month {...p} />;
}
function Month(p: CalendarProps & { commit?: (day: string) => void }) {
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
    return day.startsWith('+') || day > max ? max : day < min ? min : day;
  }
  const initial = pair(v())[0] || p.defaultMonth || today;
  const firstDay = initial.length === 7 ? initial + '-01' : initial;
  const [cursor, point] = createSignal(bounded(valid(firstDay) ? firstDay : today));
  createEffect(
    () => ({ value: p.value, limits: limits() }),
    ({ value }) => {
      const day = value && pair(value)[0];
      // Keep the cursor on the most recently chosen end of a controlled range.
      const to = value && pair(value)[1];
      if (to === cursor() && valid(to)) return;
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
  function span(day: string) {
    const [a, b] = pair(v());
    if (!p.range || !a || !b || a === b || day < a || day > b) return;
    return day === a ? 'start' : day === b ? 'end' : 'middle';
  }
  function choose(day: string) {
    if (disabled(day)) return;
    const changedMonth = !day.startsWith(month());
    point(day);
    if (changedMonth) focusAfter(() => grid.querySelector<HTMLElement>('[tabindex="0"]'));
    const [a, b] = pair(v());
    p.commit?.(day);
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
    <div class={f.calendar}>
      <div class={f.header}>
        <Button
          padding="fit"
          variant="ghost"
          aria-label="Previous"
          disabled={p.disabled || month() <= limits()[0].slice(0, 7)}
          onClick={() => point(bounded(shift(cursor(), -1, true)))}
        >
          <Icon icon={prev} size="1.375em" />
        </Button>
        <strong aria-live="polite">{header().format(dateOf(cursor()))}</strong>
        <Button
          padding="fit"
          variant="ghost"
          aria-label="Next"
          disabled={p.disabled || month() >= limits()[1].slice(0, 7)}
          onClick={() => point(bounded(shift(cursor(), 1, true)))}
        >
          <Icon icon={next} size="1.375em" />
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
        <div role="row" class={f.row}>
          {days()
            .slice(0, 7)
            .map((day) => (
              <span role="columnheader" class={f.caption}>
                {weekday().format(dateOf(day))}
              </span>
            ))}
        </div>
        <Show when={month()} keyed>
          {(visibleMonth) => (
            <div role="rowgroup" class={motion.fade}>
              <For each={[0, 1, 2, 3, 4, 5]}>
                {(week) => (
                  <div role="row" class={f.row}>
                    <For each={days().slice(week * 7, week * 7 + 7)}>
                      {(day) => (
                        <button
                          type="button"
                          role="gridcell"
                          class={f.day}
                          data-outside={!day.startsWith(visibleMonth) ? '' : undefined}
                          data-span={span(day)}
                          aria-label={full().format(dateOf(day))}
                          aria-current={day === today ? 'date' : undefined}
                          aria-selected={aria(selected(day))}
                          disabled={p.disabled}
                          aria-disabled={aria(disabled(day))}
                          tabindex={day === cursor() ? 0 : -1}
                          onKeyDown={(e) => key(e, day)}
                          onClick={() => choose(day)}
                        >
                          <span>{Number(day.slice(-2))}</span>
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
export type DatePickerProps = DateFieldProps & Pick<CalendarProps, 'weekStartsOn' | 'isDateDisabled'>;
export type TimePickerProps = TimeFieldProps & {
  interval?: number;
  isTimeDisabled?: (time: string) => boolean;
};
export type DateTimePickerProps = TimePickerProps &
  Pick<CalendarProps, 'weekStartsOn' | 'isDateDisabled'> & { timeZone?: string };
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
    const combined = p.kind === 'datetime-local';
    const label = () => p.label + (p.range ? (index ? ' end' : ' start') : '');
    const zone = () => (combined ? (p.timeZone ?? 'local') : undefined);
    const day = () => value().split('T')[0];
    const time = () => (p.kind === 'time' ? value() : (value().split('T')[1] ?? ''));
    const [draft, mark] = createSignal('');
    const [issue, error] = createSignal('');
    const [touched, visit] = createSignal(false);
    let input: HTMLInputElement;
    function date() {
      const current = draft() || day() || iso(new Date());
      const from = min()?.slice(0, 10),
        to = max()?.slice(0, 10);
      return from && current < from ? from : to && current > to ? to : current;
    }
    function validate() {
      const unavailable =
        !!value() &&
        ((p.kind !== 'time' && p.isDateDisabled?.(day())) ||
          (p.kind !== 'date' && p.isTimeDisabled?.(time())));
      input.setCustomValidity(unavailable ? label() + ' is unavailable.' : '');
      error(touched() ? input.validationMessage : '');
    }
    createEffect(
      () => [
        value(),
        min(),
        max(),
        touched(),
        p.disabled,
        p.required,
        p.step,
        p.isDateDisabled,
        p.isTimeDisabled,
      ],
      validate,
    );
    function update(text: string) {
      set(p.range ? (index ? [pair(v())[0], text] : [text, pair(v())[1]]) : text);
    }
    function choose(text: string) {
      update(text);
      visit(true);
      show(false);
      anchor()?.focus({ preventScroll: true });
    }
    function togglePicker() {
      mark('');
      show(!open());
    }
    function candidate(t: string) {
      return combined ? date() + 'T' + t : t;
    }
    function available(t: string) {
      const x = candidate(t);
      if (
        (min() && x < min()!) ||
        (max() && x > max()!) ||
        p.isTimeDisabled?.(t) ||
        (combined && p.isDateDisabled?.(date()))
      )
        return false;
      if (!p.step || p.step <= 0) return true;
      const seconds = (v: string) => Date.parse((combined ? v : '1970-01-01T' + v) + 'Z') / 1000;
      return (seconds(x) - (min() ? seconds(min()!) : 0)) % p.step === 0;
    }
    const times = createMemo(() => {
      if (!p.picker || p.kind === 'date' || !open()) return [];
      const interval = Math.max(1, Math.floor(p.interval ?? 30));
      const values = Array.from(
        { length: Math.ceil(1440 / interval) },
        (_, i) => part(Math.floor((i * interval) / 60)) + ':' + part((i * interval) % 60),
      );
      const exact = time();
      if (/^\d\d:\d\d$/.test(exact) && !values.includes(exact)) values.push(exact);
      return values
        .filter((t) => combined || t === exact || ((!p.min || t >= p.min) && (!p.max || t <= p.max)))
        .sort();
    });
    const active = createMemo(
      () => times().find((t) => t >= time() && available(t)) ?? times().find(available),
    );
    const format = createMemo(
      () =>
        new Intl.DateTimeFormat(p.locale ?? 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
    );
    const month = () => Number(day().slice(0, 4)) || new Date().getUTCFullYear();
    function target() {
      // The native popover is in the top layer now, so the scrollport has a size.
      centerSlot();
      const panel = input.ownerDocument.getElementById(id);
      return (
        panel?.querySelector<HTMLElement>(
          '[role=gridcell][tabindex="0"],[role=option][tabindex="0"],[aria-pressed=true]',
        ) ??
        panel?.querySelector<HTMLElement>('button:not(:disabled)') ??
        undefined
      );
    }
    createEffect(() => open() && active(), centerSlot);
    function centerSlot() {
      if (!open() || !active()) return;
      const list = input.ownerDocument.getElementById(id)?.querySelector<HTMLElement>('[role=listbox]');
      const slot = list?.querySelector<HTMLElement>('[tabindex="0"]');
      if (!slot || !list) return;
      const a = slot.getBoundingClientRect(),
        b = list.getBoundingClientRect();
      list.scrollTop += a.y - b.y - (b.height - a.height) / 2;
      list.scrollLeft += a.x - b.x - (b.width - a.width) / 2;
    }
    function navigate(e: KeyboardEvent & { currentTarget: HTMLDivElement }) {
      const slots = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'));
      const pos = slots.indexOf(e.target as HTMLButtonElement);
      if (pos < 0) return;
      const sign = rtl(e.currentTarget) ? -1 : 1;
      const delta: Record<string, number> = {
        ArrowDown: 1,
        ArrowUp: -1,
        ArrowRight: sign,
        ArrowLeft: -sign,
        Home: -pos,
        End: slots.length - pos - 1,
      };
      if (!Object.hasOwn(delta, e.key)) return;
      e.preventDefault();
      const item = slots[pos + delta[e.key]];
      if (item) {
        slots[pos].tabIndex = -1;
        item.tabIndex = 0;
        item.focus({ preventScroll: true });
        item.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
    return (
      <div
        class={f.field}
        data-time={p.kind === 'time' ? '' : undefined}
        data-combined={combined ? '' : undefined}
      >
        <div class={f.captionRow}>
          <label for={id + '-input'} class={f.label}>
            {label()}
          </label>
          {zone() && (
            <span id={id + '-zone'} class={f.zone}>
              {zone()}
            </span>
          )}
        </div>
        <div class={f.control}>
          <input
            ref={(el) => {
              input = el;
            }}
            id={id + '-input'}
            type={type()}
            name={p.name}
            class={f.segment}
            data-picker={p.picker ? '' : undefined}
            lang={p.locale}
            required={p.required}
            disabled={p.disabled}
            aria-invalid={issue() ? 'true' : undefined}
            aria-describedby={
              [zone() && id + '-zone', issue() && id + '-issue'].filter(Boolean).join(' ') || undefined
            }
            value={value()}
            min={min() ?? (type() === 'number' ? 1 : undefined)}
            max={max() ?? (type() === 'number' ? 9999 : undefined)}
            step={p.step}
            onBlur={() => {
              visit(true);
              validate();
            }}
            onInvalid={() => {
              visit(true);
              validate();
            }}
            onKeyDown={(e) => {
              if (p.picker && e.altKey && e.key === 'ArrowDown') {
                e.preventDefault();
                togglePicker();
              }
            }}
            onInput={(e) => {
              update(e.currentTarget.value);
              if (p.value !== undefined) reconcileInput(e.currentTarget, value);
            }}
          />
          {p.picker && (
            <>
              <Button
                ref={ref}
                variant="ghost"
                padding="custom"
                class={f.trigger}
                disabled={p.disabled}
                aria-haspopup="dialog"
                aria-controls={id}
                aria-expanded={aria(open() && !p.disabled)}
                aria-label={'Choose ' + label()}
                onClick={togglePicker}
              >
                <Icon icon={p.kind === 'time' ? clock : calendarIcon} size="1.25em" />
              </Button>
              <Floating
                anchor={anchor()}
                open={open() && !p.disabled}
                id={id}
                role="dialog"
                label={label() + ' picker'}
                focus={target}
                class={combined ? f.combined : p.kind === 'time' ? f.timePopup : f.popup}
                placement="bottom-end"
                close={() => show(false)}
              >
                <div class={f.layout}>
                  {p.kind !== 'time' &&
                    (p.granularity === 'year' || p.granularity === 'month' ? (
                      <PeriodPicker
                        year={month()}
                        months={p.granularity === 'month'}
                        min={min()}
                        max={max()}
                        choose={choose}
                        value={value()}
                        locale={p.locale}
                      />
                    ) : (
                      <Month
                        label={label()}
                        locale={p.locale}
                        value={combined ? date() : day()}
                        weekStartsOn={p.weekStartsOn}
                        isDateDisabled={p.isDateDisabled}
                        min={min()?.slice(0, 10)}
                        max={max()?.slice(0, 10)}
                        commit={(x) => {
                          if (combined) mark(x);
                          else choose(x);
                        }}
                      />
                    ))}
                  {p.kind !== 'date' && (
                    <div class={f.slots} role="listbox" aria-label={zone() ?? label()} onKeyDown={navigate}>
                      <For each={times()}>
                        {(t) => (
                          <button
                            class={f.slot}
                            role="option"
                            type="button"
                            disabled={!available(t)}
                            aria-selected={aria(time() === t && (!combined || day() === date()))}
                            tabindex={active() === t ? 0 : -1}
                            onClick={() => choose(candidate(t))}
                          >
                            <bdi>{format().format(new Date('1970-01-01T' + t + 'Z'))}</bdi>
                            <Icon icon={check} size="1.125em" />
                          </button>
                        )}
                      </For>
                    </div>
                  )}
                </div>
              </Floating>
            </>
          )}
        </div>
        {issue() && (
          <span role="alert" id={id + '-issue'} class={s.error}>
            {issue()}
          </span>
        )}
      </div>
    );
  }
  return (
    <div class={f.inputs}>
      {field(0)}
      {p.range && field(1)}
    </div>
  );
}
function PeriodPicker(p: {
  year: number;
  months: boolean;
  locale?: string;
  value: string;
  choose: (value: string) => void;
  min?: string;
  max?: string;
}) {
  const [year, set] = createSignal(p.year),
    step = p.months ? 1 : 12;
  return (
    <div class={s.stack}>
      <div class={f.header}>
        <Button
          aria-label="Previous"
          variant="ghost"
          padding="fit"
          disabled={year() <= 1}
          onClick={() => set(Math.max(1, year() - step))}
        >
          <Icon icon={prev} size="1.375em" />
        </Button>
        {year()}
        <Button
          aria-label="Next"
          variant="ghost"
          padding="fit"
          disabled={year() >= 9999}
          onClick={() => set(Math.min(9999, year() + step))}
        >
          <Icon icon={next} size="1.375em" />
        </Button>
      </div>
      <div class={s.grid} style={{ 'grid-template-columns': 'repeat(3,1fr)' }}>
        {Array.from({ length: 12 }, (_, i) =>
          p.months
            ? String(year()).padStart(4, '0') + '-' + part(i + 1)
            : String(Math.max(1, Math.min(9988, year() - 5)) + i).padStart(4, '0'),
        ).map((x) => (
          <Button
            variant={p.value === x ? 'primary' : 'ghost'}
            aria-pressed={aria(p.value === x)}
            disabled={(!!p.min && x < p.min) || (!!p.max && x > p.max)}
            onClick={() => p.choose(x)}
          >
            {p.months
              ? new Intl.DateTimeFormat(p.locale ?? 'en-US', { month: 'short', timeZone: 'UTC' }).format(
                  dateOf(x + '-01'),
                )
              : x}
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
