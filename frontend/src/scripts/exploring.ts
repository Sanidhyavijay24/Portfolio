/**
 * @file exploring.ts
 * @description Currently Exploring section (04): topics drawn as clusters in a 2D latent
 * space (canvas/latentMap.ts), with an info panel and a legend row that doubles as the
 * keyboard and touch way in. Placeholder entries render as unexplored regions until filled in.
 * @module frontend/scripts
 */

import { LatentMap, type LatentCluster } from './canvas/latentMap';
import { createSectionHeader } from './sectionHeader';
import { ambientSteps, observeVisibility } from './visibility';

export interface ExploringTopic {
  id: string;
  code: string;
  /** A placeholder has no text fields; its landmarks are ideas not started yet. */
  placeholder?: boolean;
  title?: string;
  status?: 'researching' | 'building' | 'active';
  description?: string;
  /** Sub-concepts labelled inside the cluster when zoomed in. */
  landmarks?: string[];
  /** Cluster centre and spread in map coordinates (0..1). The info panel covers the top right. */
  pos: { x: number; y: number; sx: number; sy: number };
  points: number;
}

export const EXPLORING_TOPICS: ExploringTopic[] = [
  {
    id: 'tabular_fms',
    code: '01',
    title: 'Tabular foundation models',
    status: 'researching',
    description: 'Testing in-context models like TabPFN and KumoRFM against tuned XGBoost on Kaggle Playground datasets: where a model that never trains on the task keeps up, and where gradient boosting still wins.',
    landmarks: ['TabPFN', 'KumoRFM', 'in-context learning', 'synthetic priors', 'XGBoost baseline'],
    pos: { x: 0.18, y: 0.3, sx: 0.07, sy: 0.055 },
    points: 420
  },
  {
    id: 'research_agent',
    code: '02',
    title: 'An autonomous ML research agent',
    status: 'building',
    description: 'An agent harness that turns a Kaggle competition into structured, evidence-driven experimentation: reproducible baselines, hypothesis-driven improvements, ensembles under a compute budget. First target: Kaggle Playground Series S6E7.',
    landmarks: ['reproducible baselines', 'hypotheses', 'ensembles', 'compute budget', 'Playground S6E7'],
    pos: { x: 0.44, y: 0.38, sx: 0.06, sy: 0.08 },
    points: 360
  },
  {
    id: 'llm_evals',
    code: '03',
    title: 'When to trust an LLM judge',
    status: 'building',
    description: 'A test bench that puts LLM judges next to deterministic checks on tasks with known answers, to map where judges drift, disagree with themselves, or accept outputs that are confidently wrong.',
    landmarks: ['LLM-as-judge', 'calibration', 'self-consistency', 'deterministic checks', 'counterexamples'],
    pos: { x: 0.25, y: 0.71, sx: 0.08, sy: 0.05 },
    points: 380
  },
  {
    id: 'model_quantization',
    code: '04',
    title: 'Quantizing models for the edge',
    status: 'active',
    description: 'Taking small vision and tabular models down to INT8 and 4-bit with ONNX Runtime and TensorRT, and measuring how much accuracy each step costs against the latency and memory it saves on small devices.',
    landmarks: ['INT8', '4-bit weights', 'ONNX Runtime', 'TensorRT', 'accuracy vs latency'],
    pos: { x: 0.53, y: 0.75, sx: 0.05, sy: 0.05 },
    points: 280
  },
  {
    id: 'unexplored',
    code: '05',
    placeholder: true,
    landmarks: [
      'time-series foundation models',
      'verifier-guided agents',
      'conformal prediction',
      'code-switched speech',
      'text-to-SQL evals',
      'neural operators',
      'LLM latency',
      'rerankers'
    ],
    pos: { x: 0.82, y: 0.77, sx: 0.065, sy: 0.06 },
    points: 170
  }
];

/** Both clusters grew out of Kaggle work, so a trail of points joins them. */
const BRIDGE: [number, number] = [0, 1];

function panelHTML(t: ExploringTopic | null): string {
  if (!t) {
    return `
      <span class="latent-panel-label">LATENT SPACE</span>
      <p class="latent-panel-hint">The dense clusters are what I'm working on now. The faint red region holds ideas I haven't started yet.</p>
      <p class="latent-panel-hint">Click a cluster, or pick one below.</p>`;
  }
  if (t.placeholder) {
    return `
      <span class="latent-panel-label">REGION ${t.code} · UNEXPLORED</span>
      <h3 class="latent-panel-title">Ideas I haven't started</h3>
      <p class="latent-panel-desc">Topics queued up for later. One of them becomes the next cluster.</p>
      <ul class="latent-ideas">${(t.landmarks ?? []).map((l) => `<li>${l}</li>`).join('')}</ul>
      <button type="button" class="latent-back" data-back>← full map</button>`;
  }
  return `
    <span class="latent-panel-label">CLUSTER ${t.code}</span>
    <h3 class="latent-panel-title">${t.title}</h3>
    <span class="latent-status">${t.status}</span>
    <p class="latent-panel-desc">${t.description}</p>
    <button type="button" class="latent-back" data-back>← full map</button>`;
}

export function initExploringSection(): void {
  const section = document.getElementById('exploring-section');
  if (!section) return;
  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'exploring-container';
  container.appendChild(createSectionHeader('04 // CURRENTLY EXPLORING'));

  const intro = document.createElement('p');
  intro.className = 'exploring-intro';
  intro.textContent = "everything I'm reading and building, embedded in two dimensions. move the probe around; click a cluster to zoom in.";
  container.appendChild(intro);

  const map = document.createElement('div');
  map.className = 'latent-map';
  map.innerHTML = `
    <canvas class="latent-canvas" aria-hidden="true"></canvas>
    <span class="latent-axis latent-axis-y" aria-hidden="true">UMAP-2 ↑</span>
    <span class="latent-axis latent-axis-x" aria-hidden="true">UMAP-1 →</span>
    <div class="latent-readout" aria-hidden="true"></div>`;
  // The panel sits beside the map (not inside it) so narrow screens can drop it underneath
  const stage = document.createElement('div');
  stage.className = 'latent-stage';
  const panel = document.createElement('aside');
  panel.className = 'latent-panel';
  panel.setAttribute('aria-live', 'polite');
  stage.append(map, panel);
  container.appendChild(stage);

  const legend = document.createElement('div');
  legend.className = 'latent-legend';
  legend.setAttribute('role', 'group');
  legend.setAttribute('aria-label', 'Topics');
  legend.innerHTML = EXPLORING_TOPICS.map((t, i) => `
    <button type="button" class="latent-key${t.placeholder ? ' is-placeholder' : ''}" data-index="${i}" aria-pressed="false">
      <span class="latent-key-dot" aria-hidden="true"></span>
      <span class="latent-key-code">${t.code}</span>
      <span class="latent-key-name">${t.placeholder ? 'unexplored' : t.id}</span>
      <span class="latent-key-status">${t.placeholder ? `${t.landmarks?.length ?? 0} ideas` : t.status}</span>
    </button>`).join('');
  container.appendChild(legend);
  section.appendChild(container);

  const canvas = map.querySelector('canvas') as HTMLCanvasElement;
  const readout = map.querySelector('.latent-readout') as HTMLElement;

  const clusters: LatentCluster[] = EXPLORING_TOPICS.map((t) => ({
    label: t.placeholder ? `unexplored · ${t.code}` : t.id,
    x: t.pos.x,
    y: t.pos.y,
    sx: t.pos.sx,
    sy: t.pos.sy,
    points: t.points,
    placeholder: !!t.placeholder,
    landmarks: t.landmarks ?? []
  }));

  let lastReadout = '';
  const engine = new LatentMap(canvas, clusters, {
    bridge: BRIDGE,
    onSelect: (i) => {
      panel.innerHTML = panelHTML(i >= 0 ? EXPLORING_TOPICS[i] : null);
      legend.querySelectorAll<HTMLElement>('.latent-key').forEach((k) => {
        k.setAttribute('aria-pressed', String(Number(k.dataset.index) === i));
      });
    },
    onReadout: (html) => {
      if (html !== lastReadout) readout.innerHTML = lastReadout = html;
    }
  });
  panel.innerHTML = panelHTML(null);

  legend.addEventListener('click', (e) => {
    const key = (e.target as HTMLElement).closest<HTMLElement>('.latent-key');
    if (!key) return;
    const i = Number(key.dataset.index);
    engine.select(key.getAttribute('aria-pressed') === 'true' ? -1 : i);
  });
  panel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('[data-back]')) engine.select(-1);
  });
  section.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') engine.select(-1);
  });

  new ResizeObserver(() => engine.resize(map.clientWidth, map.clientHeight)).observe(map);
  engine.resize(map.clientWidth, map.clientHeight);

  // Render loop, paused while the section is off-screen
  let visible = false;
  let rafId = 0;
  let lastDraw = -Infinity;
  const loop = (now: number): void => {
    const steps = ambientSteps(now, lastDraw);
    if (steps) {
      engine.render(now, steps);
      lastDraw = now;
    }
    rafId = visible ? requestAnimationFrame(loop) : 0;
  };
  observeVisibility(section, (v) => {
    visible = v;
    if (v && !rafId) rafId = requestAnimationFrame(loop);
  });

  // The fitting animation starts once the map is properly in view
  const fitObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        fitObserver.disconnect();
        engine.fit();
      }
    },
    { threshold: 0.35 }
  );
  fitObserver.observe(map);
}
