import { createEffect } from 'solid-js';

/** Read available space in em so keyboard layout also follows font scaling. */
export function observeWidth(element: () => HTMLElement | undefined, change: (em: number) => void) {
  createEffect(element, (node) => {
    if (!node) return;
    let frame = 0,
      last = -1;
    const measure = () => {
      const css = getComputedStyle(node);
      const width =
        (node.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight)) /
        parseFloat(css.fontSize);
      if (width > 0 && width !== last) {
        last = width;
        change(width);
      }
    };
    measure();
    // Reflow can change the same element's height. Read the latest size
    // outside the observer callback, even during a fast resize.
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  });
}
