/**
 * @file animation.ts
 * @description Manages Lenis smooth scroll, GSAP animations, magnetic hover effects & dynamic interactions
 */

import Lenis from 'lenis';
import gsap from 'gsap';

export function initAnimations(): Lenis {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Initialize Lenis Smooth Scroll
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !calm
  });

  function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // 2. Smooth Scroll for Nav Links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = anchor.getAttribute('href');
      if (targetId) {
        const elem = document.querySelector(targetId);
        if (elem) {
          lenis.scrollTo(elem as HTMLElement, { immediate: calm });
        }
      }
    });
  });

  if (calm) return lenis;

  // 3. Header Intro Stagger Animation with GSAP
  gsap.from('.brand-icon-box', {
    scale: 0,
    rotate: -45,
    duration: 0.8,
    ease: 'back.out(1.7)',
    delay: 0.1
  });

  gsap.from('.brand-name', {
    y: 40,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.2
  });

  gsap.from('.brand-sub-row', {
    scaleX: 0,
    transformOrigin: 'left center',
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.4
  });

  gsap.from('.brand-desc-block', {
    x: 30,
    opacity: 0,
    duration: 0.8,
    ease: 'power3.out',
    delay: 0.5
  });

  // Formula cards come into focus once the hero canvas has started drawing in.
  // Only opacity and filter are tweened, since the cards' CSS transition owns transform.
  gsap.from('.formula-card', {
    opacity: 0,
    filter: 'blur(6px)',
    duration: 0.9,
    ease: 'power2.out',
    stagger: 0.12,
    delay: 0.7,
    clearProps: 'filter'
  });

  // 4. Formula Interactive Hover Ripple
  document.querySelectorAll('.formula-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      gsap.to(card, { scale: 1.08, duration: 0.3, ease: 'power2.out' });
    });
    card.addEventListener('mouseleave', () => {
      gsap.to(card, { scale: 1.0, duration: 0.3, ease: 'power2.out' });
    });
  });

  return lenis;
}
