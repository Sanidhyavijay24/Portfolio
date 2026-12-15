/**
 * @file projects.ts
 * @description Projects section (03 // PROJECTS) as a wall of pasted stamps:
 * 1. Project data (single source for the stamps and the journal pages).
 * 2. Stamp wall builder: each project is a perforated stamp, pasted at a slight angle.
 * 3. "Re-paste" control that re-jitters the stamps.
 * 4. Paste-in entrance animation when the section scrolls into view.
 * 5. Clicking a stamp opens its field journal (journal.ts).
 * Respects prefers-reduced-motion.
 * @module frontend/scripts
 */

import type Lenis from 'lenis';
import { createSectionHeader } from './sectionHeader';
import { lookFor, stampAspect, stampDecorHTML, stampHTML, stampVars, WALL_BASE } from './stamps';
import { ProjectJournal } from './journal';

export interface ProjectData {
  id: string;
  code: string;
  title: string;
  /** One-line category, e.g. "Agentic query optimizer". */
  caption: string;
  desc: string;
  status: 'SHIPPED' | 'PUBLISHED' | 'IN PROGRESS';
  /** Short notes for the journal page. */
  notes: string[];
  /** Headline figures for the journal page: [value, label]. */
  metrics: [string, string][];
  tags: string[];
  /** Hand-drawn system sketch shown in the journal. */
  diagram: string;
  /** Full architecture figure, linked from the journal. */
  architectureImg?: string;
  repoUrl?: string;
  liveUrl?: string;
  liveLabel?: string;
  stamp: {
    name: string; // big name printed on the stamp
    denom: string; // headline number, printed where a stamp's value would be
    unit: string;
    sceneTitle?: string; // caption over the illustration (band layout)
    note: string; // handwritten note in the journal
  };
}

export const PROJECTS: ProjectData[] = [
  {
    id: 'sqldoctor',
    code: '001',
    title: 'SQL Doctor',
    caption: 'Agentic query optimizer',
    desc: 'An agentic PostgreSQL optimizer: an LLM proposes query rewrites and indexes, and a deterministic verifier decides whether they are actually equivalent.',
    status: 'SHIPPED',
    notes: [
      'Gemini reads the plan and schema, then proposes rewrites and indexes.',
      'Verifier: small-domain enumeration, seeded fuzzing, AST mutation.',
      'Failures shrink to minimal counterexamples fed back to the agent.',
      'Ships as a CLI and an MCP server with replayable SQL receipts.'
    ],
    metrics: [['50/50', 'bad rewrites rejected'], ['30/30', 'good ones accepted'], ['129', 'tests']],
    tags: ['Python', 'PostgreSQL 17', 'HypoPG', 'sqlglot', 'MCP', 'Gemini API'],
    diagram: './sqldoctor.svg',
    architectureImg: './architecture/sqldoctor.svg',
    repoUrl: 'https://github.com/Sanidhyavijay24/sqlD',
    liveUrl: 'https://sanidhyavijay24.github.io/sqlD/',
    liveLabel: 'Live showcase',
    stamp: { name: 'SQL DOCTOR', denom: '50/50', unit: 'caught', sceneTitle: 'VERIFIER GATE', note: 'LLM proposes, verifier decides.' }
  },
  {
    id: 'aeroml',
    code: '002',
    title: 'AeroML',
    caption: 'Airfoil surrogate · inverse design',
    desc: 'A surrogate model trained on 6,000+ XFOIL-simulated airfoils: predicts performance from geometry, or searches backwards from a target performance to a geometry.',
    status: 'SHIPPED',
    notes: [
      '3-seed TensorFlow ensemble predicts max L/D, lift and drag.',
      'Inverse design: batched Adam search over a PCA latent space.',
      'Ensemble disagreement doubles as a confidence signal.',
      'ONNX + Bun/Hono API, deployed on Render.'
    ],
    metrics: [['0.91', 'test R² (L/D)'], ['6,000+', 'XFOIL airfoils'], ['3', 'seed ensemble']],
    tags: ['TensorFlow', 'ONNX', 'PCA', 'Ensemble', 'Bun / Hono', 'Render'],
    diagram: './aeroml.svg',
    architectureImg: './architecture/aeroml.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/AeroML',
    liveUrl: 'https://aeroml-xg8f.onrender.com/',
    liveLabel: 'Live demo',
    stamp: { name: 'AEROML', denom: '0.91', unit: 'R²', note: 'seconds, not minutes.' }
  },
  {
    id: 'crowdease',
    code: '003',
    title: 'CrowdEase',
    caption: 'Privacy-preserving crowd analytics',
    desc: 'Edge-based crowd analytics: real-time people detection and occupancy forecasting across multiple sites, without raw video ever leaving the site.',
    status: 'PUBLISHED',
    notes: [
      'YOLOv11 + TensorRT detects people on edge devices.',
      'Transformer + LSTM + XGBoost ensemble forecasts occupancy.',
      'Federated learning: sites share weights, never raw data.',
      'Paper accepted at WcCST-26, indexed in IEEE Xplore.'
    ],
    metrics: [['95%', 'less bandwidth'], ['<50ms', 'latency'], ['IEEE', 'WcCST-26']],
    tags: ['YOLOv11', 'TensorRT', 'Transformer + LSTM', 'XGBoost', 'Federated'],
    diagram: './crowdease.svg',
    architectureImg: './architecture/crowdease.svg',
    liveUrl: 'https://ieeexplore.ieee.org/document/11496296',
    liveLabel: 'IEEE paper',
    stamp: { name: 'CROWDEASE', denom: '95%', unit: 'less bandwidth', note: 'video never leaves the site.' }
  },
  {
    id: 'urbanpinn',
    code: '004',
    title: 'UrbanPINN',
    caption: 'Physics-informed wind flow',
    desc: 'A physics-informed neural network simulating 3D wind flow across roughly 1.2 km² of midtown Manhattan, solving Navier–Stokes directly without a CFD mesh.',
    status: 'SHIPPED',
    notes: [
      'SIREN network maps (x, y, z) to velocity and pressure.',
      'Autodiff residuals enforce continuity and Navier–Stokes.',
      'Trained with Adam, then refined with L-BFGS.',
      'Outputs velocity, pressure and streamline fields.'
    ],
    metrics: [['~1.2km²', 'midtown Manhattan'], ['0', 'CFD meshes']],
    tags: ['PyTorch', 'PINNs', 'SIREN', 'Autodiff', 'Navier–Stokes'],
    diagram: './urbanpinn.svg',
    architectureImg: './architecture/urbanpinn.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/UrbanPINN',
    stamp: { name: 'URBANPINN', denom: '1.2', unit: 'km²', note: 'no mesh. just physics.' }
  },
  {
    id: 'pgtime',
    code: '005',
    title: 'PGTime',
    caption: 'Postgres time travel',
    desc: 'Automatic temporal tables for Postgres: one attach() call wires in a C trigger that records full row history, with no application changes.',
    status: 'SHIPPED',
    notes: [
      'A C AFTER ROW trigger copies the previous row version.',
      'Append-only history with sys_period time ranges.',
      'AS OF queries read across live and historical rows.',
      'Node, Python and Go SDKs; the app never notices.'
    ],
    metrics: [['1', 'attach() call'], ['0', 'app changes'], ['3', 'SDKs']],
    tags: ['C', 'PostgreSQL', 'Triggers', 'Node / Python / Go'],
    diagram: './pgtime.svg',
    architectureImg: './architecture/pgtime.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/PGTime',
    stamp: { name: 'PGTIME', denom: '1×', unit: 'attach()', sceneTitle: 'AS OF', note: 'one call. full history.' }
  },
  {
    id: 'traceback-ai',
    code: '006',
    title: 'Traceback AI',
    caption: 'LLM agent execution tracer',
    desc: 'An execution tracer for LLM agents, using a cascade-weighted blame algorithm to isolate which step in a multi-agent run actually caused a failure.',
    status: 'IN PROGRESS',
    notes: [
      'Step-level tracing of prompts, tool calls and context.',
      'Cascade-weighted blame across the multi-agent graph.',
      'Root-cause identification with a latency breakdown.'
    ],
    metrics: [],
    tags: ['Python', 'Execution tracing', 'Multi-agent', 'Blame algorithm'],
    diagram: './traceback-ai.svg',
    repoUrl: 'https://github.com/Sanidhyavijay24/Traceback-AI',
    stamp: { name: 'TRACEBACK AI', denom: 'β', unit: 'in progress', note: 'who actually broke it?' }
  }
];

// ─── Wall ───────────────────────────────────────────────────────────

const prefersReducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function stampWrapHTML(p: ProjectData, index: number): string {
  const { pos, tpl } = lookFor(p);
  const style = [
    stampVars(p),
    `--wf:${(pos.w / WALL_BASE).toFixed(4)}`,
    `--wpx:${pos.w}px`,
    `--xf:${pos.x}`,
    `--yf:${(pos.y / WALL_BASE).toFixed(4)}`,
    `--rot:${pos.rot}deg`,
    `--ar:${stampAspect(p)}`,
    `--d:${index * 90}ms`
  ].join(';');
  return `
    <div class="stamp-wrap tpl-${tpl}" data-index="${index}" role="button" tabindex="0"
         aria-haspopup="dialog" aria-label="Open the ${p.title} journal" style="${style}">
      ${stampHTML(p)}${stampDecorHTML(p)}
      <span class="stamp-hover-tag" aria-hidden="true">OPEN JOURNAL ↗</span>
    </div>`;
}

export function buildProjectsDOM(section: HTMLElement): void {
  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'projects-container';

  const repaste = document.createElement('button');
  repaste.className = 'projects-reseed-btn';
  repaste.id = 'projects-repaste-btn';
  repaste.setAttribute('aria-label', 'Re-paste the stamps at new angles');
  repaste.innerHTML = 're-paste &#8635;';
  container.appendChild(createSectionHeader('03 // PROJECTS', repaste));

  const intro = document.createElement('p');
  intro.className = 'projects-intro';
  intro.textContent = 'six projects, posted one at a time — pick a stamp to open its journal.';
  container.appendChild(intro);

  const wall = document.createElement('div');
  wall.className = 'stamp-wall';
  wall.id = 'stamp-wall';
  wall.innerHTML =
    PROJECTS.map((p, i) => stampWrapHTML(p, i)).join('') +
    `<span class="stamp-air-label" aria-hidden="true">PAR AVION · BY AIR MAIL</span>
     <p class="stamp-wall-note">every stamp here is a project.<br>click one to open its field journal ↗<small>Nº 001 – 006</small></p>`;

  container.appendChild(wall);
  section.appendChild(container);
}

/** Re-jitter every stamp's angle and offset (rotation stays near its base angle). */
function repasteStamps(wall: HTMLElement): void {
  wall.querySelectorAll<HTMLElement>('.stamp-wrap').forEach((el) => {
    const p = PROJECTS[Number(el.dataset.index)];
    const base = lookFor(p).pos.rot;
    el.style.setProperty('--rot', `${(base + (Math.random() * 6 - 3)).toFixed(2)}deg`);
    el.style.setProperty('--jx', `${(Math.random() * 2.4 - 1.2).toFixed(2)}em`);
    el.style.setProperty('--jy', `${(Math.random() * 2 - 1).toFixed(2)}em`);
  });
}

// ─── Init ───────────────────────────────────────────────────────────

export function initProjectsSection(lenis?: Lenis): void {
  const section = document.getElementById('projects-section');
  if (!section) return;

  buildProjectsDOM(section);
  const wall = section.querySelector<HTMLElement>('#stamp-wall');
  if (!wall) return;

  const stampEl = (i: number): HTMLElement | null => wall.querySelector<HTMLElement>(`.stamp-wrap[data-index="${i}"]`);
  const journal = new ProjectJournal(PROJECTS, stampEl, lenis);

  wall.addEventListener('click', (e) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>('.stamp-wrap');
    if (s) journal.open(Number(s.dataset.index));
  });
  wall.addEventListener('keydown', (e) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>('.stamp-wrap');
    if (s && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      journal.open(Number(s.dataset.index));
    }
  });

  section.querySelector('#projects-repaste-btn')?.addEventListener('click', () => repasteStamps(wall));

  // Paste-in entrance: stamps drop onto the wall one after another
  if (prefersReducedMotion()) return;
  wall.classList.add('anim-pending');
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        observer.disconnect();
        wall.classList.remove('anim-pending');
      }
    },
    { threshold: 0.2 }
  );
  observer.observe(wall);
}
