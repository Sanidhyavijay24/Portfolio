/**
 * @file visibility.ts
 * @description Tiny helpers that keep animation loops cheap: stop them off-screen, slow them on phones.
 * @module frontend/scripts
 */

const phone = window.matchMedia('(max-width: 768px)');

export const isPhone = (): boolean => phone.matches;

/**
 * Phones draw the ambient canvases about 30 times a second to save battery. Returns how many
 * 60fps steps to advance by, or 0 to skip this frame.
 */
export function ambientSteps(now: number, last: number): number {
  if (!phone.matches) return 1;
  return now - last < 30 ? 0 : 2;
}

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
