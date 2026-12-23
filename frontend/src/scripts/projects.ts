/**
 * @file projects.ts
 * @description Projects section (03 // PROJECTS): six project names, each with a small working
 * machine (machines/) that acts out what the project does, and its details alongside.
 * Machines are separate chunks, fetched the first time their project is selected.
 * The section moves on to the next project by itself until the visitor interacts with it.
 * Each project has its own link: "#" plus its id opens the page on that machine.
 * @module frontend/scripts
 */

import type Lenis from 'lenis';
import { createSectionHeader } from './sectionHeader';
import { addStipple, escapeHTML, machineHTML, mountMachine, type Machine, type MachineControl } from './machines/stage';

export interface ProjectData {
  id: string;
  title: string;
  /** One-line category, e.g. "Agentic query optimizer". */
  caption: string;
  desc: string;
  status: 'SHIPPED' | 'PUBLISHED' | 'IN PROGRESS';
  notes: string[];
  /** Headline figures: [value, label]. */
  metrics: [string, string][];
  tags: string[];
  /** Full architecture figure, linked from the details. */
  architectureImg?: string;
  repoUrl?: string;
  liveUrl?: string;
  liveLabel?: string;
  liveNote?: string;
}

export const PROJECTS: ProjectData[] = [
  {
    id: 'sqldoctor',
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
    architectureImg: './architecture/sqldoctor.svg',
    repoUrl: 'https://github.com/Sanidhyavijay24/sqlD',
    liveUrl: 'https://sanidhyavijay24.github.io/sqlD/',
    liveLabel: 'Live showcase'
  },
  {
    id: 'aeroml',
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
    architectureImg: './architecture/aeroml.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/AeroML',
    liveUrl: 'https://aeroml-xg8f.onrender.com/',
    liveLabel: 'Live demo',
    liveNote: 'The demo sleeps when nobody is using it, so it can take up to a minute to open.'
  },
  {
    id: 'crowdease',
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
    architectureImg: './architecture/crowdease.svg',
    liveUrl: 'https://ieeexplore.ieee.org/document/11496296',
    liveLabel: 'IEEE paper'
  },
  {
    id: 'urbanpinn',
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
    architectureImg: './architecture/urbanpinn.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/UrbanPINN'
  },
  {
    id: 'pgtime',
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
    architectureImg: './architecture/pgtime.webp',
    repoUrl: 'https://github.com/Sanidhyavijay24/PGTime'
  },
  {
    id: 'traceback-ai',
    title: 'Traceback AI',
    caption: 'LLM agent execution tracer',
    desc: 'An execution tracer for LLM agents, using a cascade-weighted blame algorithm to isolate which step in a multi-agent run actually caused a failure.',
    status: 'SHIPPED',
    notes: [
      'Step-level tracing of prompts, tool calls and context.',
      'Cascade-weighted blame across the multi-agent graph.',
      'Root-cause identification with a latency breakdown.'
    ],
    metrics: [['14/14', 'benchmark failures blamed on the right step']],
    tags: ['Python', 'Execution tracing', 'Multi-agent', 'Blame algorithm'],
    repoUrl: 'https://github.com/Sanidhyavijay24/Traceback-AI',
    liveUrl: 'https://pypi.org/project/agent-blame/',
    liveLabel: 'PyPI package'
  }
];

const MACHINES: Record<string, () => Promise<{ default: Machine }>> = {
  sqldoctor: () => import('./machines/sqldoctor.js'),
  aeroml: () => import('./machines/aeroml.js'),
  crowdease: () => import('./machines/crowdease.js'),
  urbanpinn: () => import('./machines/urbanpinn.js'),
  pgtime: () => import('./machines/pgtime.js'),
  'traceback-ai': () => import('./machines/traceback.js')
};

// ─── Markup ─────────────────────────────────────────────────────────

const link = (url: string | undefined, label: string | undefined): string =>
  url ? `<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '';

function aboutHTML(p: ProjectData): string {
  const metrics = p.metrics.map(([value, label]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join('');
  return `
    <p class="project-desc">${escapeHTML(p.desc)}</p>
    <div class="project-links">
      ${link(p.liveUrl, p.liveLabel)}${link(p.repoUrl, 'Code')}${link(p.architectureImg, 'Architecture')}
    </div>
    ${p.liveNote ? `<p class="project-live-note">${escapeHTML(p.liveNote)}</p>` : ''}
    ${metrics ? `<dl class="project-metrics">${metrics}</dl>` : ''}
    ${p.status === 'IN PROGRESS' ? '<p class="project-wip">Still in progress.</p>' : ''}
    <details class="project-more">
      <summary>Notes and stack</summary>
      <ul>${p.notes.map((n) => `<li>${escapeHTML(n)}</li>`).join('')}</ul>
      <p>${p.tags.map(escapeHTML).join(' / ')}</p>
    </details>`;
}

export function buildProjectsDOM(section: HTMLElement): void {
  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'projects-container';
  container.appendChild(createSectionHeader('03 // PROJECTS'));

  const layout = document.createElement('div');
  layout.className = 'projects-layout';
  layout.innerHTML = `
    <div class="project-tabs" role="tablist" aria-label="Projects" aria-orientation="vertical">
      ${PROJECTS.map((p, i) => `
        <button type="button" class="project-tab" role="tab" id="tab-${p.id}" data-project="${p.id}"
                aria-controls="stage-${p.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">
          <strong>${escapeHTML(p.title)}</strong><span>${escapeHTML(p.caption)}</span>
        </button>`).join('')}
    </div>
    <div class="project-stages">
      ${PROJECTS.map((p, i) => `<div class="project-stage" role="tabpanel" id="stage-${p.id}" aria-labelledby="tab-${p.id}" aria-busy="true"${i ? ' hidden' : ''}></div>`).join('')}
    </div>
    <div class="project-abouts">
      ${PROJECTS.map((p, i) => `<div id="about-${p.id}"${i ? ' hidden' : ''}>${aboutHTML(p)}</div>`).join('')}
    </div>`;

  container.appendChild(layout);
  section.appendChild(container);
}

// ─── Init ───────────────────────────────────────────────────────────

/** Runs each machine plays before the section moves on to the next project. */
const RUNS_PER_PROJECT = 2;

export function initProjectsSection(lenis: Lenis): void {
  const section = document.getElementById('projects-section');
  if (!section) return;
  buildProjectsDOM(section);

  const byId = (id: string): HTMLElement => section.querySelector(`#${id}`) as HTMLElement;
  const tabs = [...section.querySelectorAll<HTMLElement>('.project-tab')];
  const requested = new Map<string, Promise<MachineControl | null>>();
  let selected = PROJECTS[0].id;
  let cycling = true;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fetchMachine = async (id: string): Promise<MachineControl | null> => {
    const stage = byId(`stage-${id}`);
    let control: MachineControl | null = null;
    try {
      const { default: machine } = await MACHINES[id]();
      addStipple(section);
      stage.innerHTML = machineHTML(machine);
      control = mountMachine(stage, machine, (runs) => void afterRun(id, runs));
    } catch (err) {
      console.error(`Could not load the ${id} machine`, err);
      stage.innerHTML = '<p class="project-note">This one did not load. Refresh the page to try again.</p>';
    }
    stage.removeAttribute('aria-busy');
    return control;
  };
  const load = (id: string): Promise<MachineControl | null> => {
    let control = requested.get(id);
    if (!control) requested.set(id, (control = fetchMachine(id)));
    return control;
  };
  const start = async (id: string): Promise<void> => {
    const control = await load(id);
    if (id === selected) control?.start();
  };

  const afterRun = async (id: string, runs: number): Promise<void> => {
    if (!cycling || id !== selected) return;
    if (runs < RUNS_PER_PROJECT) {
      (await load(id))?.playNext();
      return;
    }
    const next = tabs[(tabs.findIndex((t) => t.dataset.project === id) + 1) % tabs.length];
    await load(next.dataset.project as string);
    // The visitor may have stepped in while the next machine was loading
    if (cycling) choose(next);
  };

  const choose = (tab: HTMLElement): void => {
    selected = tab.dataset.project as string;
    for (const t of tabs) {
      const on = t === tab;
      const id = t.dataset.project;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      byId(`stage-${id}`).hidden = !on;
      byId(`about-${id}`).hidden = !on;
    }
    void start(selected);
    // On narrow screens the names are a sideways scroller
    const list = tab.parentElement as HTMLElement;
    list.scrollTo({ left: tab.offsetLeft - list.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
  };

  /** A project the visitor picked goes into the address bar, so the link can be copied. */
  const pick = (tab: HTMLElement): void => {
    if (tab.dataset.project !== selected) choose(tab);
    history.replaceState(null, '', `#${selected}`);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next);
      next.focus({ preventScroll: true });
    });
  });

  // Any use of the section ends the cycle. Taps that only scroll the page don't count.
  const stopCycle = (e: Event): void => {
    if (e.type === 'click' && !(e.target as Element).closest('a, button, input, summary, .project-machine')) return;
    endCycle();
  };
  const endCycle = (): void => {
    cycling = false;
    for (const type of ['click', 'input', 'focusin']) section.removeEventListener(type, stopCycle, true);
  };
  for (const type of ['click', 'input', 'focusin']) section.addEventListener(type, stopCycle, true);

  // ─── Links to a project ───

  const linked = (hash: string): HTMLElement | undefined => tabs.find((t) => `#${t.dataset.project}` === hash);
  const openLinked = (tab: HTMLElement, immediate: boolean): void => {
    endCycle();
    if (tab.dataset.project !== selected) choose(tab);
    lenis.scrollTo(section, { offset: -8, immediate: immediate || calm });
  };

  document.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const hash = (e.target as Element).closest('a[href^="#"]')?.getAttribute('href') ?? '';
    const tab = linked(hash);
    if (!tab) return;
    e.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    openLinked(tab, false);
    tab.focus({ preventScroll: true });
  });
  window.addEventListener('hashchange', () => {
    const tab = linked(location.hash);
    if (tab) openLinked(tab, false);
  });
  const first = linked(location.hash);
  // The sections above only reach their final height once the fonts are in
  if (first) void document.fonts.ready.then(() => openLinked(first, true));

  // The first machine is fetched shortly before the section scrolls into view. It also has to stay
  // out of the build's prerendered copy, which is taken from the top of the page.
  const approach = new IntersectionObserver(
    (entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      approach.disconnect();
      void start(selected);
    },
    { rootMargin: '600px 0px' }
  );
  approach.observe(section);
}
