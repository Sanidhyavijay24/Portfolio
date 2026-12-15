/**
 * @file experience.ts
 * @description Experience component orchestrator:
 * 1. Dynamically constructs the semantic HTML structure for credentials timeline.
 * 2. Dynamically aligns sparkle markers dead-centered on the timeline spine (x=13).
 * 3. Handles one-time scroll entrance animation sequence (Spine -> Markers -> Corner Brackets -> Bullets -> Tags -> Secondary entry).
 * 4. Consistent bright typography and 100% opacity across all role entries.
 * 5. Supports asset swapping for sparkle markers (inline SVG fallback or image tag).
 * 6. Interactive blueprint grid canvas (architectural unroll + proximity field ripple).
 * @module frontend/scripts
 */

import { initExperienceGrid, triggerGridReveal } from './canvas/experienceGrid';
import { createSectionHeader } from './sectionHeader';

// ─── Content Specification ──────────────────────────────────────────

export interface ExperienceRole {
  title: string;
  date?: string;
  highlights?: { value: string; label: string }[];
  bullets: string[];
  skills?: string[];
}

export interface SecondaryExperience {
  name: string;
  meta: string;
  bullets: string[];
  skills?: string[];
}

const EXPERIENCE_DATA = {
  headerTag: '02 // EXPERIENCE',
  primaryCompany: {
    name: 'Review.Ai',
    meta: 'CoreLayer Labs Pvt. Ltd. · internship · remote · Feb 2026 – present',
    roles: [
      {
        title: 'AI engineer intern',
        highlights: [
          { value: '−49%', label: 'time-to-first-token' },
          { value: '66→82%', label: 'RAG retrieval hit rate' },
          { value: '700+', label: 'AI tools benchmarked' }
        ],
        bullets: [
          'Reduced AI chat time-to-first-token by 49% (9.85s → 5.07s) through application-level performance optimization.',
          'Solo-built Pace, a voice-following teleprompter for English and Hinglish, as a web app and Windows desktop overlay, with a fuzzy-matching alignment engine that tolerates noisy transcripts; used by a small group of Instagram and other creators.',
          'Built an evaluation pipeline benchmarking 700+ AI tools on latency, accuracy, and consistency; separately raised RAG retrieval hit rate from 66% to 82% on a 50-query eval set by tuning chunking, retrieval, and context strategies.',
          'Automated tool-data collection for outreach: an agent skill pulls web search results into structured Excel columns and a separate deterministic checker verifies every field, across 700+ tools with only ~4–5% left for manual completion.'
        ],
        skills: ['LLM', 'RAG', 'LLM Evaluation', 'Agentic AI', 'Latency Optimization']
      }
    ] as ExperienceRole[]
  },
  secondaryCompany: {
    name: 'Chambal Fertilisers and Chemicals Limited',
    meta: 'intern · Kota, Rajasthan · on-site · Jun – Jul 2025',
    bullets: [
      'Supported SAP ERP Financial Accounting (FI) workflows and backend reporting for the IT team.',
      'Wrote and optimized SQL queries for data extraction, validation, and financial reporting.'
    ],
    skills: ['SQL', 'SAP FI', 'Query Optimization']
  }
};

// ─── DOM Builder ────────────────────────────────────────────────────

/**
 * Builds the semantic HTML markup matching mockup_experience_v2.html structure
 */
export function buildExperienceDOM(container: HTMLElement): void {
  container.innerHTML = '';

  const wrapper = document.createElement('div');
  wrapper.className = 'experience-container';

  // Section Header
  wrapper.appendChild(createSectionHeader(EXPERIENCE_DATA.headerTag));

  // Timeline Layout
  const layout = document.createElement('div');
  layout.className = 'experience-timeline-layout';

  // Left Spine Column
  const spineCol = document.createElement('div');
  spineCol.className = 'experience-spine-col';

  // SVG Spine & Sparkle Markers
  const spineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  spineSvg.setAttribute('class', 'timeline-spine-svg');
  spineSvg.setAttribute('width', '26');
  spineSvg.setAttribute('height', '500');

  // Spine line (centered at x = 13)
  const spineLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  spineLine.setAttribute('class', 'spine-line');
  spineLine.setAttribute('x1', '13');
  spineLine.setAttribute('y1', '0');
  spineLine.setAttribute('x2', '13');
  spineLine.setAttribute('y2', '500');
  spineSvg.appendChild(spineLine);

  // Marker 1 (Review.ai Role 1) - Centered dead on x = 13
  const g1 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g1.setAttribute('class', 'marker-group marker-1');
  g1.setAttribute('data-marker', '1');
  g1.setAttribute('transform', 'translate(13, 18) scale(0.9)');
  g1.innerHTML = `<path class="sparkle-path" d="M0,-14 L2.1,-2.1 L14,0 L2.1,2.1 L0,14 L-2.1,2.1 L-14,0 L-2.1,-2.1 Z" fill="#F2F0EA"/>`;
  spineSvg.appendChild(g1);

  // Marker 2 (Review.ai Role 2) - only when a second role exists
  if (EXPERIENCE_DATA.primaryCompany.roles.length > 1) {
    const g2 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g2.setAttribute('class', 'marker-group marker-2');
    g2.setAttribute('data-marker', '2');
    g2.setAttribute('transform', 'translate(13, 240) scale(0.75)');
    g2.innerHTML = `<path class="sparkle-path" d="M0,-14 L2.1,-2.1 L14,0 L2.1,2.1 L0,14 L-2.1,2.1 L-14,0 L-2.1,-2.1 Z" fill="#F2F0EA"/>`;
    spineSvg.appendChild(g2);
  }

  // Marker 3 (Chambal Fertilisers) - Centered dead on x = 13, consistent bright fill
  const g3 = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g3.setAttribute('class', 'marker-group marker-3');
  g3.setAttribute('data-marker', '3');
  g3.setAttribute('transform', 'translate(13, 390) scale(0.65)');
  g3.innerHTML = `<path class="sparkle-path" d="M0,-14 L2.1,-2.1 L14,0 L2.1,2.1 L0,14 L-2.1,2.1 L-14,0 L-2.1,-2.1 Z" fill="#F2F0EA"/>`;
  spineSvg.appendChild(g3);

  spineCol.appendChild(spineSvg);
  layout.appendChild(spineCol);

  // Right Content Column
  const contentCol = document.createElement('div');
  contentCol.className = 'experience-content-col';

  // Primary Company Card (Review.ai) with Corner Brackets
  const cardHeader = document.createElement('div');
  cardHeader.className = 'company-card-header';

  // Corner Bracket Top Left (30px arms, 1.5px stroke)
  const bracketTL = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  bracketTL.setAttribute('class', 'corner-bracket tl');
  bracketTL.setAttribute('width', '30');
  bracketTL.setAttribute('height', '30');
  bracketTL.innerHTML = `<path class="bracket-path path-tl" d="M28,0 L3,0 Q0,0 0,3 L0,28" fill="none" stroke="#8A8A82" stroke-width="1.5"/>`;
  cardHeader.appendChild(bracketTL);

  // Corner Bracket Bottom Right (30px arms, 1.5px stroke)
  const bracketBR = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  bracketBR.setAttribute('class', 'corner-bracket br');
  bracketBR.setAttribute('width', '30');
  bracketBR.setAttribute('height', '30');
  bracketBR.innerHTML = `<path class="bracket-path path-br" d="M2,30 L27,30 Q30,30 30,27 L30,2" fill="none" stroke="#8A8A82" stroke-width="1.5"/>`;
  cardHeader.appendChild(bracketBR);

  const compName = document.createElement('div');
  compName.className = 'company-name';
  compName.textContent = EXPERIENCE_DATA.primaryCompany.name;
  cardHeader.appendChild(compName);

  const compMeta = document.createElement('div');
  compMeta.className = 'company-meta';
  compMeta.textContent = EXPERIENCE_DATA.primaryCompany.meta;
  cardHeader.appendChild(compMeta);

  contentCol.appendChild(cardHeader);

  // Primary Roles
  const roles = EXPERIENCE_DATA.primaryCompany.roles;

  // Role blocks (role-1-header / role-2-header classes drive marker alignment)
  roles.forEach((role, i) => {
    const n = i + 1;
    const block = document.createElement('div');
    block.className = `role-block role-${n}-block`;

    const title = document.createElement('div');
    title.className = `role-title role-${n}-header`;
    title.textContent = role.title;
    block.appendChild(title);

    if (role.date) {
      const date = document.createElement('div');
      date.className = 'role-date';
      date.textContent = role.date;
      block.appendChild(date);
    }

    // Metric callouts (strongest numbers first, before the bullets)
    if (role.highlights && role.highlights.length > 0) {
      const hl = document.createElement('div');
      hl.className = 'role-highlights';
      role.highlights.forEach((h) => {
        const item = document.createElement('div');
        item.className = 'role-highlight';
        const v = document.createElement('span');
        v.className = 'role-highlight-value';
        v.textContent = h.value;
        const l = document.createElement('span');
        l.className = 'role-highlight-label';
        l.textContent = h.label;
        item.append(v, l);
        hl.appendChild(item);
      });
      block.appendChild(hl);
    }

    const ul = document.createElement('ul');
    ul.className = `role-bullets role-${n}-bullets`;
    role.bullets.forEach((bText) => {
      const li = document.createElement('li');
      li.textContent = bText;
      ul.appendChild(li);
    });
    block.appendChild(ul);

    if (role.skills) {
      const tagsDiv = document.createElement('div');
      tagsDiv.className = 'skill-tags';
      role.skills.forEach((skill) => {
        const badge = document.createElement('span');
        badge.className = 'skill-tag';
        badge.textContent = skill;
        tagsDiv.appendChild(badge);
      });
      block.appendChild(tagsDiv);
    }

    contentCol.appendChild(block);
  });

  // Secondary Company Entry (Chambal Fertilisers - Framed Header Card)
  const sec = EXPERIENCE_DATA.secondaryCompany;
  const secEntry = document.createElement('div');
  secEntry.className = 'secondary-entry role-chambal-block';

  const secHeader = document.createElement('div');
  secHeader.className = 'company-card-header chambal-card-header role-chambal-header';

  // Corner Bracket Top Left
  const secBracketTL = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  secBracketTL.setAttribute('class', 'corner-bracket tl');
  secBracketTL.setAttribute('width', '28');
  secBracketTL.setAttribute('height', '28');
  secBracketTL.innerHTML = `<path class="bracket-path path-tl" d="M26,0 L3,0 Q0,0 0,3 L0,26" fill="none" stroke="#8A8A82" stroke-width="1.5"/>`;
  secHeader.appendChild(secBracketTL);

  // Corner Bracket Bottom Right
  const secBracketBR = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  secBracketBR.setAttribute('class', 'corner-bracket br');
  secBracketBR.setAttribute('width', '28');
  secBracketBR.setAttribute('height', '28');
  secBracketBR.innerHTML = `<path class="bracket-path path-br" d="M2,28 L25,28 Q28,28 28,25 L28,2" fill="none" stroke="#8A8A82" stroke-width="1.5"/>`;
  secHeader.appendChild(secBracketBR);

  const secTitle = document.createElement('div');
  secTitle.className = 'company-name secondary-company-name';
  secTitle.textContent = sec.name;
  secHeader.appendChild(secTitle);

  const secMeta = document.createElement('div');
  secMeta.className = 'company-meta';
  secMeta.textContent = sec.meta;
  secHeader.appendChild(secMeta);

  secEntry.appendChild(secHeader);

  // Bullets for Chambal Fertilisers
  const ul3 = document.createElement('ul');
  ul3.className = 'role-bullets secondary-bullets';
  sec.bullets.forEach((bText) => {
    const li = document.createElement('li');
    li.textContent = bText;
    ul3.appendChild(li);
  });
  secEntry.appendChild(ul3);

  // Skill Tags for Chambal Fertilisers
  if (sec.skills) {
    const tagsDiv = document.createElement('div');
    tagsDiv.className = 'skill-tags';
    sec.skills.forEach((skill) => {
      const badge = document.createElement('span');
      badge.className = 'skill-tag';
      badge.textContent = skill;
      tagsDiv.appendChild(badge);
    });
    secEntry.appendChild(tagsDiv);
  }

  contentCol.appendChild(secEntry);
  layout.appendChild(contentCol);
  wrapper.appendChild(layout);
  container.appendChild(wrapper);
}

// ─── Alignment & Marker Assets Sync ────────────────────────────────

/**
 * Dynamically aligns sparkle markers dead-centered on x=13 to the vertical offsets of their headers
 * and sets spine line height to match full content column height.
 */
function alignTimelineSpine(section: HTMLElement): void {
  const spineSvg = section.querySelector('.timeline-spine-svg') as SVGSVGElement | null;
  const spineLine = section.querySelector('.spine-line') as SVGLineElement | null;
  const contentCol = section.querySelector('.experience-content-col') as HTMLElement | null;

  if (!spineSvg || !spineLine || !contentCol) return;

  const fullH = contentCol.offsetHeight;
  spineSvg.setAttribute('height', String(fullH));
  spineLine.setAttribute('y2', String(fullH));

  const spineRect = spineSvg.getBoundingClientRect();

  const r1Header = section.querySelector('.role-1-header') as HTMLElement | null;
  const r2Header = section.querySelector('.role-2-header') as HTMLElement | null;
  const r3Header = section.querySelector('.role-chambal-header') as HTMLElement | null;

  const m1 = section.querySelector('.marker-1') as SVGGElement | null;
  const m2 = section.querySelector('.marker-2') as SVGGElement | null;
  const m3 = section.querySelector('.marker-3') as SVGGElement | null;

  if (r1Header && m1) {
    const y = r1Header.getBoundingClientRect().top - spineRect.top + 8;
    m1.setAttribute('transform', `translate(13, ${Math.max(16, y)}) scale(0.9)`);
  }

  if (r2Header && m2) {
    const y = r2Header.getBoundingClientRect().top - spineRect.top + 8;
    m2.setAttribute('transform', `translate(13, ${Math.max(110, y)}) scale(0.75)`);
  }

  if (r3Header && m3) {
    const y = r3Header.getBoundingClientRect().top - spineRect.top + 8;
    m3.setAttribute('transform', `translate(13, ${Math.max(m2 ? 220 : 110, y)}) scale(0.65)`);
  }
}

/**
 * Public helper to easily swap a marker's fallback SVG path with a custom SVG/PNG image
 * e.g., swapSparkleMarker(section, 1, '/public/sparkle-1.svg');
 */
export function swapSparkleMarker(section: HTMLElement, markerIndex: 1 | 2 | 3, imgSrc: string): void {
  const marker = section.querySelector(`.marker-${markerIndex}`) as SVGGElement | null;
  if (!marker) return;

  marker.innerHTML = `
    <foreignObject x="-14" y="-14" width="28" height="28">
      <img src="${imgSrc}" alt="sparkle-${markerIndex}" style="width:100%;height:100%;object-fit:contain;display:block;" />
    </foreignObject>
  `;
}

// ─── Entrance Animation Sequence ────────────────────────────────────

/**
 * Handles one-time entrance animation sequence when scrolled into view
 */
function playEntranceAnimation(section: HTMLElement): void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Trigger grid canvas unroll in sync with content entrance
  triggerGridReveal(section);

  if (prefersReducedMotion) {
    section.classList.remove('anim-pending');
    return;
  }

  const spineLine = section.querySelector('.spine-line') as SVGLineElement | null;
  const pathTL = section.querySelector('.path-tl') as SVGPathElement | null;
  const pathBR = section.querySelector('.path-br') as SVGPathElement | null;

  if (!spineLine) return;

  const spineLength = spineLine.getAttribute('y2') ? parseFloat(spineLine.getAttribute('y2')!) : 500;
  spineLine.style.strokeDasharray = `${spineLength}`;
  spineLine.style.strokeDashoffset = `${spineLength}`;

  if (pathTL && pathBR) {
    pathTL.style.strokeDasharray = '70';
    pathTL.style.strokeDashoffset = '70';
    pathBR.style.strokeDasharray = '70';
    pathBR.style.strokeDashoffset = '70';
  }

  section.classList.add('anim-pending');

  requestAnimationFrame(() => {
    // 1. Draw Spine Line (0 -> 500ms)
    spineLine.style.transition = 'stroke-dashoffset 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
    spineLine.style.strokeDashoffset = '0';

    // 2. Pop in Markers as line reaches them
    const m1 = section.querySelector('.marker-1') as HTMLElement | null;
    const m2 = section.querySelector('.marker-2') as HTMLElement | null;
    const m3 = section.querySelector('.marker-3') as HTMLElement | null;

    setTimeout(() => {
      if (m1) m1.style.opacity = '1';
    }, 120);

    // 3. Draw Corner Brackets around Review.ai
    setTimeout(() => {
      if (pathTL && pathBR) {
        pathTL.style.transition = 'stroke-dashoffset 0.25s ease';
        pathBR.style.transition = 'stroke-dashoffset 0.25s ease';
        pathTL.style.strokeDashoffset = '0';
        pathBR.style.strokeDashoffset = '0';
      }
    }, 200);

    setTimeout(() => {
      if (m2) m2.style.opacity = '1';
    }, 320);

    // 4. Stagger Bullet List Items Fade Up
    const bullets = section.querySelectorAll('.role-bullets li');
    bullets.forEach((li, idx) => {
      setTimeout(() => {
        (li as HTMLElement).style.opacity = '1';
        (li as HTMLElement).style.transform = 'translateY(0)';
      }, 350 + idx * 70);
    });

    // 5. Skill Tags Fade In
    const skillTagBlocks = section.querySelectorAll('.skill-tags');
    skillTagBlocks.forEach((st) => {
      setTimeout(() => {
        (st as HTMLElement).style.opacity = '1';
      }, 350 + bullets.length * 70 + 100);
    });

    setTimeout(() => {
      if (m3) m3.style.opacity = '1';
    }, 550);

    // 6. Secondary Entry (Chambal) Fades In as a Block
    const secondaryEntry = section.querySelector('.secondary-entry') as HTMLElement | null;
    if (secondaryEntry) {
      setTimeout(() => {
        secondaryEntry.style.opacity = '1';
        section.classList.remove('anim-pending');
      }, 650);
    }
  });
}

// ─── Main Component Init ────────────────────────────────────────────

export function initExperienceSection(): void {
  const section = document.getElementById('experience-section');
  if (!section) return;

  buildExperienceDOM(section);
  alignTimelineSpine(section);

  // Initialize interactive blueprint grid canvas
  initExperienceGrid(section);

  window.addEventListener('resize', () => alignTimelineSpine(section));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          observer.unobserve(section);
          playEntranceAnimation(section);
        }
      });
    },
    { threshold: 0.25 }
  );

  observer.observe(section);
}
