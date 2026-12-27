import { createEffect, createMemo, createSignal, onSettled, Show, untrack } from 'solid-js';
import type { JSX } from '@solidjs/web';

export type PresenceOptions = {
  /** Maximum expected exit time in milliseconds, before a short scheduling allowance. */
  exitDuration?: number;
  onExitComplete?: () => void;
};
export type PresenceBindings = {
  readonly open: boolean;
  ref: (element: HTMLElement) => void;
};
type Present<T> = Exclude<T, false | null | undefined | 0 | ''>;

// Only observe the surface. Descendant spinners, caret animations and unrelated
// hover effects must never own its lifetime.
function waitForExit(node: HTMLElement | undefined, limit: number | undefined, done: () => void) {
  const view = node?.ownerDocument.defaultView;
  const reduced = view?.matchMedia('(prefers-reduced-motion: reduce)');
  if (!node?.isConnected || !view || !reduced || reduced.matches || limit === 0) {
    done();
    return;
  }
  const animations: Animation[] = [];
  let duration = 0;
  for (const a of node.getAnimations?.() ?? []) {
    if (a.playState === 'finished' || a.playState === 'idle') continue;
    if ('transitionProperty' in a && /^(?:.*color|box-shadow)$/.test(String(a.transitionProperty))) continue;
    const end = Number(a.effect?.getComputedTiming().endTime);
    if (!Number.isFinite(end)) continue;
    const time = Number(a.currentTime ?? 0);
    const left = a.playbackRate < 0 ? time : end - time;
    duration = Math.max(duration, left / (Math.abs(a.playbackRate) || 1));
    animations.push(a);
  }
  if (!animations.length) {
    done();
    return;
  }
  // A paused timeline or a missing completion signal cannot retain the owner forever.
  const timeout = Math.min(5000, Math.max(0, limit ?? duration) + 80);
  let live = true;
  const cancel = () => {
    live = false;
    view.clearTimeout(timer);
    reduced.removeEventListener('change', finish);
  };
  const finish = () => {
    if (!live) return;
    cancel();
    done();
  };
  const timer = view.setTimeout(finish, timeout);
  reduced.addEventListener('change', finish);
  void Promise.allSettled(animations.map((a) => a.finished)).then(finish);
  return cancel;
}

/** Keep the last truthy value until the surface exits. Register the animated root with ref. */
export function createPresence<T>(when: () => T, options: PresenceOptions = {}) {
  const [retained, retain] = createSignal<Present<T> | undefined>();
  // Switching between falsy sentinels during exit must not cancel the wait.
  const current = createMemo(() => (when() || undefined) as Present<T> | undefined);
  const value = createMemo(() => current() ?? retained());
  const mounted = () => !!value();
  const open = () => !!current();
  const state = () => (open() ? 'present' : mounted() ? 'exiting' : 'unmounted');
  // The target may be a permanent dialog shell or a removable child.
  let element: WeakRef<HTMLElement> | undefined;
  const ref = (node: HTMLElement) => {
    element = new WeakRef(node);
  };
  createEffect(current, (next, previous) => {
    if (next) {
      retain(() => next);
      return;
    }
    if (!previous) return;
    let cancel: (() => void) | undefined;
    let disposed = false;
    onSettled(() => {
      if (disposed || open()) return;
      cancel = waitForExit(
        element?.deref(),
        untrack(() => options.exitDuration),
        () => {
          if (disposed || open()) return;
          retain(undefined);
          onSettled(() => {
            if (!disposed && !open()) untrack(() => options.onExitComplete?.());
          });
        },
      );
    });
    return () => {
      disposed = true;
      cancel?.();
    };
  });
  return { open, mounted, value, state, ref };
}

export type PresenceProps<T> = PresenceOptions & {
  when: T;
  children: (value: Present<T>, bindings: PresenceBindings) => JSX.Element;
};

/** A keyed, wrapper-free boundary. Spread bindings onto a Dialog, or use ref and open separately. */
export function Presence<T>(p: PresenceProps<T>) {
  const presence = createPresence(() => p.when, p);
  const bindings = {
    get open() {
      return presence.open();
    },
    ref: presence.ref,
  };
  return (
    <Show when={presence.value()} keyed>
      {(value) => p.children(value, bindings)}
    </Show>
  );
}
