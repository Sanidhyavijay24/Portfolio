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

export interface ProjectData {
  id: string;
  code: string;
  shortTag: string;
  subtitle: string;
  title: string;
  desc: string;
  status: 'SHIPPED' | 'IN PROGRESS';
  primaryTech: string;
  fullTech: string[];
  asciiImg: string;
  svgDiagram: string;
  architectureImg?: string;
  detailBullets: string[];
  findingCallout?: string;
  repoUrl: string;
  initialRotation: number; // degrees for dealt animation
}

const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'urbanpinn',
    code: '001',
    shortTag: 'URBANPINN',
    subtitle: 'PHYSICS-INFORMED NEURAL NETWORK',
    title: 'UrbanPINN',
    desc: 'A physics-informed neural network simulating 3D wind flow across roughly 1.2km² of midtown Manhattan — solving Navier–Stokes directly, without a traditional CFD mesh.',
    status: 'SHIPPED',
    primaryTech: 'PYTORCH',
    fullTech: ['PyTorch', 'PINNs', 'Navier-Stokes', '3D Wind Sim', 'CUDA'],
    asciiImg: '/ascii/urbanpinn.png',
    svgDiagram: '/urbanpinn.svg',
    architectureImg: '/architecture/urbanpinn.png',
    detailBullets: [
      'SIREN (Sinusoidal Representation Networks) architecture for implicit 3D spatial field representation.',
      'Custom physics-loss formulation enforcing Navier–Stokes conservation of mass and momentum directly in loss function.',
      'High-resolution 3D wind flow simulation across ~1.2km² domain covering midtown Manhattan.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/UrbanPINN',
    initialRotation: -4
  },
  {
    id: 'aeroml',
    code: '002',
    shortTag: 'AEROML',
    subtitle: 'AIRFOIL SURROGATE + INVERSE DESIGN',
    title: 'AeroML',
    desc: 'A surrogate model for airfoil design: predicts performance from geometry, or searches backwards from a target performance to a geometry.',
    status: 'SHIPPED',
    primaryTech: 'TENSORFLOW',
    fullTech: ['TensorFlow', 'Surrogate Model', 'Inverse Design', 'Aerodynamics', 'Python'],
    asciiImg: '/ascii/aeroml.png',
    svgDiagram: '/aeroml.svg',
    architectureImg: '/architecture/aeroml.png',
    detailBullets: [
      'Forward-mode surrogate model predicting lift/drag coefficients directly from 2D airfoil coordinate geometry.',
      'Reverse-mode inverse design optimization searching backwards from target aerodynamic performance to coordinate geometry.',
      'Ensemble neural network architecture with uncertainty bounds on surrogate predictions.',
      'Interactive web-app interface for real-time airfoil parameter adjustment and aerodynamic visualization.'
    ],
    findingCallout: 'Finding: CdMin optimization revealed non-intuitive supercritical camber distributions yielding ~14% drag reduction at Mach 0.72.',
    repoUrl: 'https://github.com/Sanidhyavijay24/AeroML',
    initialRotation: 3
  },
  {
    id: 'pgtime',
    code: '003',
    shortTag: 'PGTIME',
    subtitle: 'POSTGRES TEMPORAL EXTENSION',
    title: 'PGTime',
    desc: 'Automatic temporal table tracking for Postgres — one attach() call wires in a C trigger that records full row history.',
    status: 'SHIPPED',
    primaryTech: 'C / POSTGRES',
    fullTech: ['C', 'PostgreSQL', 'SQL Triggers', 'Temporal Database', 'System Architecture'],
    asciiImg: '/ascii/pgtime.png',
    svgDiagram: '/pgtime.svg',
    architectureImg: '/architecture/pgtime.png',
    detailBullets: [
      'High-performance C trigger function compiled into Postgres for zero-overhead temporal audit logging.',
      'Single attach() function call wiring automatic temporal table tracking to any existing database table.',
      'Flexible SDK interface for querying point-in-time state and full historical row audit trails.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/PGTime',
    initialRotation: -5
  },
  {
    id: 'traceback-ai',
    code: '004',
    shortTag: 'TRACEBACK-AI',
    subtitle: 'LLM AGENT EXECUTION TRACER',
    title: 'Traceback AI',
    desc: 'An execution tracer for LLM agents, using a cascade-weighted blame algorithm to isolate which step in a multi-agent run actually caused a failure.',
    status: 'IN PROGRESS',
    primaryTech: 'PYTHON',
    fullTech: ['Python', 'LLM Tracing', 'Multi-Agent', 'Blame Algorithm', 'Observability'],
    asciiImg: '/ascii/traceback-ai.png',
    svgDiagram: '/traceback-ai.svg',
    architectureImg: '/architecture/traceback-ai.png',
    detailBullets: [
      'Cascade-weighted blame algorithm assigning failure responsibility across multi-agent execution graphs.',
      'Step-level execution tracing isolating exact prompt, tool call, or context degradation causing agent divergence.',
      'Multi-agent workflow observability pipeline with root-cause identification and latency breakdown.'
    ],
    repoUrl: 'https://github.com/Sanidhyavijay24/Traceback-AI',
    initialRotation: 4
  }
];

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
  const headerBlock = document.createElement('div');
  headerBlock.className = 'projects-header-block';

  const tag = document.createElement('div');
  tag.className = 'projects-section-tag';
  tag.textContent = '03 // PROJECTS';
  headerBlock.appendChild(tag);

  const reseedBtn = document.createElement('button');
  reseedBtn.className = 'projects-reseed-btn';
  reseedBtn.id = 'projects-reseed-btn';
  reseedBtn.setAttribute('aria-label', 'Regenerate vector flow field background');
  reseedBtn.innerHTML = `reseed &#8635;`;
  headerBlock.appendChild(reseedBtn);

  container.appendChild(headerBlock);

  // Cards Stage Grid
  const stage = document.createElement('div');
  stage.className = 'projects-cards-stage';
  stage.setAttribute('role', 'region');
  stage.setAttribute('aria-label', 'Projects Showcase Grid');

  // Build 4 Cards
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
      ${SPARKLE_SVG}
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
    `;
    card.appendChild(artWindow);

    // Meta Line
    const metaLine = document.createElement('div');
    metaLine.className = 'card-meta-line';
    const statusClass = proj.status === 'SHIPPED' ? 'shipped' : 'in-progress';
    metaLine.innerHTML = `STATUS: <span class="meta-status ${statusClass}">${proj.status}</span> · ${proj.primaryTech}`;
    card.appendChild(metaLine);

    // Body Description Text
    const bodyText = document.createElement('p');
    bodyText.className = 'card-body-text';
    bodyText.textContent = proj.desc;
    card.appendChild(bodyText);

    // Footer Row
    const footerRow = document.createElement('div');
    footerRow.className = 'card-footer-row';
    footerRow.innerHTML = `
      <span class="card-code">${proj.code}</span>
      ${SPARKLE_SVG}
      <span class="card-repo-link">view repo -&gt;</span>
    `;
    card.appendChild(footerRow);

    stage.appendChild(card);
  });

  container.appendChild(stage);

  // Expanded Modal Overlay Element (Wide 2-Column Layout)
  const modalOverlay = document.createElement('div');
  modalOverlay.className = 'project-modal-overlay';
  modalOverlay.id = 'project-modal-overlay';
  modalOverlay.setAttribute('role', 'dialog');
  modalOverlay.setAttribute('aria-modal', 'true');
  modalOverlay.setAttribute('aria-hidden', 'true');
  modalOverlay.setAttribute('data-lenis-prevent', 'true');

  modalOverlay.innerHTML = `
    <div class="project-modal-card" id="project-modal-card" data-lenis-prevent="true">
      <!-- Full Width Header Row -->
      <div class="modal-header-row">
        <div class="modal-title-block">
          <span class="modal-subtitle" id="modal-subtitle">PHYSICS-INFORMED NEURAL NETWORK</span>
          <h2 class="modal-title" id="modal-title">UrbanPINN</h2>
        </div>
        <div class="modal-header-meta">
          <span class="modal-header-tag" id="modal-header-tag">CODE_001 // URBANPINN · SHIPPED</span>
          <button class="modal-close-btn" id="modal-close-btn" aria-label="Close project detail modal">&times;</button>
        </div>
      </div>

      <!-- Two-Column Body Split -->
      <div class="modal-body-split">
        <!-- Left Column (55%): Diagram + Write-up + Finding Callout -->
        <div class="modal-col-left">
          <div class="modal-diagram-container">
            <img class="modal-diagram-img" id="modal-diagram-img" src="/architecture/urbanpinn.png" alt="Project Architecture Diagram" />
          </div>
          <p class="modal-body-text" id="modal-body-text"></p>

          <!-- AeroML Finding Callout Block (conditionally displayed) -->
          <div class="modal-finding-block" id="modal-finding-block" style="display: none;">
            <div class="modal-finding-label">FINDING</div>
            <div class="modal-finding-text" id="modal-finding-text"></div>
          </div>
        </div>

        <!-- Right Column (45%): // DETAILS Bullets + Tech Tags + Status Line + Repo Button -->
        <div class="modal-col-right">
          <div class="modal-details-section">
            <div class="modal-details-title">// DETAILS</div>
            <ul class="modal-details-list" id="modal-details-list"></ul>
          </div>

          <div class="modal-right-footer">
            <div class="modal-tech-tags" id="modal-tech-tags"></div>
            <div class="modal-status-line" id="modal-status-line"></div>
            <a class="modal-repo-btn" id="modal-repo-btn" href="#" target="_blank" rel="noopener noreferrer">
              view repo -&gt;
            </a>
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
  const headerTag = section.querySelector('#modal-header-tag');
  const subtitle = section.querySelector('#modal-subtitle');
  const title = section.querySelector('#modal-title');
  const diagramImg = section.querySelector('#modal-diagram-img') as HTMLImageElement | null;
  const bodyText = section.querySelector('#modal-body-text');
  const findingBlock = section.querySelector('#modal-finding-block') as HTMLElement | null;
  const findingText = section.querySelector('#modal-finding-text');
  const detailsList = section.querySelector('#modal-details-list');
  const techTags = section.querySelector('#modal-tech-tags');
  const statusLine = section.querySelector('#modal-status-line');
  const repoBtn = section.querySelector('#modal-repo-btn') as HTMLAnchorElement | null;

  if (headerTag) headerTag.textContent = `CODE_${proj.code} // ${proj.shortTag} · ${proj.status}`;
  if (subtitle) subtitle.textContent = proj.subtitle;
  if (title) title.textContent = proj.title;
  
  if (diagramImg) {
    const primaryArchSrc = proj.architectureImg || `/architecture/${proj.id}.png`;
    diagramImg.src = primaryArchSrc;
    diagramImg.alt = `${proj.title} System Architecture Diagram`;
    // Fallback to SVG diagram if PNG is missing
    diagramImg.onerror = () => {
      diagramImg.onerror = null;
      diagramImg.src = proj.svgDiagram;
    };
  }

  if (bodyText) bodyText.textContent = proj.desc;

  // AeroML Finding Callout Block
  if (proj.findingCallout && findingBlock && findingText) {
    findingBlock.style.display = 'block';
    findingText.textContent = proj.findingCallout;
  } else if (findingBlock) {
    findingBlock.style.display = 'none';
  }

  // Populate // DETAILS Bullet List
  if (detailsList) {
    detailsList.innerHTML = '';
    proj.detailBullets.forEach((bullet) => {
      const li = document.createElement('li');
      li.textContent = bullet;
      detailsList.appendChild(li);
    });
  }

  // Tech Badges
  if (techTags) {
    techTags.innerHTML = '';
    proj.fullTech.forEach((tech) => {
      const badge = document.createElement('span');
      badge.className = 'skill-tag';
      badge.textContent = tech;
      techTags.appendChild(badge);
    });
  }

  // Status / Meta Line Restated
  if (statusLine) {
    const statusClass = proj.status === 'SHIPPED' ? 'shipped' : 'in-progress';
    statusLine.innerHTML = `STATUS: <span class="meta-status ${statusClass}">${proj.status}</span> · ${proj.primaryTech}`;
  }

  if (repoBtn) {
    repoBtn.href = proj.repoUrl;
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
