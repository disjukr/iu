import { createEffect, createSignal } from 'solid-js';
import { root, unroot } from './root.css.js';
import { coarsePointer, rowEm, rowHeights, touchHeights } from './rowHeight.js';

// Portals and virtual rows need the same boundary as the stylesheet.
export function isCompact(node: Element) {
  return node.closest(`.${root}, .${unroot}, [data-density="normal"], [data-density="compact"]`)
    ?.getAttribute('data-density') === 'compact';
}

export function observeCompact(element: () => HTMLElement | undefined) {
  const [compact, set] = createSignal(false);
  createEffect(element, (node) => {
    if (!node) return;
    const update = () => set(isCompact(node));
    const observer = new MutationObserver(update);
    for (let el: HTMLElement | null = node; el; el = el.parentElement) {
      observer.observe(el, { attributes: true, attributeFilter: ['data-density', 'class'] });
      if (el.classList.contains(root) || el.classList.contains(unroot)) break;
    }
    update();
    return () => observer.disconnect();
  });
  return compact;
}

// A virtual list needs numeric offsets for its initial render and scroll anchoring.
export function observeRowHeights(element: () => HTMLElement | undefined) {
  const [heights, set] = createSignal<{ normal: number; compact: number }>(rowHeights);
  createEffect(element, (node) => {
    if (!node) return;
    const query = node.ownerDocument.defaultView!.matchMedia(coarsePointer);
    const update = () => {
      const base = query.matches ? touchHeights : rowHeights;
      const fontSize = parseFloat(getComputedStyle(node).fontSize);
      set({
        normal: Math.max(base.normal, rowEm.normal * fontSize),
        compact: Math.max(base.compact, rowEm.compact * fontSize),
      });
    };
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  });
  return heights;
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
