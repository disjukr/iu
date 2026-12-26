import { createEffect, createSignal, onSettled } from 'solid-js';

/** Retain non-interactive content only while its own exit transition is running. */
export function presence(visible: () => boolean, element: () => HTMLElement | undefined) {
  const [retained, retain] = createSignal(false);
  createEffect(visible, (show) => {
    if (show) {
      retain(true);
      return;
    }
    let cancelled = false;
    onSettled(() => {
      if (cancelled) return;
      const transitions = element()
        ?.getAnimations()
        .filter(
          (animation) =>
            'transitionProperty' in animation &&
            (animation.transitionProperty === 'opacity' || animation.transitionProperty === 'translate'),
        );
      if (!transitions?.length) {
        retain(false);
        return;
      }
      void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
        if (!cancelled) retain(false);
      });
    });
    return () => {
      cancelled = true;
    };
  });
  return () => visible() || retained();
}
