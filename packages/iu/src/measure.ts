import { createEffect, createSignal } from 'solid-js';
import { root, unroot } from './root.css.js';

// Portals and controls need the same boundary as the stylesheet.
export function isCompact(node: Element) {
  const boundary = node.closest(`.${root}, .${unroot}, [data-density="normal"], [data-density="compact"]`);
  if (!boundary) return false;
  return boundary.hasAttribute('data-density')
    ? boundary.getAttribute('data-density') === 'compact'
    : boundary.classList.contains(root);
}

function watchDensity(node: HTMLElement, update: () => void) {
  const observer = new MutationObserver(update);
  for (let el: HTMLElement | null = node; el; el = el.parentElement) {
    observer.observe(el, { attributes: true, attributeFilter: ['data-density', 'class'] });
    if (el.classList.contains(root) || el.classList.contains(unroot)) break;
  }
  update();
  return () => observer.disconnect();
}

export function observeCompact(element: () => HTMLElement | undefined) {
  const [compact, set] = createSignal(true);
  createEffect(element, (node) => {
    if (node) return watchDensity(node, () => set(isCompact(node)));
  });
  return compact;
}

// Read the same CSS length as other controls. ResizeObserver follows density,
// font scaling and changes to the primary pointer, including inherited styles.
export function observeRowHeight(element: () => HTMLElement | undefined) {
  const [height, set] = createSignal<number>();
  createEffect(element, (node) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.height > 0) set(entry.contentRect.height);
    });
    observer.observe(node);
    // A new scroll position can arrive before the next resize delivery.
    const stop = watchDensity(node, () => {
      const px = parseFloat(getComputedStyle(node).height);
      if (px > 0) set(px);
    });
    return () => {
      observer.disconnect();
      stop();
    };
  });
  return height;
}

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
