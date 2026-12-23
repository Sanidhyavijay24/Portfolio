/**
 * @file recognition.ts
 * @description Recognition section (05 // RECOGNITION): an open display cabinet
 * (machines/cabinet.js) with one drawn piece per credential, a list of the pieces and the
 * details of the chosen one. The cabinet tours its pieces until the visitor picks one.
 * @module frontend/scripts/recognition
 */

import { createSectionHeader } from './sectionHeader';
import { addStipple } from './machines/stage';

interface Credential {
  /** Matches data-piece in the drawing. */
  id: string;
  name: string;
  tag: string;
  kicker: string;
  title: string;
  text?: string;
  /** Second line in monospace: a stack or an identifier. */
  mono?: string;
  /** [name, value, link] */
  rows?: [string, string, string?][];
  link?: [label: string, url: string];
}

const KAGGLE = 'https://www.kaggle.com/sanidhyavijay24';
const NOTEBOOK = 'https://www.kaggle.com/code/sanidhyavijay24';

/** The Kaggle numbers are also drawn into the cabinet: update RANK and PILE in cabinet.js with them. */
const CREDENTIALS: Credential[] = [
  {
    id: 'paper',
    name: 'Edge-cloud paper',
    tag: 'IEEE',
    kicker: 'Publication · Lead author',
    title: 'Privacy-Preserving Edge–Cloud Framework',
    text: 'WcCST 2026',
    mono: 'doi.org/10.1109/WcCST67302.2026.11496296',
    link: ['Read on IEEE Xplore', 'https://ieeexplore.ieee.org/document/11496296']
  },
  {
    id: 'pgtime',
    name: 'pgtime',
    tag: 'Author',
    kicker: 'Open source · Author',
    title: 'pgtime',
    text: 'C-based temporal table extension for PostgreSQL with no app changes',
    mono: 'C / PostgreSQL',
    link: ['Repository', 'https://github.com/Sanidhyavijay24/pgtime']
  },
  {
    id: 'xgboost',
    name: 'XGBoost',
    tag: 'Contributor',
    kicker: 'Open source · Contributor',
    title: 'XGBoost',
    text: 'Gradient boosting framework · R/Python integration',
    mono: 'C++ / CUDA',
    link: ['Repository', 'https://github.com/dmlc/xgboost']
  },
  {
    id: 'inventree',
    name: 'InvenTree',
    tag: 'Contributor',
    kicker: 'Open source · Contributor',
    title: 'InvenTree',
    text: 'Inventory management system · bug squashing',
    mono: 'Python / Django',
    link: ['Repository', 'https://github.com/inventree/InvenTree']
  },
  {
    id: 'rank',
    name: 'Kaggle rank',
    tag: 'Top 2%',
    kicker: 'Kaggle · Notebooks Expert',
    title: '1,300 of 62,000',
    text: 'Notebooks Expert, top 2%. Highest ever: #1,293.',
    link: ['Kaggle profile', KAGGLE]
  },
  {
    id: 'medals',
    name: 'Kaggle medals',
    tag: '7 bronze',
    kicker: 'Kaggle · Medals',
    title: 'Seven bronze',
    text: '295 upvotes · 241 forks',
    link: ['Kaggle profile', KAGGLE]
  },
  {
    id: 'notebooks',
    name: 'Top notebooks',
    tag: '185 upvotes',
    kicker: 'Kaggle · Thickness is upvotes',
    title: 'Five top notebooks',
    rows: [
      ['NDR_trial1', '57', `${NOTEBOOK}/ndr-trial1`],
      ['Arrhenius Kinetics + TTA', '47', `${NOTEBOOK}/arrhenius-kinetics-tta-0-09831`],
      ['ROGII: Geostat, Softmax NCC Hybrid', '34', `${NOTEBOOK}/9-946-rogii-geostat-softmax-ncc-hybrid`],
      ['Adaptive_blending', '24', `${NOTEBOOK}/adaptive-blending-auc-0-95410`],
      ['MedGemma 1.5: Longitudinal X-Ray Analysis', '23', `${NOTEBOOK}/medgemma-1-5-longitudinal-x-ray-analysis`]
    ]
  },
  { id: 'trilytics', name: 'Trilytics 2025', tag: 'Finalist', kicker: 'Competition', title: 'Trilytics 2025', text: 'National Finalist' },
  {
    id: 'certificates',
    name: 'Certificates',
    tag: 'IBM, AWS',
    kicker: 'Certifications',
    title: 'Four certificates',
    rows: [
      ['Python for Data Science', 'IBM'],
      ['Data Analysis with Python', 'IBM'],
      ['Databases and SQL', 'IBM'],
      ['Cloud Foundations', 'AWS']
    ]
  }
];

/** How long the tour stays on each piece. */
const STAY_MS = 4200;

// ─── Markup ─────────────────────────────────────────────────────────

const anchor = (url: string, label: string): string => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

function detailHTML(c: Credential, chosen: boolean): string {
  const rows = c.rows?.map(([name, value, url]) => `<li>${url ? anchor(url, name) : `<span>${name}</span>`}<b>${value}</b></li>`).join('');
  return `
    <div class="cabinet-detail${chosen ? ' is-on' : ''}" data-detail="${c.id}">
      <p class="cabinet-kicker">${c.kicker}</p>
      <h3>${c.title}</h3>
      ${c.text ? `<p>${c.text}</p>` : ''}
      ${c.mono ? `<p class="cabinet-mono">${c.mono}</p>` : ''}
      ${rows ? `<ul class="cabinet-rows">${rows}</ul>` : ''}
      ${c.link ? `<p class="cabinet-link">${anchor(c.link[1], `${c.link[0]} ↗`)}</p>` : ''}
    </div>`;
}

function buildRecognitionDOM(section: HTMLElement): void {
  section.innerHTML = '';
  section.appendChild(createSectionHeader('05 // RECOGNITION'));

  const layout = document.createElement('div');
  layout.className = 'cabinet-layout';
  layout.innerHTML = `
    <div>
      <div class="project-machine cabinet"></div>
      <p class="cabinet-hint">Choose a piece to pick it up.</p>
    </div>
    <div class="cabinet-side">
      <div class="cabinet-details">${CREDENTIALS.map((c, i) => detailHTML(c, i === 0)).join('')}</div>
      <div class="cabinet-list" role="group" aria-label="Pieces in the cabinet">
        ${CREDENTIALS.map((c, i) => `<button type="button" data-item="${c.id}" aria-pressed="${i === 0}"><span>${c.name}</span><i>${c.tag}</i></button>`).join('')}
      </div>
    </div>`;
  section.appendChild(layout);
}

// ─── Pieces with a mechanism of their own ───────────────────────────

type Dial = { c: number[]; x: number[]; y: number[] };

/** Returns what to play when a piece is chosen, keyed by piece. */
function mechanisms(cabinet: HTMLElement, dial: Dial, calm: boolean): Record<string, () => void> {
  const player = (ms: number, draw: (t: number) => void) => {
    let rafId = 0;
    return (): void => {
      cancelAnimationFrame(rafId);
      if (calm) return;
      let from = 0;
      const step = (now: number): void => {
        from ||= now;
        const t = Math.min(1, (now - from) / ms);
        draw(1 - (1 - t) ** 3);
        if (t < 1) rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
    };
  };

  const carriage = cabinet.querySelector('[data-carriage]') as SVGGElement;
  const [dx, dy] = [Number(carriage.dataset.dx), Number(carriage.dataset.dy)];
  const climb = (t: number): void => carriage.setAttribute('transform', `translate(${dx * (1 - t)} ${dy * (1 - t)})`);

  // The clock winds back twelve hours and lands on ten past ten again
  const hands = cabinet.querySelector('[data-hands]') as SVGPathElement;
  const wind = (t: number): void => {
    const minutes = 610 - 720 * (t % 1);
    const hand = (turns: number, length: number): string => {
      const x = Math.sin(turns * Math.PI * 2) * length;
      const y = -Math.cos(turns * Math.PI * 2) * length;
      return `M${dial.c}L${dial.c[0] + dial.x[0] * x + dial.y[0] * y} ${dial.c[1] + dial.x[1] * x + dial.y[1] * y}`;
    };
    hands.setAttribute('d', hand(minutes / 60, 13) + hand(minutes / 720, 8));
  };
  wind(1);

  return { rank: player(1500, climb), pgtime: player(2600, wind) };
}

// ─── Init ───────────────────────────────────────────────────────────

export function initRecognitionSection(): void {
  const section = document.getElementById('recognition-section');
  if (!section) return;
  buildRecognitionDOM(section);

  const cabinet = section.querySelector('.cabinet') as HTMLElement;
  const buttons = [...section.querySelectorAll<HTMLElement>('[data-item]')];
  const details = [...section.querySelectorAll<HTMLElement>('[data-detail]')];
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pieces: SVGElement[] = [];
  let play: Record<string, () => void> = {};
  let chosen = 0;
  let touring = !calm;
  let inView = false;
  let timer = 0;

  const show = (index: number): void => {
    chosen = index;
    const { id } = CREDENTIALS[index];
    pieces.forEach((p) => p.classList.toggle('is-on', p.dataset.piece === id));
    details.forEach((d) => d.classList.toggle('is-on', d.dataset.detail === id));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.item === id)));
    play[id]?.();
  };
  const pick = (id: string | undefined): void => {
    endTour();
    const index = CREDENTIALS.findIndex((c) => c.id === id);
    if (index !== chosen) show(index);
  };

  const tour = (): void => {
    window.clearTimeout(timer);
    if (!touring || !inView || !pieces.length) return;
    timer = window.setTimeout(() => {
      show((chosen + 1) % CREDENTIALS.length);
      tour();
    }, STAY_MS);
  };
  const endTour = (): void => {
    touring = false;
    window.clearTimeout(timer);
  };

  buttons.forEach((b) => b.addEventListener('click', () => pick(b.dataset.item)));
  section.addEventListener('focusin', endTour);

  const draw = async (): Promise<void> => {
    try {
      const { DIAL, figure } = await import('./machines/cabinet.js');
      addStipple(section);
      cabinet.innerHTML = figure();
      pieces = [...cabinet.querySelectorAll<SVGElement>('[data-piece]')];
      pieces.forEach((p) => p.addEventListener('click', () => pick(p.dataset.piece)));
      play = mechanisms(cabinet, DIAL, calm);
      show(chosen);
      tour();
    } catch (err) {
      console.error('Could not load the cabinet', err);
    }
  };

  // Fetched shortly before the section scrolls into view, which also keeps the drawing out of the
  // build's prerendered copy
  const approach = new IntersectionObserver(
    (entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      approach.disconnect();
      void draw();
    },
    { rootMargin: '600px 0px' }
  );
  approach.observe(section);

  new IntersectionObserver(
    (entries) => {
      inView = entries[entries.length - 1].isIntersecting;
      tour();
    },
    { threshold: 0.35 }
  ).observe(cabinet);
}
