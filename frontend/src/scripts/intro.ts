/**
 * @file intro.ts
 * @description Orchestrates the intro section: dissolve transition from hero,
 * two-column DOM text reveal (left) + sketch panel (right),
 * and auto-cycling hover sketch interactions.
 * @module frontend/scripts
 */

import { IntroDissolveEngine } from './canvas/introDissolve';
import { IntroSketchManager } from './canvas/introSketches';
import { createSectionHeader } from './sectionHeader';
import { observeVisibility } from './visibility';

// ─── Constants ──────────────────────────────────────────────────────

// NOTE: keep in sync with INTRO_TEXT_P1 / INTRO_TEXT_P2 in canvas/introDissolve.ts
const INTRO_P1 = `I'm a final-year Computer Science (Data Science) student at Manipal University Jaipur, and an AI Engineer Intern at Review.Ai since February 2026. Most days I'm making LLM features faster, building evaluation pipelines, and tuning RAG systems until the numbers actually move.`;

const INTRO_P2_BEFORE_SQLD = `Outside work, I tend to disappear down engineering rabbit holes. Most recently I built `;
const INTRO_SQLD = `SQL Doctor`;
const INTRO_P2_BEFORE_PINN = `, a PostgreSQL optimizer whose LLM suggestions have to survive a deterministic verifier. I've also built a `;
const INTRO_PINN = `physics-informed neural network`;
const INTRO_P2_AFTER_PINN_BEFORE_AIRFOIL = ` to simulate urban wind flow, worked on `;
const INTRO_AIRFOIL = `reverse-designing airfoils`;
const INTRO_P2_AFTER_AIRFOIL_BEFORE_PG = ` from target aerodynamic performance, written a `;
const INTRO_PG = `PostgreSQL extension`;
const INTRO_P2_AFTER_PG_BEFORE_TRACER = ` because I wanted better history tracking, and built a `;
const INTRO_TRACER = `tracer for LLM agents`;
const INTRO_P2_AFTER_TRACER = ` after getting tired of debugging them blind. I like projects that sit somewhere between machine learning, systems, and 'this would be fun to see if it actually works.'`;

// ─── DOM Builder ────────────────────────────────────────────────────

/**
 * Build the two-column intro layout:
 *   Left column: section tag + paragraphs whose project names link to their machines
 *   Right column: sketch panel (managed by IntroSketchManager)
 */
function buildIntroDOMContent(container: HTMLElement): {
  textColumn: HTMLElement;
  sketchPanel: HTMLElement;
  svgPanel: HTMLElement;
} {
  container.innerHTML = '';

  // Grid wrapper
  const grid = document.createElement('div');
  grid.className = 'intro-content-grid';

  // Shared section header as a full-width first grid row
  const header = createSectionHeader('01 // ABOUT');
  header.classList.add('intro-header-row');
  grid.appendChild(header);

  // ─ Left Column: Text ─
  const textColumn = document.createElement('div');
  textColumn.className = 'intro-text-column';

  // Paragraph 1 (no links)
  const p1 = document.createElement('p');
  p1.className = 'intro-paragraph';
  p1.textContent = INTRO_P1;
  textColumn.appendChild(p1);

  // Paragraph 2 (hovering or focusing a link shows its sketch)
  const p2 = document.createElement('p');
  p2.className = 'intro-paragraph';

  p2.appendChild(document.createTextNode(INTRO_P2_BEFORE_SQLD));

  const sqldLink = document.createElement('a');
  sqldLink.href = '#sqldoctor';
  sqldLink.className = 'intro-hover-phrase';
  sqldLink.setAttribute('data-sketch', 'SQL Doctor');
  sqldLink.textContent = INTRO_SQLD;
  p2.appendChild(sqldLink);

  p2.appendChild(document.createTextNode(INTRO_P2_BEFORE_PINN));

  const pinnLink = document.createElement('a');
  pinnLink.href = '#urbanpinn';
  pinnLink.className = 'intro-hover-phrase';
  pinnLink.setAttribute('data-sketch', 'physics-informed neural network');
  pinnLink.textContent = INTRO_PINN;
  p2.appendChild(pinnLink);

  p2.appendChild(document.createTextNode(INTRO_P2_AFTER_PINN_BEFORE_AIRFOIL));

  const airfoilLink = document.createElement('a');
  airfoilLink.href = '#aeroml';
  airfoilLink.className = 'intro-hover-phrase';
  airfoilLink.setAttribute('data-sketch', 'reverse-designing airfoils');
  airfoilLink.textContent = INTRO_AIRFOIL;
  p2.appendChild(airfoilLink);

  p2.appendChild(document.createTextNode(INTRO_P2_AFTER_AIRFOIL_BEFORE_PG));

  const pgLink = document.createElement('a');
  pgLink.href = '#pgtime';
  pgLink.className = 'intro-hover-phrase';
  pgLink.setAttribute('data-sketch', 'PostgreSQL extension');
  pgLink.textContent = INTRO_PG;
  p2.appendChild(pgLink);

  p2.appendChild(document.createTextNode(INTRO_P2_AFTER_PG_BEFORE_TRACER));

  const tracerLink = document.createElement('a');
  tracerLink.href = '#traceback-ai';
  tracerLink.className = 'intro-hover-phrase';
  tracerLink.setAttribute('data-sketch', 'tracer for LLM agents');
  tracerLink.textContent = INTRO_TRACER;
  p2.appendChild(tracerLink);

  p2.appendChild(document.createTextNode(INTRO_P2_AFTER_TRACER));

  textColumn.appendChild(p2);

  // ─ Middle Column: Sketch Panel ─
  const sketchPanel = document.createElement('div');
  sketchPanel.className = 'intro-sketch-panel';

  // ─ Rightmost Column: SVG Diagram Panel ─
  const svgPanel = document.createElement('div');
  svgPanel.className = 'intro-svg-panel';

  grid.appendChild(textColumn);
  grid.appendChild(sketchPanel);
  grid.appendChild(svgPanel);
  container.appendChild(grid);

  return { textColumn, sketchPanel, svgPanel };
}

// ─── Init Function ──────────────────────────────────────────────────

export function initIntroSection(): void {
  const introSection = document.getElementById('intro-section');
  const introCanvas = document.getElementById('intro-canvas') as HTMLCanvasElement | null;
  const introTextContainer = document.getElementById('intro-text-container');

  if (!introSection || !introCanvas || !introTextContainer) return;

  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Build DOM content (3-column layout)
  const { textColumn, sketchPanel, svgPanel } = buildIntroDOMContent(introTextContainer);

  const p1El = textColumn.querySelector('.intro-paragraph:nth-of-type(1)') as HTMLElement | null;
  const p2El = textColumn.querySelector('.intro-paragraph:nth-of-type(2)') as HTMLElement | null;

  // Hide paragraph texts & right panels initially during particle assembly
  if (p1El) p1El.style.opacity = '0';
  if (p2El) p2El.style.opacity = '0';
  sketchPanel.style.opacity = '0';
  sketchPanel.style.transition = 'opacity 0.4s ease';
  svgPanel.style.opacity = '0';
  svgPanel.style.transition = 'opacity 0.4s ease';

  // Initialize sketch manager targeting both middle sketch panel & right SVG panel
  const sketchManager = new IntroSketchManager(sketchPanel, svgPanel);

  // Dissolve engine setup
  const dissolveEngine = new IntroDissolveEngine(introCanvas, () => {
    // Animation complete callback: reveal real DOM text & right panels (keep background canvas active for residue drift)
    if (p1El) p1El.style.opacity = '1';
    if (p2El) p2El.style.opacity = '1';
    sketchPanel.style.opacity = '1';
    svgPanel.style.opacity = '1';

    // Bind hover sketches and start auto-cycle now that DOM text is visible
    sketchManager.bindSpans(textColumn);
  });

  // Stop both intro animation loops while the section is off-screen
  observeVisibility(introSection, (visible) => {
    dissolveEngine.setPaused(!visible);
    sketchManager.setPaused(!visible);
  });

  const isMobile = window.innerWidth <= 768;

  if (prefersReducedMotion || isMobile) {
    // Skip text assembly: show DOM text & right panels, render static background residue
    if (p1El) p1El.style.opacity = '1';
    if (p2El) p2El.style.opacity = '1';
    sketchPanel.style.opacity = '1';
    svgPanel.style.opacity = '1';
    sketchManager.bindSpans(textColumn);
    dissolveEngine.skipToEnd();
    return;
  }

  // IntersectionObserver: trigger dissolve once when section enters viewport
  let triggered = false;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !triggered) {
          triggered = true;
          observer.disconnect();

          const rect = introSection.getBoundingClientRect();
          const canvasRect = introCanvas.getBoundingClientRect();

          // Calculate exact DOM paragraph bounding coordinates relative to canvas
          let p1Bounds;
          let p2Bounds;

          let fontSize = 18;
          let lineHeight = 30;

          if (p1El && p2El) {
            const p1Rect = p1El.getBoundingClientRect();
            const p2Rect = p2El.getBoundingClientRect();

            const p1Comp = window.getComputedStyle(p1El);
            fontSize = parseFloat(p1Comp.fontSize) || 18;
            lineHeight = parseFloat(p1Comp.lineHeight) || 30;

            p1Bounds = {
              x: p1Rect.left - canvasRect.left,
              y: p1Rect.top - canvasRect.top,
              width: p1Rect.width,
              height: p1Rect.height
            };

            p2Bounds = {
              x: p2Rect.left - canvasRect.left,
              y: p2Rect.top - canvasRect.top,
              width: p2Rect.width,
              height: p2Rect.height
            };
          }

          // Compute particle target layout with 1:1 pixel accuracy to DOM layout
          dissolveEngine.computeLayout(rect.width, rect.height, p1Bounds, p2Bounds, fontSize, lineHeight);


          // Gather hero overlay element positions as particle spawn sources
          const heroOverlay = document.querySelector('.hero-overlay-layer');
          const heroSourceRects: DOMRect[] = [];

          if (heroOverlay) {
            const formulaCards = heroOverlay.querySelectorAll('.formula-card');
            formulaCards.forEach((card) => {
              heroSourceRects.push(card.getBoundingClientRect());
            });
          }

          // Also add neural graph approximate positions (top-right region of hero canvas)
          const heroCanvas = document.getElementById('hero-canvas');
          if (heroCanvas) {
            const hRect = heroCanvas.getBoundingClientRect();
            heroSourceRects.push(new DOMRect(
              hRect.left + hRect.width * 0.78,
              hRect.top + hRect.height * 0.1,
              hRect.width * 0.18,
              hRect.height * 0.35
            ));
            heroSourceRects.push(new DOMRect(
              hRect.left + hRect.width * 0.83,
              hRect.top + hRect.height * 0.5,
              hRect.width * 0.15,
              hRect.height * 0.3
            ));
          }

          dissolveEngine.spawnParticles(heroSourceRects, canvasRect);
          dissolveEngine.start();
        }
      }
    },
    { threshold: 0.15 }
  );

  observer.observe(introSection);
}
