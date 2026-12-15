/**
 * @file visibility.ts
 * @description Tiny helper so animation loops can stop while their section is off-screen.
 * @module frontend/scripts
 */

/**
 * Calls `onChange(true|false)` whenever `el` enters or leaves the viewport
 * (with a small margin so loops are already running when the section scrolls in).
 */
export function observeVisibility(el: Element, onChange: (visible: boolean) => void): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) onChange(entry.isIntersecting);
    },
    { rootMargin: '150px 0px' }
  );
  observer.observe(el);
}
