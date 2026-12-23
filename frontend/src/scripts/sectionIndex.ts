/**
 * @file sectionIndex.ts
 * @description Fixed 01–06 section index on the right edge. Highlights the section
 * crossing the middle of the viewport and smooth-scrolls (via Lenis) on click.
 * Hidden below 900px. Styles live in main.css.
 * @module frontend/scripts
 */

import type Lenis from 'lenis';

const SECTIONS: { id: string; num: string; label: string }[] = [
  { id: 'intro-section', num: '01', label: 'About' },
  { id: 'experience-section', num: '02', label: 'Experience' },
  { id: 'projects-section', num: '03', label: 'Projects' },
  { id: 'exploring-section', num: '04', label: 'Exploring' },
  { id: 'recognition-section', num: '05', label: 'Recognition' },
  { id: 'contact-section', num: '06', label: 'Contact' }
];

export function initSectionIndex(lenis: Lenis): void {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.createElement('nav');
  nav.className = 'section-index';
  nav.setAttribute('aria-label', 'Section index');

  const list = document.createElement('ol');
  const links = new Map<string, HTMLAnchorElement>();

  for (const s of SECTIONS) {
    const target = document.getElementById(s.id);
    if (!target) continue;

    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'section-index-link';
    a.href = `#${s.id}`;
    a.setAttribute('aria-label', `${s.num} ${s.label}`);
    a.innerHTML = `<span class="section-index-label">${s.label}</span><span class="section-index-num">${s.num}</span><span class="section-index-tick" aria-hidden="true"></span>`;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -8, immediate: calm });
    });

    li.appendChild(a);
    list.appendChild(li);
    links.set(s.id, a);
  }

  nav.appendChild(list);
  document.body.appendChild(nav);

  // Active section = the one crossing a thin band in the middle of the viewport
  const setActive = (id: string | null): void => {
    links.forEach((a, key) => {
      const on = key === id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    nav.classList.toggle('is-visible', id !== null);
  };

  const visible = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      // Pick the earliest section in page order that is in the band
      const active = SECTIONS.find((s) => visible.has(s.id));
      setActive(active ? active.id : null);
    },
    { rootMargin: '-48% 0px -48% 0px' }
  );

  SECTIONS.forEach((s) => {
    const el = document.getElementById(s.id);
    if (el) observer.observe(el);
  });
}
