import { ExploringAutomataEngine } from './canvas/exploringAutomata';
import { observeVisibility } from './visibility';

export interface ExploringItem {
  id: string;
  title: string;
  status: 'researching' | 'building' | 'active';
  description: string;
  svgIcon: string;
}

export const EXPLORING_ITEMS: ExploringItem[] = [
  {
    id: 'circuit-discovery',
    title: 'Circuit discovery in a tiny transformer',
    status: 'researching',
    description: "Training a small transformer to 'grok' (a + b) mod 113, then reverse-engineering the circuit it actually learned, using TransformerLens.",
    // Specimen 1: Modular-arithmetic clock face (circle with tick marks & radial nodes for mod 113)
    svgIcon: `
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="18" cy="18" r="13" stroke-dasharray="2 2" />
        <circle cx="18" cy="5" r="1.5" fill="currentColor" />
        <circle cx="29.26" cy="11.5" r="1.5" fill="currentColor" />
        <circle cx="29.26" cy="24.5" r="1.5" fill="currentColor" />
        <circle cx="18" cy="31" r="1.5" fill="currentColor" />
        <circle cx="6.74" cy="24.5" r="1.5" fill="currentColor" />
        <circle cx="6.74" cy="11.5" r="1.5" fill="currentColor" />
        <path d="M18 18 L18 5 M18 18 L29.26 11.5 M18 18 L6.74 24.5" stroke-opacity="0.6" />
        <circle cx="18" cy="18" r="2" fill="currentColor" />
      </svg>
    `
  },
  {
    id: 'research-agent',
    title: 'An autonomous ML research agent',
    status: 'building',
    description: 'An agent harness that turns a Kaggle competition into structured, evidence-driven experimentation — reproducible baselines, hypothesis-driven improvements, ensembles under a compute budget. First target: Kaggle Playground Series S6E7.',
    // Specimen 2: Single-line looping arrow / iterative refresh cycle icon
    svgIcon: `
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 18 7 C 24.075 7 29 11.925 29 18 C 29 24.075 24.075 29 18 29 C 13.2 29 9.1 25.9 7.6 21.5" />
        <path d="M 7.6 21.5 L 5 25 M 7.6 21.5 L 12 23" />
        <path d="M 18 7 C 14.5 7 11.4 8.6 9.4 11.2" />
        <circle cx="18" cy="18" r="3" stroke-dasharray="1.5 1.5" />
      </svg>
    `
  },
  {
    id: 'esa-unlearning',
    title: 'ESA machine unlearning challenge',
    status: 'active',
    description: "Competing in a Kaggle challenge on 'neural debris removal' — running pruning, masked-loss, and real astronomical streak data experiments to de-poison a RetinaNet detector.",
    // Specimen 3: Satellite silhouette with solar arrays & scattered angular debris fragments
    svgIcon: `
      <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
        <!-- Central Satellite Body & Wings -->
        <rect x="14" y="14" width="8" height="8" rx="1" />
        <path d="M6 18 L14 18 M22 18 L30 18" />
        <path d="M6 15 L6 21 M30 15 L30 21" />
        <!-- Debris fragments -->
        <path d="M9 8 L11 7 L10 10 Z" fill="currentColor" fill-opacity="0.4" />
        <path d="M26 9 L28 10 L25 12 Z" fill="currentColor" fill-opacity="0.4" />
        <path d="M24 26 L27 27 L25 29 Z" fill="currentColor" fill-opacity="0.4" />
        <circle cx="10" cy="27" r="1" fill="currentColor" />
      </svg>
    `
  }
];

export function initExploringSection(): void {
  const section = document.getElementById('exploring-section');
  if (!section) return;

  // Clear & Build DOM Structure
  section.innerHTML = '';

  // Background Canvas: Cellular Automata Grid
  const canvas = document.createElement('canvas');
  canvas.id = 'exploring-canvas';
  canvas.className = 'exploring-canvas';
  section.appendChild(canvas);

  const engine = new ExploringAutomataEngine(canvas);

  const handleResize = () => {
    engine.resize(section.clientWidth, section.clientHeight);
  };
  window.addEventListener('resize', handleResize);
  handleResize();

  // Animation loop, paused while the section is off-screen
  let visible = true;
  let rafId = 0;
  function animLoop(time: number) {
    engine.render(time);
    rafId = visible ? requestAnimationFrame(animLoop) : 0;
  }
  rafId = requestAnimationFrame(animLoop);
  observeVisibility(section, (v) => {
    visible = v;
    if (v && !rafId) rafId = requestAnimationFrame(animLoop);
  });

  const container = document.createElement('div');
  container.className = 'exploring-container';

  // Header Row
  const headerRow = document.createElement('div');
  headerRow.className = 'section-header-row';
  headerRow.innerHTML = `
    <span class="section-header-tag">[ 04 // CURRENTLY EXPLORING ]</span>
    <div class="section-header-line"></div>
  `;
  container.appendChild(headerRow);

  // Vertical List Container
  const list = document.createElement('div');
  list.className = 'exploring-list';

  EXPLORING_ITEMS.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'exploring-row';
    row.setAttribute('data-id', item.id);

    const isActive = item.status === 'active';

    row.innerHTML = `
      <!-- Left Status Block -->
      <div class="exploring-status-block">
        <span class="exploring-status-dot ${isActive ? 'is-active' : ''}"></span>
        <span class="exploring-status-label">${item.status}</span>
      </div>

      <!-- Specimen Icon Box -->
      <div class="exploring-icon-box" title="${item.title}">
        ${item.svgIcon}
      </div>

      <!-- Content Column (Title & Description) -->
      <div class="exploring-content">
        <h3 class="exploring-title">${item.title}</h3>
        <p class="exploring-desc">${item.description}</p>
      </div>
    `;

    list.appendChild(row);
  });

  container.appendChild(list);
  section.appendChild(container);

  // One-time Entrance Animation via IntersectionObserver (~0.25 threshold, unobserve after firing)
  const rows = section.querySelectorAll('.exploring-row');

  // Check prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    rows.forEach((r) => r.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          rows.forEach((r, idx) => {
            setTimeout(() => {
              r.classList.add('is-visible');
            }, idx * 120);
          });
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(section);
}
