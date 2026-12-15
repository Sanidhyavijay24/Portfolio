/**
 * @file projects.ts
 * @description Projects component orchestrator (03 // PROJECTS):
 * 1. Semantic HTML builder for 4 tall ticket-style cards.
 * 2. Dealt-card entrance animation (IntersectionObserver threshold 0.25, deals from right with overshoot settle).
 * 3. Interactive centered popup modal with background dimming & direct card swapping.
 * 4. Monochrome low-key flow-field background canvas (projectsFlow.ts) with reseed control.
 * 5. Real button semantics (role="button", tabindex, Enter/Space, aria-expanded).
 * 6. Respects prefers-reduced-motion.
 * @module frontend/scripts
 */

import { initProjectsFlowCanvas, ProjectsFlowEngine } from './canvas/projectsFlow';
import { createSectionHeader } from './sectionHeader';

export interface ProjectData {
  id: string;
  code: string;
  shortTag: string;
  subtitle: string;
  title: string;
  desc: string;
  diagramCaption?: string;
  status: 'SHIPPED' | 'IN PROGRESS';
  primaryTech: string;
  fullTech: string[];
  tags: string[];
  asciiImg: string;
  svgDiagram: string;
  architectureImg?: string;
  previewImgs?: string[];
  detailBullets: string[];
  repoUrl?: string;
  liveUrl?: string;
  liveLabel?: string; // e.g. 'Live demo', 'IEEE paper'
  metric?: string; // headline number shown on the card art window
  initialRotation: number; // degrees for dealt animation
}

const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'sqldoctor',
    code: '001',
    shortTag: 'SQL-DOCTOR',
    subtitle: 'AGENTIC QUERY OPTIMIZER + VERIFIER',
    title: 'SQL Doctor',
    desc: 'An agentic PostgreSQL optimizer: an LLM proposes query rewrites and indexes, and a deterministic verifier decides whether they are actually equivalent.',
    diagramCaption: 'FIG. 01 — propose / verify loop: the agent suggests rewrites and indexes; enumeration, seeded fuzzing, and AST mutation judge them, and every failure is shrunk to a minimal counterexample that goes back to the agent.',
    status: 'SHIPPED',
    primaryTech: 'PYTHON / POSTGRES',
    fullTech: ['Python', 'PostgreSQL 17', 'HypoPG', 'sqlglot', 'MCP', 'Gemini API'],
    tags: ['Python', 'PostgreSQL 17', 'HypoPG', 'sqlglot', 'MCP', 'Gemini API'],
    asciiImg: './ascii/sqldoctor.svg',
    svgDiagram: './architecture/sqldoctor.svg',
    architectureImg: './architecture/sqldoctor.svg',
    previewImgs: ['./preview/sqldoctor_1.svg', './preview/sqldoctor_2.svg'],
    detailBullets: [
      'An LLM agent (Gemini API) reads the query plan and schema, then proposes query rewrites and new indexes.',
      'A deterministic verifier judges every proposal with three techniques: small-domain enumeration, seeded fuzzing, and AST mutation.',
      'Failures are shrunk to minimal counterexamples and sent back to the agent, so it learns exactly why a rewrite was wrong.',
      'Rejected all 50 known-wrong rewrites with zero false accepts (Gemini-as-judge let 3 through; a no-fuzzing ablation let 13 through).',
      'Accepted all 30 equivalent rewrites with zero false rejects.',
      'HypoPG-based workload analysis estimates index benefit without building the index.',
      'Shipped as a CLI and an MCP server with replayable SQL receipts, backed by 129 tests, strict mypy, and CI.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/sqlD',
    liveUrl: 'https://sanidhyavijay24.github.io/sqlD/',
    liveLabel: 'Live showcase',
    metric: '50/50 bad rewrites caught · 0 false accepts',
    initialRotation: -4
  },
  {
    id: 'aeroml',
    code: '002',
    shortTag: 'AEROML',
    subtitle: 'AIRFOIL SURROGATE + INVERSE DESIGN',
    title: 'AeroML',
    desc: 'A surrogate model for airfoil design trained on 6,000+ XFOIL-simulated airfoils: predicts performance from geometry, or searches backwards from a target performance to a geometry.',
    diagramCaption: 'FIG. 02 — two-sided pipeline: shared airfoil geometry, Reynolds, and Mach inputs feed a forward prediction path and a reverse design path that share the same surrogate as its optimization objective.',
    status: 'SHIPPED',
    primaryTech: 'TENSORFLOW',
    fullTech: ['TensorFlow', 'ONNX', 'scikit-learn', 'Bun / Hono', 'Render'],
    tags: ['TensorFlow', 'ONNX', 'PCA', 'Ensemble', 'Bun / Hono', 'Render'],
    asciiImg: './ascii/aeroml.webp',
    svgDiagram: './aeroml.svg',
    architectureImg: './architecture/aeroml.webp',
    previewImgs: ['./preview/aeroml_1.png', './preview/aeroml_2.png'],
    detailBullets: [
      'Trained a 3-seed TensorFlow ensemble on 6,000+ XFOIL-simulated airfoils to predict max L/D, max lift, and min drag across Reynolds and Mach conditions.',
      'Test R² ≈ 0.91 / 0.87 / 0.72, with geometry-grouped splits so the same airfoil never leaks between train and test.',
      'Inverse design: batched Adam search over a PCA latent space, using ensemble disagreement as a confidence signal.',
      'Reverse search now takes seconds instead of tens of minutes, and returns a ranked set of candidate geometries rather than a single answer.',
      'Deployed as a full-stack app on Render: a Bun/Hono API with request validation and rate limiting.',
      'Exported the ensemble to ONNX and moved scalers and PCA data into NPZ files for faster, lighter inference.',
      'Documented where the model fails (low-drag, high-Mach designs) and kept the baseline after testing five mitigations.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/AeroML',
    liveUrl: 'https://aeroml-xg8f.onrender.com/',
    liveLabel: 'Live demo',
    metric: 'R² 0.91 · seconds, not minutes',
    initialRotation: 3
  },
  {
    id: 'crowdease',
    code: '003',
    shortTag: 'CROWDEASE',
    subtitle: 'PRIVACY-PRESERVING CROWD ANALYTICS',
    title: 'CrowdEase',
    desc: 'Edge-based crowd analytics: real-time people detection and occupancy forecasting across multiple sites, without raw video ever leaving the site.',
    diagramCaption: 'FIG. 03 — edge / cloud split: YOLOv11 detection runs on-site, only lightweight analytics and model weights cross the privacy boundary, and federated learning lets every site improve a shared model. Published at IEEE WcCST-26.',
    status: 'SHIPPED',
    primaryTech: 'YOLOv11',
    fullTech: ['YOLOv11', 'TensorRT', 'LSTM', 'Transformer', 'XGBoost', 'Federated Learning'],
    tags: ['YOLOv11', 'TensorRT', 'Transformer + LSTM', 'XGBoost', 'Federated Learning'],
    asciiImg: './ascii/crowdease.svg',
    svgDiagram: './architecture/crowdease.svg',
    architectureImg: './architecture/crowdease.svg',
    previewImgs: ['./preview/crowdease_1.svg', './preview/crowdease_2.svg'],
    detailBullets: [
      'YOLOv11 (optimized with TensorRT) detects people in real time on edge devices at each site.',
      'Occupancy is forecast with a Transformer + LSTM + XGBoost ensemble across multiple sites.',
      'Privacy-preserving by design: video is processed locally and only lightweight analytics leave the site — 95% less bandwidth at under 50 ms latency.',
      'Federated learning lets sites improve a shared model without ever sharing raw data.',
      'Research paper accepted at WcCST-26 and indexed in IEEE Xplore.'
    ],
    liveUrl: 'https://ieeexplore.ieee.org/document/11496296',
    liveLabel: 'IEEE paper',
    metric: '95% less bandwidth · <50 ms',
    initialRotation: -3
  },
  {
    id: 'urbanpinn',
    code: '004',
    shortTag: 'URBANPINN',
    subtitle: 'PHYSICS-INFORMED NEURAL NETWORK',
    title: 'UrbanPINN',
    desc: 'A physics-informed neural network simulating 3D wind flow across roughly 1.2km² of midtown Manhattan - solving Navier–Stokes directly, without a traditional CFD mesh.',
    diagramCaption: 'FIG. 04 — six-stage pipeline: urban geometry → domain sampling → SIREN core → physics residuals → loss formulation → predicted velocity, pressure, and streamline fields.',
    status: 'SHIPPED',
    primaryTech: 'PYTORCH',
    fullTech: ['PyTorch', 'PINNs', 'Navier-Stokes', '3D Wind Sim', 'CUDA'],
    tags: ['PyTorch', 'PINNs', 'SIREN', 'Autodiff', 'Navier-Stokes', '3D Wind Sim'],
    asciiImg: './ascii/urbanpinn.webp',
    svgDiagram: './urbanpinn.svg',
    architectureImg: './architecture/urbanpinn.webp',
    previewImgs: ['./preview/urbanpinn_1.png', './preview/urbanpinn_2.png'],
    detailBullets: [
      'Inputs: building geometry (CAD), city footprints, terrain, and inflow wind conditions define the domain and its boundary constraints.',
      'The domain is sampled into interior collocation points plus surface and boundary points (inlet, outlet, top, no-slip).',
      'SIREN core — a sinusoidal-activation network learns a continuous mapping from (x, y, z) to velocity and pressure fields.',
      'Physics residuals are computed via autodiff, enforcing the continuity equation (∇·u = 0) and the Navier–Stokes momentum equation directly in the loss.',
      'Total loss combines data, boundary, and PDE-residual terms (L = λ₁L_data + λ₂L_bc + λ₃L_pde), optimized with Adam, then refined with L-BFGS.',
      'Outputs: velocity magnitude, pressure, and streamline fields across the full ~1.2km² domain.',
      'Provides rapid wind field estimation without expensive CFD simulations.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/UrbanPINN',
    metric: '~1.2 km² · no CFD mesh',
    initialRotation: 4
  },
  {
    id: 'pgtime',
    code: '005',
    shortTag: 'PGTIME',
    subtitle: 'POSTGRES TEMPORAL EXTENSION',
    title: 'PGTime',
    desc: 'Automatic temporal table tracking for Postgres - one attach() call wires in a C trigger that records full row history.',
    status: 'SHIPPED',
    primaryTech: 'C / POSTGRES',
    fullTech: ['C', 'PostgreSQL', 'SQL Triggers', 'Temporal Database', 'System Architecture'],
    tags: ['C', 'PostgreSQL', 'Triggers', 'Node / Python / Go SDKs'],
    asciiImg: './ascii/pgtime.webp',
    svgDiagram: './pgtime.svg',
    architectureImg: './architecture/pgtime.webp',
    diagramCaption: 'FIG. 05 — write path: a C trigger on the base table captures the prior row version, assigns it a valid time range, and appends it to an immutable history table; a time-travel query interface reads across both without touching application logic.',
    previewImgs: ['./preview/pgtime_1.png', './preview/pgtime_2.png'],
    detailBullets: [
      'SQL client/application writes proceed normally — pgtime is invisible to the app; the base table behaves exactly like standard PostgreSQL.',
      'A C-based AFTER ROW trigger intercepts every row change and captures the previous row version before it\'s overwritten.',
      'Each captured version is assigned a valid time range (sys_period, txid) and appended to an append-only history table — nothing is ever mutated or deleted.',
      'A time-travel query interface reads across live and historical data: AS OF timestamp queries, full row-history lookups, immutable audit trails, and trend analysis.',
      'Single attach() call wires all of this onto any existing table — no schema migration or application changes required.',
      'No application changes required, and no read-path overhead — writes go through PostgreSQL normally and only the C trigger does extra work, so history tracking bolts onto an existing production table without touching app code or slowing down reads.',
      'Append-only history means nothing is ever silently overwritten — useful anywhere reconstructing past state matters: debugging, audit trails, or recovering from a bad update without a full backup restore.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/PGTime',
    metric: '1 attach() call · 0 app changes',
    initialRotation: -5
  },
  {
    id: 'traceback-ai',
    code: '006',
    shortTag: 'TRACEBACK-AI',
    subtitle: 'LLM AGENT EXECUTION TRACER',
    title: 'Traceback AI',
    desc: 'An execution tracer for LLM agents, using a cascade-weighted blame algorithm to isolate which step in a multi-agent run actually caused a failure.',
    status: 'IN PROGRESS',
    primaryTech: 'PYTHON',
    fullTech: ['Python', 'LLM Tracing', 'Multi-Agent', 'Blame Algorithm', 'Observability'],
    tags: ['Python', 'Cascade-Weighted Blame', 'Execution Tracing', 'Multi-Agent'],
    asciiImg: './ascii/traceback-ai.webp',
    svgDiagram: './traceback-ai.svg',
    architectureImg: './architecture/traceback-ai.svg',
    previewImgs: ['./preview/tracebackai_1.png', './preview/tracebackai_2.png'],
    detailBullets: [
      'Cascade-weighted blame algorithm assigning failure responsibility across multi-agent execution graphs.',
      'Step-level execution tracing isolating exact prompt, tool call, or context degradation causing agent divergence.',
      'Multi-agent workflow observability pipeline with root-cause identification and latency breakdown.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/Traceback-AI',
    initialRotation: 4
  }
];

const GITHUB_PATH = `<path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>`;

// Arrow-out-of-box icon for live demos / papers
const LIVE_PATH = `<path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

const SPARKLE_SVG = `
  <svg class="card-sparkle-icon" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7 0L8.05 5.95L14 7L8.05 8.05L7 14L5.95 8.05L0 7L5.95 5.95L7 0Z" fill="currentColor"/>
  </svg>
`;

// ─── DOM Builder ────────────────────────────────────────────────────

export function buildProjectsDOM(section: HTMLElement): void {
  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'projects-container';

  // Section Header Block (Tag + Reseed Control)
  const reseedBtn = document.createElement('button');
  reseedBtn.className = 'projects-reseed-btn';
  reseedBtn.id = 'projects-reseed-btn';
  reseedBtn.setAttribute('aria-label', 'Regenerate vector flow field background');
  reseedBtn.innerHTML = `reseed &#8635;`;
  container.appendChild(createSectionHeader('03 // PROJECTS', reseedBtn));

  // Cards Stage Grid
  const stage = document.createElement('div');
  stage.className = 'projects-cards-stage';
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', 'Projects Showcase Grid');

  // Build project cards
  PROJECTS_DATA.forEach((proj) => {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-expanded', 'false');
    card.setAttribute('aria-controls', `modal-${proj.id}`);
    card.setAttribute('data-project-id', proj.id);

    // Card Header Bar
    const headerBar = document.createElement('div');
    headerBar.className = 'card-header-bar';
    headerBar.innerHTML = `
      <span class="card-header-tag">CODE_${proj.code} // ${proj.shortTag}</span>
      <div class="card-header-right">
        ${proj.liveUrl ? `<a class="card-github-btn card-live-btn" href="${proj.liveUrl}" target="_blank" rel="noopener noreferrer" aria-label="${proj.liveLabel || 'Open'}: ${proj.title}" title="${proj.liveLabel || 'Open'}" onclick="event.stopPropagation();">
          <svg width="14" height="14" viewBox="0 0 24 24">${LIVE_PATH}</svg>
        </a>` : ''}
        ${proj.repoUrl ? `<a class="card-github-btn" href="${proj.repoUrl}" target="_blank" rel="noopener noreferrer" aria-label="View ${proj.title} repository on GitHub" title="View Source Code on GitHub" onclick="event.stopPropagation();">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">${GITHUB_PATH}</svg>
        </a>` : ''}
        ${SPARKLE_SVG}
      </div>
    `;
    card.appendChild(headerBar);

    // Title Block
    const titleBlock = document.createElement('div');
    titleBlock.className = 'card-title-block';
    titleBlock.innerHTML = `
      <span class="card-subtitle">${proj.subtitle}</span>
      <h3 class="card-title">${proj.title}</h3>
    `;
    card.appendChild(titleBlock);

    // Art Window (ASCII Art Portrait Image Slot)
    const artWindow = document.createElement('div');
    artWindow.className = 'card-art-window';
    artWindow.innerHTML = `
      <img class="card-ascii-img" src="${proj.asciiImg}" alt="${proj.title} ASCII Portrait" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" />
      <div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-family:var(--font-mono);font-size:10px;color:#8A8A82;text-align:center;padding:8px;background:#0A0A0A;">
        [ ASCII ART PORTRAIT ]
      </div>
      ${proj.status === 'IN PROGRESS' ? '<div class="card-work-badge">WORKING ON IT</div>' : ''}
      ${proj.metric ? `<div class="card-metric-badge">${proj.metric.replace(/</g, '&lt;')}</div>` : ''}
    `;
    card.appendChild(artWindow);

    // Tech Tags Row (Positioned directly below the image)
    if (proj.tags && proj.tags.length > 0) {
      const tagsRow = document.createElement('div');
      tagsRow.className = 'card-tags-row';
      proj.tags.forEach((t) => {
        const tagSpan = document.createElement('span');
        tagSpan.className = 'card-tech-tag';
        tagSpan.textContent = t;
        tagsRow.appendChild(tagSpan);
      });
      card.appendChild(tagsRow);
    }

    // Body Description Text
    const bodyText = document.createElement('p');
    bodyText.className = 'card-body-text';
    bodyText.textContent = proj.desc;
    card.appendChild(bodyText);

    // Side-by-side Preview Images Row (Positioned below the description)
    if (proj.previewImgs && proj.previewImgs.length > 0) {
      const previewsRow = document.createElement('div');
      previewsRow.className = 'card-previews-row';
      proj.previewImgs.forEach((imgUrl, idx) => {
        const thumb = document.createElement('div');
        thumb.className = 'card-preview-thumb';
        thumb.innerHTML = `<img class="card-preview-img" src="${imgUrl}" alt="${proj.title} Preview ${idx + 1}" loading="lazy" />`;
        previewsRow.appendChild(thumb);
      });
      card.appendChild(previewsRow);
    }

    stage.appendChild(card);
  });

  container.appendChild(stage);

  // Expanded Modal Overlay Element (Wide 2-Column Layout with Right Title Block)
  const modalOverlay = document.createElement('div');
  modalOverlay.className = 'project-modal-overlay';
  modalOverlay.id = 'project-modal-overlay';
  modalOverlay.setAttribute('role', 'dialog');
  modalOverlay.setAttribute('aria-modal', 'true');
  modalOverlay.setAttribute('aria-hidden', 'true');
  modalOverlay.setAttribute('data-lenis-prevent', 'true');

  modalOverlay.innerHTML = `
    <div class="project-modal-card" id="project-modal-card" data-lenis-prevent="true">
      <!-- In-Progress Work Overlay -->
      <div class="modal-work-overlay" id="modal-work-overlay" style="display: none;">
        <div class="modal-work-badge">
          <span class="work-title">WORKING ON IT</span>
          <span class="work-sub">IN PROGRESS // SYSTEM UNDER DEVELOPMENT</span>
        </div>
      </div>

      <!-- Two-Column Body Split -->
      <div class="modal-body-split">
        <!-- Left Column (62%): Diagram Flush to Top-Left + Write-up -->
        <div class="modal-col-left">
          <div class="modal-diagram-container">
            <img class="modal-diagram-img" id="modal-diagram-img" src="" alt="Project Architecture Diagram" />
          </div>
          <p class="modal-body-text" id="modal-body-text"></p>
        </div>

        <!-- Right Column (38%): Right Header (Title + GitHub & Close Icons) + // DETAILS Bullets -->
        <div class="modal-col-right">
          <div class="modal-right-header">
            <div class="modal-title-block">
              <span class="modal-subtitle" id="modal-subtitle">PHYSICS-INFORMED NEURAL NETWORK</span>
              <h2 class="modal-title" id="modal-title">UrbanPINN</h2>
            </div>
            <div class="modal-header-actions">
              <a class="modal-github-btn modal-live-btn" id="modal-live-btn" href="#" target="_blank" rel="noopener noreferrer" aria-label="Open live link" title="Open live link">
                <svg width="18" height="18" viewBox="0 0 24 24">${LIVE_PATH}</svg>
              </a>
              <a class="modal-github-btn" id="modal-repo-btn" href="#" target="_blank" rel="noopener noreferrer" aria-label="View GitHub Repository" title="View Source Code on GitHub">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">${GITHUB_PATH}</svg>
              </a>
              <button class="modal-close-btn" id="modal-close-btn" aria-label="Close project detail modal">&times;</button>
            </div>
          </div>

          <div class="modal-details-section">
            <div class="modal-details-title">// DETAILS</div>
            <ul class="modal-details-list" id="modal-details-list"></ul>
          </div>
        </div>
      </div>
    </div>
  `;

  container.appendChild(modalOverlay);
  section.appendChild(container);
}

// ─── Modal & Card Swap Interaction ─────────────────────────────────

let activeProjectId: string | null = null;

export function openProjectModal(projectId: string, section: HTMLElement): void {
  const proj = PROJECTS_DATA.find((p) => p.id === projectId);
  if (!proj) return;

  activeProjectId = projectId;

  const overlay = section.querySelector('#project-modal-overlay') as HTMLElement | null;
  const stage = section.querySelector('.projects-cards-stage') as HTMLElement | null;
  const cards = section.querySelectorAll('.project-card');

  if (!overlay || !stage) return;

  // Populate Modal Fields
  const subtitle = section.querySelector('#modal-subtitle');
  const title = section.querySelector('#modal-title');
  const diagramImg = section.querySelector('#modal-diagram-img') as HTMLImageElement | null;
  const bodyText = section.querySelector('#modal-body-text');
  const detailsList = section.querySelector('#modal-details-list');
  const repoBtn = section.querySelector('#modal-repo-btn') as HTMLAnchorElement | null;

  if (subtitle) subtitle.textContent = proj.subtitle;
  if (title) title.textContent = proj.title;

  if (diagramImg) {
    const primaryArchSrc = proj.architectureImg || `./architecture/${proj.id}.webp`;
    diagramImg.src = primaryArchSrc;
    diagramImg.alt = `${proj.title} System Architecture Diagram`;
    // Fallback to SVG diagram if PNG is missing
    diagramImg.onerror = () => {
      diagramImg.onerror = null;
      diagramImg.src = proj.svgDiagram;
    };
  }

  if (bodyText) bodyText.textContent = proj.diagramCaption || proj.desc;

  // Populate // DETAILS Bullet List
  if (detailsList) {
    detailsList.innerHTML = '';
    proj.detailBullets.forEach((bullet) => {
      const li = document.createElement('li');
      li.textContent = bullet;
      detailsList.appendChild(li);
    });
  }

  if (repoBtn) {
    repoBtn.style.display = proj.repoUrl ? '' : 'none';
    if (proj.repoUrl) repoBtn.href = proj.repoUrl;
  }

  const liveBtn = section.querySelector('#modal-live-btn') as HTMLAnchorElement | null;
  if (liveBtn) {
    liveBtn.style.display = proj.liveUrl ? '' : 'none';
    if (proj.liveUrl) {
      liveBtn.href = proj.liveUrl;
      liveBtn.title = proj.liveLabel || 'Open';
      liveBtn.setAttribute('aria-label', `${proj.liveLabel || 'Open'}: ${proj.title}`);
    }
  }

  // Work In Progress Overlay & Blur Handling
  const modalCard = section.querySelector('#project-modal-card') as HTMLElement | null;
  const workOverlay = section.querySelector('#modal-work-overlay') as HTMLElement | null;

  if (proj.status === 'IN PROGRESS') {
    if (modalCard) modalCard.classList.add('is-in-progress');
    if (workOverlay) workOverlay.style.display = 'flex';
  } else {
    if (modalCard) modalCard.classList.remove('is-in-progress');
    if (workOverlay) workOverlay.style.display = 'none';
  }

  // Update State & Attributes
  stage.classList.add('has-expanded');
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');

  cards.forEach((card) => {
    const cardId = card.getAttribute('data-project-id');
    if (cardId === projectId) {
      card.classList.add('is-expanded');
      card.setAttribute('aria-expanded', 'true');
    } else {
      card.classList.remove('is-expanded');
      card.setAttribute('aria-expanded', 'false');
    }
  });
}

export function closeProjectModal(section: HTMLElement): void {
  activeProjectId = null;

  const overlay = section.querySelector('#project-modal-overlay') as HTMLElement | null;
  const stage = section.querySelector('.projects-cards-stage') as HTMLElement | null;
  const cards = section.querySelectorAll('.project-card');

  if (overlay) {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  if (stage) {
    stage.classList.remove('has-expanded');
  }

  cards.forEach((card) => {
    card.classList.remove('is-expanded');
    card.setAttribute('aria-expanded', 'false');
  });
}

function setupModalEventListeners(section: HTMLElement): void {
  const overlay = section.querySelector('#project-modal-overlay') as HTMLElement | null;
  const modalCard = section.querySelector('#project-modal-card') as HTMLElement | null;
  const closeBtn = section.querySelector('#modal-close-btn');

  if (modalCard) {
    // Prevent Lenis smooth scroll from capturing wheel events on the modal card
    modalCard.addEventListener('wheel', (e) => {
      e.stopPropagation();
    }, { passive: true });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeProjectModal(section);
    });
  }

  if (overlay) {
    // Click outside modal card to close
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeProjectModal(section);
      }
    });
  }

  // Escape key closes modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeProjectId) {
      closeProjectModal(section);
    }
  });

  // Card click & keyboard interaction (Enter / Space)
  const cards = section.querySelectorAll('.project-card');
  cards.forEach((card) => {
    const cardId = card.getAttribute('data-project-id');
    if (!cardId) return;

    card.addEventListener('click', () => {
      if (activeProjectId === cardId) {
        // If clicking already open card, toggle close
        closeProjectModal(section);
      } else {
        // Swapping directly to new card or opening first card
        openProjectModal(cardId, section);
      }
    });

    card.addEventListener('keydown', (e: Event) => {
      const keyEvent = e as KeyboardEvent;
      if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
        keyEvent.preventDefault();
        if (activeProjectId === cardId) {
          closeProjectModal(section);
        } else {
          openProjectModal(cardId, section);
        }
      }
    });
  });
}

// ─── Entrance Dealt-Card Animation ──────────────────────────────────

function playDealtEntranceAnimation(section: HTMLElement): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;
  const cards = section.querySelectorAll('.project-card');

  if (prefersReducedMotion) {
    section.classList.remove('anim-pending');
    return;
  }

  section.classList.add('anim-pending');

  if (isMobile) {
    // Mobile: Vertical staggered fade up
    cards.forEach((c, idx) => {
      const cardEl = c as HTMLElement;
      cardEl.style.opacity = '0';
      cardEl.style.transform = 'translateY(24px)';
      cardEl.style.transition = 'none';

      setTimeout(() => {
        cardEl.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.4s ease';
        cardEl.style.opacity = '1';
        cardEl.style.transform = 'translateY(0)';
      }, 100 + idx * 100);
    });

    setTimeout(() => {
      section.classList.remove('anim-pending');
      cards.forEach((c) => {
        (c as HTMLElement).style.transform = '';
        (c as HTMLElement).style.transition = '';
      });
    }, 100 + cards.length * 100 + 400);

    return;
  }

  // Desktop: Dealt cards from right with rotation and landing overshoot
  cards.forEach((c, idx) => {
    const cardEl = c as HTMLElement;
    const proj = PROJECTS_DATA[idx];
    const rot = proj ? proj.initialRotation : 0;

    cardEl.style.opacity = '0';
    cardEl.style.transform = `translateX(80vw) rotate(${rot}deg)`;
    cardEl.style.transition = 'none';

    setTimeout(() => {
      // Custom overshoot bezier for physical landing settle
      cardEl.style.transition = 'transform 0.85s cubic-bezier(0.34, 1.45, 0.64, 1), opacity 0.45s ease';
      cardEl.style.opacity = '1';
      cardEl.style.transform = 'translateX(0) rotate(0deg)';
    }, 120 + idx * 130);
  });

  const totalTime = 120 + cards.length * 130 + 850;

  setTimeout(() => {
    section.classList.remove('anim-pending');
    cards.forEach((c) => {
      // Clear inline animation styles so cards are 100% static at rest
      (c as HTMLElement).style.transform = '';
      (c as HTMLElement).style.transition = '';
    });
  }, totalTime);
}

// ─── Main Component Init ────────────────────────────────────────────

export function initProjectsSection(): void {
  const section = document.getElementById('projects-section');
  if (!section) return;

  buildProjectsDOM(section);

  // Initialize monochrome low-key flow field background canvas
  const flowEngine: ProjectsFlowEngine | null = initProjectsFlowCanvas(section);

  // Wire up Regenerate / Reseed Control
  const reseedBtn = section.querySelector('#projects-reseed-btn');
  if (reseedBtn && flowEngine) {
    reseedBtn.addEventListener('click', () => {
      flowEngine.reseed();
    });
  }

  setupModalEventListeners(section);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(section);
          playDealtEntranceAnimation(section);
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(section);
}
