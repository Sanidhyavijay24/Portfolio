/**
 * @file contact.ts
 * @description Section 06 // CONTACT and the site footer: a white closing band that mirrors the
 * header. The email gathers from scattered dots, the links are full-width rows, and the two
 * resumes sit as sheets behind the footer rule with a tab each.
 * @module frontend/scripts/contact
 */

import { createSectionHeader } from './sectionHeader';

const EMAIL = 'sanidhyavijay2004@gmail.com';

const LINKS: [name: string, url: string, detail: string][] = [
  ['GitHub', 'https://github.com/Sanidhyavijay24', 'Sanidhyavijay24'],
  ['LinkedIn', 'https://www.linkedin.com/in/sanidhya-vijay-603a0035b/', 'sanidhya-vijay'],
  ['Kaggle', 'https://www.kaggle.com/sanidhyavijay24', 'sanidhyavijay24'],
  ['Phone', 'tel:+917014911610', '+91 7014911610']
];

/** The images are page one of each PDF: make them again whenever a PDF changes. */
const RESUMES = [
  { id: 'ai', role: 'AI Engineer', pdf: './Sanidhya_Vijay_Resume_AI_Engineer.pdf', image: './images/resume-ai.webp' },
  { id: 'ml', role: 'ML Engineer', pdf: './Sanidhya_Vijay_Resume_ML_Engineer.pdf', image: './images/resume-ml.webp' }
];

const NEW_TAB = 'target="_blank" rel="noopener noreferrer"';

function buildContactDOM(section: HTMLElement): void {
  const [user, domain] = EMAIL.split('@');
  section.innerHTML = `
    <div class="contact-email">
      <a href="mailto:${EMAIL}"><span>${user}</span><span>@${domain}</span></a>
      <canvas aria-hidden="true"></canvas>
    </div>
    <div class="contact-under">
      <button type="button" class="contact-copy"><span aria-live="polite">Copy address</span></button>
      <p><span class="contact-clock"></span>India (UTC+5:30)</p>
    </div>
    <div class="contact-main">
      <ul class="contact-links">
        ${LINKS.map(([name, url, detail]) => `<li><a href="${url}" ${url.startsWith('http') ? NEW_TAB : ''}><b>${name}</b><span>${detail}</span></a></li>`).join('')}
      </ul>
      <div class="contact-papers" role="group" aria-label="Resume">
        ${RESUMES.map(
          (r, i) => `
          <div class="paper${i ? '' : ' is-front'}">
            <button type="button" aria-pressed="${!i}">${r.role}</button>
            <a href="${r.pdf}" ${NEW_TAB} ${i ? 'tabindex="-1"' : ''} aria-label="Open the ${r.role} resume (PDF)">
              <img src="${r.image}" width="920" height="1120" loading="lazy" alt="">
            </a>
          </div>`
        ).join('')}
        <a class="paper-open" href="${RESUMES[0].pdf}" ${NEW_TAB}>Open PDF ↗</a>
      </div>
    </div>
    <footer class="contact-footer">
      <p>&copy; 2026 Sanidhya Vijay. All rights reserved.</p>
      <p>Designed &amp; built with Bun, TypeScript, and HTML Canvas.</p>
    </footer>`;
  section.prepend(createSectionHeader('06 // CONTACT'));
}

// ─── Email: scattered dots gather into the letters, as in the hero ──

/** How far outside the letters the dots start, in px. */
const BLEED = 70;
const DOT_GRID = 3.2;
const FLIGHT_MS = 900;
const SPREAD_MS = 750;

function sampleLetters(box: HTMLElement, link: HTMLElement, width: number, height: number): [number, number][] {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  const style = getComputedStyle(link);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const origin = box.getBoundingClientRect();
  const range = document.createRange();
  for (const span of link.children) {
    const text = span.textContent ?? '';
    range.selectNodeContents(span);
    const r = range.getBoundingClientRect();
    const m = ctx.measureText(text);
    ctx.fillText(text, r.left - origin.left, r.top - origin.top + (r.height + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
  }
  const { data } = ctx.getImageData(0, 0, width, height);
  const dots: [number, number][] = [];
  for (let y = DOT_GRID / 2; y < height; y += DOT_GRID) {
    for (let x = DOT_GRID / 2; x < width; x += DOT_GRID) {
      if (data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3] > 120) dots.push([x, y]);
    }
  }
  return dots;
}

function gatherEmail(box: HTMLElement): void {
  const link = box.querySelector('a') as HTMLElement;
  const canvas = box.querySelector('canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  const width = box.clientWidth;
  const height = link.offsetHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = width + BLEED * 2;
  const h = height + BLEED * 2;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  Object.assign(canvas.style, { width: `${w}px`, height: `${h}px`, left: `${-BLEED}px`, top: `${-BLEED}px` });

  const dots = sampleLetters(box, link, width, height).map(([x, y]) => {
    const angle = Math.random() * Math.PI * 2;
    const far = 12 + Math.random() ** 2 * BLEED;
    return { x, y, dx: Math.cos(angle) * far, dy: Math.sin(angle) * far, wait: (x / width) * SPREAD_MS * 0.7 + Math.random() * SPREAD_MS * 0.3 };
  });

  let from = 0;
  const frame = (now: number): void => {
    from ||= now;
    const t = now - from;
    ctx.setTransform(dpr, 0, 0, dpr, BLEED * dpr, BLEED * dpr);
    ctx.clearRect(-BLEED, -BLEED, w, h);
    ctx.fillStyle = '#080808';
    for (const d of dots) {
      const p = Math.min(1, Math.max(0, (t - d.wait) / FLIGHT_MS));
      const left = (1 - p) ** 3;
      const size = 1 + 1.7 * p;
      ctx.globalAlpha = 0.25 + 0.75 * p;
      ctx.fillRect(d.x + d.dx * left - size / 2, d.y + d.dy * left - size / 2, size, size);
    }
    if (t < FLIGHT_MS + SPREAD_MS) requestAnimationFrame(frame);
    else box.classList.remove('is-gathering');
  };
  requestAnimationFrame(frame);
}

function initEmail(section: HTMLElement, calm: boolean): void {
  const box = section.querySelector('.contact-email') as HTMLElement;
  if (!calm) {
    new IntersectionObserver(
      (entries, observer) => {
        if (!entries.some((en) => en.isIntersecting)) return;
        observer.disconnect();
        const settle = (): void => box.classList.remove('is-gathering');
        document.fonts.load('100px "Bebas Neue"').then(() => gatherEmail(box)).catch(settle);
      },
      { threshold: 0.6 }
    ).observe(box);
  }

  const link = box.querySelector('a') as HTMLAnchorElement;
  const button = section.querySelector('.contact-copy') as HTMLButtonElement;
  const label = button.firstElementChild as HTMLElement;
  let timer = 0;
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      label.textContent = 'Copied';
    } catch {
      label.textContent = "Couldn't copy";
    }
    window.clearTimeout(timer);
    timer = window.setTimeout(() => (label.textContent = 'Copy address'), 1800);
  };
  button.addEventListener('click', copy);
  link.addEventListener('click', copy);
}

// ─── Resumes: the front sheet drops behind the footer and is filed at the back ──

function initResumes(section: HTMLElement, calm: boolean): void {
  const papers = [...section.querySelectorAll<HTMLElement>('.paper')];
  const open = section.querySelector('.paper-open') as HTMLAnchorElement;
  const sheetOf = (paper: HTMLElement): HTMLAnchorElement => paper.querySelector('a') as HTMLAnchorElement;
  let busy = false;

  const bringForward = async (next: HTMLElement): Promise<void> => {
    const last = papers.find((p) => p.classList.contains('is-front')) as HTMLElement;
    if (next === last || busy) return;
    busy = true;
    papers.forEach((p) => p.querySelector('button')?.setAttribute('aria-pressed', String(p === next)));
    open.href = sheetOf(next).href;
    next.classList.add('is-next');
    if (!calm) {
      await last.animate([{ transform: 'none' }, { transform: 'translateY(105%)' }], { duration: 300, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)' }).finished;
    }
    next.classList.remove('is-next');
    papers.forEach((p) => {
      p.classList.toggle('is-front', p === next);
      sheetOf(p).tabIndex = p === next ? 0 : -1;
    });
    if (!calm) last.animate([{ transform: 'translate(20px, 105%)' }, {}], { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    busy = false;
  };

  papers.forEach((p) => {
    p.querySelector('button')?.addEventListener('click', () => bringForward(p));
    sheetOf(p).addEventListener('click', (e) => {
      if (p.classList.contains('is-front')) return;
      e.preventDefault();
      void bringForward(p);
    });
  });
}

// ─── Init ───────────────────────────────────────────────────────────

export function initContactSection(): void {
  const section = document.getElementById('contact-section');
  if (!section) return;
  buildContactDOM(section);

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  initEmail(section, calm);
  initResumes(section, calm);

  const clock = section.querySelector('.contact-clock') as HTMLElement;
  const tick = (): void => {
    const time = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    clock.textContent = `${time} in `;
  };

  // Only once the visitor gets near, so the build's prerendered copy has neither a stale time nor
  // hidden email letters
  new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      observer.disconnect();
      if (!calm) section.querySelector('.contact-email')?.classList.add('is-gathering');
      tick();
      window.setInterval(tick, 15_000);
    },
    { rootMargin: '400px 0px' }
  ).observe(section);
}
