import { createEffect } from 'solid-js';
import { allowed, ease } from './motion.css.js';

// Some engines position the CSS anchor correctly but snap to its new bounds.
// Only measure the buttons if the browser didn't start the marker transition.
export function choiceMotion(value: () => unknown) {
  let group: HTMLElement;
  let active: HTMLElement | null;
  createEffect(value, () => {
    const before = active;
    active = group.querySelector<HTMLElement>(
      ':scope > button:is([aria-selected=true],[aria-checked=true],[aria-pressed=true],[aria-current]), :scope > li > button[aria-current], :scope > a[aria-current]',
    );
    if (!active || !before?.isConnected || before === active) return;
    const preference = matchMedia(allowed);
    if (!preference.matches || getComputedStyle(group, '::after').position !== 'absolute') return;
    if (
      group
        .getAnimations({ subtree: true })
        .some(
          (a) =>
            a.effect instanceof KeyframeEffect &&
            a.effect.target === group &&
            a.effect.pseudoElement === '::after',
        )
    )
      return;
    const start = before.getBoundingClientRect(),
      end = active.getBoundingClientRect();
    if (!start.width || !start.height || !end.width || !end.height) return;
    const dx = start.left - end.left,
      dy = start.top - end.top;
    if (!dx && !dy && start.width === end.width && start.height === end.height) return;
    const animation = group.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(${start.width / end.width}, ${start.height / end.height})`,
        },
        { transform: 'none' },
      ],
      { pseudoElement: '::after', duration: 200, easing: ease },
    );
    const cancel = () => animation.cancel();
    const detach = () => preference.removeEventListener('change', cancel);
    preference.addEventListener('change', cancel);
    animation.onfinish = detach;
    return () => {
      detach();
      cancel();
    };
  });
  return (element: HTMLElement) => {
    group = element;
  };
}
