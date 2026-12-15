/**
 * @file journal.ts
 * @description Field journal overlay for the Projects stamp wall.
 * Wide screens: the clicked stamp grows into a closed journal (FLIP from the stamp's
 * position), the cover swings open, and prev/next turn a 3D leaf to the next project.
 * Narrow screens: a single page that swipes between the notes and the sketch.
 * @module frontend/scripts
 */

import type Lenis from 'lenis';
import type { ProjectData } from './projects';
import { lookFor, staticStampHTML, stampVars, tapeHTML } from './stamps';

const NARROW_MAX = 880;
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const pad = (n: number): string => String(n).padStart(2, '0');

export class ProjectJournal {
  private root: HTMLElement;
  private stage: HTMLElement;
  private book: HTMLElement;
  private count: HTMLElement;
  private cur = -1;
  private busy = false;
  private W = 440;
  private H = 600;

  constructor(
    private projects: ProjectData[],
    private stampEl: (i: number) => HTMLElement | null,
    private lenis?: Lenis
  ) {
    this.root = document.createElement('div');
    this.root.className = 'journal';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', 'Project journal');
    this.root.setAttribute('aria-hidden', 'true');
    this.root.setAttribute('data-lenis-prevent', '');
    this.root.innerHTML = `
      <div class="journal-backdrop" data-close></div>
      <div class="book-stage" data-close><div class="book"></div></div>
      <div class="journal-controls">
        <button type="button" data-act="prev" aria-label="Previous project">‹ prev</button>
        <span class="journal-count" aria-live="polite"></span>
        <button type="button" data-act="next" aria-label="Next project">next ›</button>
        <button type="button" data-act="close" aria-label="Close journal">close ✕</button>
      </div>`;
    document.body.appendChild(this.root);

    this.stage = this.root.querySelector('.book-stage') as HTMLElement;
    this.book = this.root.querySelector('.book') as HTMLElement;
    this.count = this.root.querySelector('.journal-count') as HTMLElement;

    this.root.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.hasAttribute('data-close')) this.close();
      const act = t.closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'close') this.close();
      else if (act === 'next') this.turn(1);
      else if (act === 'prev') this.turn(-1);
    });
    window.addEventListener('keydown', (e) => {
      if (this.cur < 0) return;
      if (e.key === 'Escape') this.close();
      else if (e.key === 'ArrowRight') this.turn(1);
      else if (e.key === 'ArrowLeft') this.turn(-1);
    });
  }

  private narrow(): boolean {
    return window.innerWidth <= NARROW_MAX;
  }

  // ─── Page markup ──────────────────────────────────────────────────

  private versoHTML(p: ProjectData, extra = ''): string {
    const tapeSize = `font-size:${(this.W / 34).toFixed(1)}px`;
    return `<div class="side paper verso-side ${extra}"><div class="pg">
      <div class="pg-head"><span>Nº ${p.code} — field notes</span><span>Sanidhya</span></div>
      <div class="verso-stamp">${staticStampHTML(p, this.W * 0.56)}
        ${tapeHTML(`top:-.5em;left:-1.4em;transform:rotate(-30deg);${tapeSize}`)}
        ${tapeHTML(`bottom:-.5em;right:-1.4em;transform:rotate(-30deg);${tapeSize}`)}</div>
      <div class="hand-note">${p.stamp.note}<svg viewBox="0 0 44 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 8 C14 22 28 24 40 14 M33 12 L40 14 L38 21"/></svg></div>
      <figure class="verso-fig"><img src="${p.diagram}" alt="${p.title} system sketch" loading="lazy"></figure>
      <div class="pg-foot">— ${pad(this.projects.indexOf(p) * 2 + 1)} —</div>
    </div></div>`;
  }

  private rectoHTML(p: ProjectData, extra = ''): string {
    const links: string[] = [];
    const link = (href: string, label: string): string =>
      `<a class="r-link${links.length ? '' : ' primary'}" href="${href}" target="_blank" rel="noopener">${label} <span aria-hidden="true">↗</span></a>`;
    if (p.liveUrl) links.push(link(p.liveUrl, p.liveLabel ?? 'Live'));
    if (p.repoUrl) links.push(link(p.repoUrl, 'Code'));
    if (p.architectureImg) links.push(link(p.architectureImg, 'Architecture'));
    const metrics = p.metrics.length
      ? `<div class="r-metrics">${p.metrics.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`
      : '<div class="r-spacer"></div>';
    return `<div class="side paper recto-side ${extra}"><div class="pg">
      <div class="pg-head"><span>${p.caption}</span><span class="rubber ${p.status === 'IN PROGRESS' ? 'wip' : ''}">${p.status}</span></div>
      <h3 class="r-title">${p.title}</h3>
      <p class="r-desc">${p.desc}</p>
      <div class="r-label">NOTES</div>
      <ul class="r-notes">${p.notes.map((n) => `<li>${n}</li>`).join('')}</ul>
      ${metrics}
      <div class="r-tags">${p.tags.map((t) => `<span>${t}</span>`).join('')}</div>
      <div class="r-links">${links.join('')}</div>
      <div class="pg-foot">— ${pad(this.projects.indexOf(p) * 2 + 2)} —</div>
    </div></div>`;
  }

  private coverHTML(p: ProjectData): string {
    return `<div class="side cover-front" style="${stampVars(p)}">
      <span class="cover-label">FIELD JOURNAL</span>
      <div class="cover-stamp">${staticStampHTML(p, this.W * 0.6)}
        ${tapeHTML(`top:-.5em;left:-1.3em;transform:rotate(-32deg);font-size:${(this.W / 34).toFixed(1)}px`)}</div>
      <span class="cover-title">${p.title}</span><span class="cover-no">Nº ${p.code}</span>
    </div>`;
  }

  private mobilePagesHTML(p: ProjectData): string {
    return `<div class="m-pages">
        <div class="m-page">${this.rectoHTML(p)}<span class="m-hint" aria-hidden="true">swipe for the sketch →</span></div>
        <div class="m-page">${this.versoHTML(p)}</div>
      </div><div class="m-dots" aria-hidden="true"><i class="on"></i><i></i></div>`;
  }

  private wireDots(): void {
    const mp = this.book.querySelector<HTMLElement>('.m-pages');
    if (!mp) return;
    const dots = this.book.querySelectorAll('.m-dots i');
    mp.addEventListener('scroll', () => {
      const k = Math.round(mp.scrollLeft / mp.clientWidth);
      dots.forEach((d, j) => d.classList.toggle('on', j === k));
    }, { passive: true });
  }

  // ─── Layout ───────────────────────────────────────────────────────

  private sizeBook(): void {
    const vw = document.documentElement.clientWidth;
    if (this.narrow()) {
      this.W = Math.min(430, vw - 24);
      this.H = Math.min(this.W * 1.45, window.innerHeight - 160);
    } else {
      this.W = Math.floor(Math.min(470, (vw - 80) / 2, (window.innerHeight - 110) / 1.38));
      this.H = Math.round(this.W * 1.38);
    }
    this.stage.style.setProperty('--W', `${this.W}px`);
    this.stage.style.setProperty('--H', `${this.H}px`);
  }

  private buildBook(i: number): void {
    const p = this.projects[i];
    if (this.narrow()) {
      this.book.innerHTML = this.mobilePagesHTML(p);
      this.wireDots();
      return;
    }
    this.book.innerHTML = `
      <div class="page recto">${this.rectoHTML(p)}</div>
      <div class="cover">${this.coverHTML(p)}<div class="side back verso">${this.versoHTML(p)}</div></div>`;
  }

  /** Transform that lays the closed book over stamp i (transform-origin is the cover's centre). */
  private flipFrom(i: number): string {
    const el = this.stampEl(i);
    if (!el) return this.closedTransform();
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - window.innerWidth / 2;
    const dy = r.top + r.height / 2 - (window.innerHeight / 2 - 22);
    const s = Math.max(0.3, (r.width / this.W) * 0.9);
    return `translate(${dx - (this.narrow() ? 0 : this.W / 2)}px, ${dy}px) scale(${s}) rotate(${lookFor(this.projects[i]).pos.rot}deg)`;
  }

  private closedTransform(): string {
    return this.narrow() ? 'translateX(0)' : `translateX(${-this.W / 2}px)`;
  }

  private updateCount(): void {
    this.count.textContent = `${pad(this.cur + 1)} / ${pad(this.projects.length)}`;
  }

  private markOpen(prev: number, next: number): void {
    this.stampEl(prev)?.classList.remove('is-open');
    this.stampEl(next)?.classList.add('is-open');
  }

  // ─── Open / close / turn ──────────────────────────────────────────

  async open(i: number): Promise<void> {
    if (this.busy || this.cur >= 0) return;
    this.busy = true;
    this.cur = i;
    this.lenis?.stop();
    this.sizeBook();
    this.buildBook(i);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.book.classList.add('no-anim');
    this.book.classList.remove('open');
    this.book.style.transform = reduced ? this.closedTransform() : this.flipFrom(i);
    void this.book.offsetWidth;
    this.book.classList.remove('no-anim');

    this.stampEl(i)?.classList.add('is-open');
    this.root.classList.add('on');
    this.root.setAttribute('aria-hidden', 'false');
    this.updateCount();
    (this.root.querySelector('[data-act="close"]') as HTMLElement).focus({ preventScroll: true });

    if (this.narrow()) {
      this.book.style.transform = 'translateX(0)';
      await wait(650);
    } else {
      requestAnimationFrame(() => { this.book.style.transform = this.closedTransform(); });
      await wait(620);
      this.book.classList.add('open');
      this.book.style.transform = 'translateX(0)';
      await wait(950);
    }
    this.root.classList.add('opened');
    this.busy = false;
  }

  async close(): Promise<void> {
    if (this.busy || this.cur < 0) return;
    this.busy = true;
    this.root.classList.remove('opened');
    if (!this.narrow()) {
      // Show the current project on the cover before it shuts
      const front = this.book.querySelector('.cover-front');
      if (front) front.outerHTML = this.coverHTML(this.projects[this.cur]);
      this.book.classList.remove('open');
      this.book.style.transform = this.closedTransform();
      await wait(900);
    }
    this.book.style.transform = this.flipFrom(this.cur);
    this.root.classList.remove('on');
    this.root.setAttribute('aria-hidden', 'true');
    await wait(450);
    const stamp = this.stampEl(this.cur);
    stamp?.classList.remove('is-open');
    stamp?.focus({ preventScroll: true });
    this.cur = -1;
    this.lenis?.start();
    this.busy = false;
  }

  async turn(dir: 1 | -1): Promise<void> {
    if (this.busy || this.cur < 0) return;
    const n = this.projects.length;
    const ni = (this.cur + dir + n) % n;
    const p = this.projects[this.cur];
    const q = this.projects[ni];
    this.busy = true;

    if (this.narrow()) {
      this.book.style.transition = 'opacity .2s';
      this.book.style.opacity = '0';
      await wait(200);
      this.book.innerHTML = this.mobilePagesHTML(q);
      this.wireDots();
      this.markOpen(this.cur, ni);
      this.cur = ni;
      this.updateCount();
      this.book.style.opacity = '1';
      await wait(200);
      this.book.style.transition = '';
      this.busy = false;
      return;
    }

    const recto = this.book.querySelector('.recto') as HTMLElement;
    const verso = this.book.querySelector('.verso') as HTMLElement;
    const leaf = document.createElement('div');
    if (dir > 0) {
      // Right-hand leaf turns over to the left: front = current recto, back = next verso
      leaf.className = 'leaf fwd';
      leaf.innerHTML = this.rectoHTML(p) + this.versoHTML(q, 'back');
      this.book.appendChild(leaf);
      recto.innerHTML = this.rectoHTML(q);
      void leaf.offsetWidth;
      leaf.style.transform = 'rotateY(-180deg)';
      await wait(960);
      verso.innerHTML = this.versoHTML(q);
    } else {
      // Left-hand leaf turns back to the right: front = current verso, back = previous recto
      leaf.className = 'leaf bwd';
      leaf.innerHTML = this.versoHTML(p) + this.rectoHTML(q, 'back');
      this.book.appendChild(leaf);
      verso.innerHTML = this.versoHTML(q);
      void leaf.offsetWidth;
      leaf.style.transform = 'rotateY(180deg)';
      await wait(960);
      recto.innerHTML = this.rectoHTML(q);
    }
    leaf.remove();
    this.markOpen(this.cur, ni);
    this.cur = ni;
    this.updateCount();
    this.busy = false;
  }
}
