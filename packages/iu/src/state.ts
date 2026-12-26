import { createSignal, onSettled, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';
/** Inherit the surrounding density when omitted. */
export type Density = 'normal' | 'compact';
export type Box = {
  id?: string;
  class?: JSX.ClassValue;
  dir?: 'rtl' | 'ltr' | 'auto';
  children?: JSX.Element;
};
export type ValueProps<T> = {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
  disabled?: boolean;
};
export type OpenProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
};
export type Option = { value: string; label: string; disabled?: boolean; icon?: JSX.Element };
export type Action = {
  label: string;
  disabled?: boolean;
  onSelect: () => void;
  icon?: JSX.Element;
  /** A key combination in aria-keyshortcuts format, active while this list is open. */
  shortcut?: string;
  /** Start a new group in a menu. Ignored on the first action. */
  separatorBefore?: boolean;
  danger?: boolean;
};
export function state<T>(p: ValueProps<T>, initial: T) {
  // Defaults seed uncontrolled state once, even when supplied by a reactive spread.
  const start = untrack(() => p.defaultValue);
  const [local, set] = createSignal<T>(() => start === undefined ? initial : start);
  const value = () => (p.value === undefined ? local() : p.value);
  function change(next: T) {
    if (p.disabled || Object.is(next, value())) return;
    if (p.value === undefined) set(() => next);
    p.onValueChange?.(next);
  }
  return [value, change] as const;
}
export function disclosure(p: OpenProps) {
  return state<boolean>(
    {
      get value() {
        return p.open;
      },
      get defaultValue() {
        return p.defaultOpen;
      },
      get disabled() {
        return p.disabled;
      },
      onValueChange: (v) => p.onOpenChange?.(v),
    },
    false,
  );
}
export function toggle<T>(values: readonly T[], v: T) {
  return values.includes(v) ? values.filter((x) => x !== v) : [...values, v];
}
export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
export const rtl = (el: Element) => getComputedStyle(el).direction === 'rtl';
export function move(
  e: KeyboardEvent,
  root: HTMLElement,
  selector: string,
  axis: 'x' | 'y' | 'both' = 'both',
  activate = false,
) {
  const items = Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => !el.matches(':disabled,[aria-disabled=true]') && el.getClientRects().length,
  );
  const i = items.indexOf(e.target as HTMLElement);
  if (i < 0) return;
  let next = i;
  const sign = rtl(root) ? -1 : 1;
  if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = items.length - 1;
  else if (axis !== 'x' && e.key === 'ArrowDown') next++;
  else if (axis !== 'x' && e.key === 'ArrowUp') next--;
  else if (axis !== 'y' && e.key === 'ArrowLeft') next -= sign;
  else if (axis !== 'y' && e.key === 'ArrowRight') next += sign;
  else return;
  e.preventDefault();
  const target = items[(next + items.length) % items.length];
  target.focus();
  if (activate) target.click();
}
export function focusAfter(get: () => HTMLElement | null | undefined) {
  onSettled(() => {
    get()?.focus();
  });
}

export const aria = (v: unknown) => (v ? ('true' as const) : ('false' as const));

// Browsers mutate form controls before firing input. If a controlled owner
// declines a change, no reactive update will run to undo that mutation.
export function reconcileInput(
  element: HTMLInputElement | HTMLTextAreaElement,
  read: () => string | number | null,
) {
  onSettled(() => {
    const value = String(read() ?? '');
    if (element.isConnected && element.value !== value) element.value = value;
  });
}
