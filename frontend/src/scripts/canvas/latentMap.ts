/**
 * @file latentMap.ts
 * @description Canvas engine for the Currently Exploring section: a 2D "embedding" where
 * each topic is a cluster of points. Points start as noise and settle into their clusters
 * (a fake fitting run), the cursor acts as a nearest-neighbour probe, and selecting a
 * cluster zooms the camera in and reveals its landmark labels.
 * @module frontend/scripts/canvas
 */

export interface LatentCluster {
  label: string;
  /** Centre and spread in normalised map coordinates (0..1). */
  x: number;
  y: number;
  sx: number;
  sy: number;
  points: number;
  placeholder: boolean;
  landmarks: string[];
}

interface LatentPoint {
  x: number; // settled position
  y: number;
  ix: number; // position before fitting
  iy: number;
  cluster: number; // index, or -1 for background noise, -2 for the bridge
  phase: number;
  size: number;
  delay: number;
}

interface LatentMapOptions {
  /** Pair of cluster indices joined by a faint trail of points. */
  bridge?: [number, number];
  onSelect: (index: number) => void;
  onReadout: (html: string) => void;
}

const TEXT = '242, 240, 234';
const ACCENT = '201, 65, 42';
const FIT_MS = 2600;
const EPOCHS = 200;

/** Small deterministic PRNG so the layout is the same on every visit. */
function prng(seed: number): () => number {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export class LatentMap {
  private ctx: CanvasRenderingContext2D;
  private pts: LatentPoint[] = [];
  private landmarkPos: [number, number][][] = [];
  private w = 0;
  private h = 0;
  private cam = { x: 0.5, y: 0.5, s: 1 };
  private target = { x: 0.5, y: 0.5, s: 1 };
  private probe: { X: number; Y: number } | null = null;
  private hovered = -1;
  private selected = -1;
  private fitStart = -1;
  private fitDone = false;
  private time = 0;
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private canvas: HTMLCanvasElement,
    private clusters: LatentCluster[],
    private opts: LatentMapOptions
  ) {
    this.ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    this.buildPoints();
    this.bindPointer();
    if (this.reduced) this.fitDone = true;
  }

  // ─── Layout ───────────────────────────────────────────────────────

  private buildPoints(): void {
    const rnd = prng(20);
    const gauss = (): number => {
      const u = Math.max(rnd(), 1e-9);
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rnd());
    };
    const push = (x: number, y: number, cluster: number, size: number): void => {
      this.pts.push({ x, y, ix: 0.04 + rnd() * 0.92, iy: 0.04 + rnd() * 0.92, cluster, phase: rnd() * 7, size, delay: rnd() * 0.35 });
    };

    this.clusters.forEach((c, ci) => {
      for (let k = 0; k < c.points; k++) {
        // a denser core plus a looser halo reads more like a real embedding than one gaussian
        const core = rnd() < 0.55 ? 0.55 : 1.15;
        push(c.x + gauss() * c.sx * core, c.y + gauss() * c.sy * core, ci, rnd() < 0.12 ? 2.2 : 1.5);
      }
      // landmarks sit on a ring inside the cluster
      this.landmarkPos[ci] = c.landmarks.map((_, k) => {
        const a = (k / c.landmarks.length) * Math.PI * 2 + 0.7;
        // with many landmarks, alternate two rings so neighbouring labels don't collide
        const r = c.landmarks.length > 5 && k % 2 ? 1.5 : 0.95;
        return [c.x + Math.cos(a) * c.sx * r, c.y + Math.sin(a) * c.sy * r];
      });
    });

    for (let k = 0; k < 280; k++) push(rnd(), rnd(), -1, 1.3);

    const b = this.opts.bridge;
    if (b) {
      const [p, q] = [this.clusters[b[0]], this.clusters[b[1]]];
      const mx = (p.x + q.x) / 2 - 0.06;
      const my = (p.y + q.y) / 2;
      for (let k = 0; k < 70; k++) {
        const t = rnd();
        const x = (1 - t) ** 2 * p.x + 2 * (1 - t) * t * mx + t ** 2 * q.x;
        const y = (1 - t) ** 2 * p.y + 2 * (1 - t) * t * my + t ** 2 * q.y;
        push(x + gauss() * 0.012, y + gauss() * 0.012, -2, 1.3);
      }
    }
  }

  resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = width;
    this.h = height;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Start the fitting animation (once). */
  fit(): void {
    if (this.fitStart < 0 && !this.fitDone) this.fitStart = performance.now();
  }

  // ─── Camera & selection ───────────────────────────────────────────

  /** Wide screens keep the zoomed cluster left of the info panel. */
  private focusX(): number {
    return this.w > 880 ? 0.36 : 0.5;
  }

  select(index: number): void {
    this.selected = index;
    if (index < 0) {
      this.target = { x: 0.5, y: 0.5, s: 1 };
    } else {
      const c = this.clusters[index];
      const s = c.placeholder ? 2 : 2.3;
      this.target = { x: c.x - (this.focusX() - 0.5) / s, y: c.y, s };
    }
    this.opts.onSelect(index);
  }

  private sx(x: number): number {
    return (x - this.cam.x) * this.cam.s * this.w + this.w / 2;
  }
  private sy(y: number): number {
    return (y - this.cam.y) * this.cam.s * this.h + this.h / 2;
  }
  private ux(X: number): number {
    return (X - this.w / 2) / (this.cam.s * this.w) + this.cam.x;
  }
  private uy(Y: number): number {
    return (Y - this.h / 2) / (this.cam.s * this.h) + this.cam.y;
  }

  /** Cluster under a screen point, if any. */
  private hit(X: number, Y: number): number {
    const x = this.ux(X);
    const y = this.uy(Y);
    let best = -1;
    let bestD = Infinity;
    this.clusters.forEach((c, i) => {
      const d = Math.hypot((x - c.x) / (c.sx * 2.2), (y - c.y) / (c.sy * 2.2));
      if (d < 1 && d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  private bindPointer(): void {
    const local = (e: PointerEvent): { X: number; Y: number } => {
      const r = this.canvas.getBoundingClientRect();
      return { X: e.clientX - r.left, Y: e.clientY - r.top };
    };
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      this.probe = local(e);
      this.hovered = this.hit(this.probe.X, this.probe.Y);
      this.canvas.style.cursor = this.hovered >= 0 ? 'pointer' : 'crosshair';
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.probe = null;
      this.hovered = -1;
    });
    this.canvas.addEventListener('click', (e) => {
      const r = this.canvas.getBoundingClientRect();
      const i = this.hit(e.clientX - r.left, e.clientY - r.top);
      this.select(i >= 0 && i !== this.selected ? i : -1);
    });
  }

  // ─── Render ───────────────────────────────────────────────────────

  render(now: number, steps = 1): void {
    const { ctx, w, h } = this;
    if (!w) return;
    this.time += this.reduced ? 0 : 0.01 * steps;

    let fit = 1;
    if (!this.fitDone) {
      fit = this.fitStart < 0 ? 0 : Math.min(1, (now - this.fitStart) / FIT_MS);
      if (fit >= 1) this.fitDone = true;
    }
    const k = this.reduced ? 1 : 1 - 0.92 ** steps;
    this.cam.x += (this.target.x - this.cam.x) * k;
    this.cam.y += (this.target.y - this.cam.y) * k;
    this.cam.s += (this.target.s - this.cam.s) * k;
    const zoom = Math.min(1, Math.max(0, (this.cam.s - 1.2) / 0.8));

    ctx.clearRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let g = 0; g <= 10; g++) {
      const X = this.sx(g / 10);
      const Y = this.sy(g / 10);
      ctx.moveTo(X, 0);
      ctx.lineTo(X, h);
      ctx.moveTo(0, Y);
      ctx.lineTo(w, Y);
    }
    ctx.stroke();

    // Points
    const near: { X: number; Y: number; c: number; d: number }[] = [];
    const ease = (t: number): number => 1 - (1 - t) ** 3;
    for (const p of this.pts) {
      const t = ease(Math.min(1, Math.max(0, (fit - p.delay) / (1 - 0.35))));
      const drift = this.fitDone ? 0.0022 : 0;
      const x = p.ix + (p.x - p.ix) * t + Math.sin(this.time + p.phase) * drift;
      const y = p.iy + (p.y - p.iy) * t + Math.cos(this.time * 0.8 + p.phase) * drift;
      const X = this.sx(x);
      const Y = this.sy(y);
      if (X < -4 || X > w + 4 || Y < -4 || Y > h + 4) continue;

      const c = p.cluster >= 0 ? this.clusters[p.cluster] : null;
      let a: number;
      if (!c) a = p.cluster === -2 ? 0.3 : 0.12;
      else if (c.placeholder) a = 0.3;
      else a = 0.55;
      if (this.selected >= 0 && p.cluster !== this.selected) a *= 0.45;
      if (p.cluster >= 0 && (p.cluster === this.selected || p.cluster === this.hovered)) a = 0.95;
      // before fitting finishes everything looks like the same grey noise
      a = 0.18 + (a - 0.18) * t;

      ctx.fillStyle = c && c.placeholder && t > 0.5 ? `rgba(${ACCENT}, ${a})` : `rgba(${TEXT}, ${a})`;
      const s = p.size * (1 + zoom * 0.35);
      ctx.fillRect(X - s / 2, Y - s / 2, s, s);

      if (this.probe) {
        const d = Math.hypot(X - this.probe.X, Y - this.probe.Y);
        if (d < 90) near.push({ X, Y, c: p.cluster, d });
      }
    }

    if (fit >= 0.85) this.drawLabels(Math.min(1, (fit - 0.85) / 0.15), zoom);

    // Probe: lines to the nearest neighbours
    if (this.probe) {
      near.sort((a, b) => a.d - b.d);
      ctx.strokeStyle = `rgba(${TEXT}, 0.22)`;
      ctx.beginPath();
      for (const n of near.slice(0, 10)) {
        ctx.moveTo(this.probe.X, this.probe.Y);
        ctx.lineTo(n.X, n.Y);
      }
      ctx.stroke();
      ctx.strokeStyle = `rgba(${TEXT}, 0.65)`;
      ctx.beginPath();
      ctx.arc(this.probe.X, this.probe.Y, 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    this.opts.onReadout(this.readout(fit, near));
  }

  private drawLabels(alpha: number, zoom: number): void {
    const { ctx } = this;
    this.clusters.forEach((c, i) => {
      const X = this.sx(c.x);
      const Y = this.sy(c.y);
      if (c.placeholder) {
        const rx = c.sx * 2.4 * this.w * this.cam.s;
        const ry = c.sy * 2.4 * this.h * this.cam.s;
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = `rgba(${ACCENT}, ${0.45 * alpha})`;
        ctx.beginPath();
        ctx.ellipse(X, Y, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        // label sits above the halo so it never runs under the info panel
        ctx.fillStyle = `rgba(${ACCENT}, ${0.85 * alpha})`;
        ctx.font = '10.5px "JetBrains Mono", monospace';
        const tw = ctx.measureText(c.label).width;
        ctx.fillText(c.label, X - tw / 2, Y - ry - 8);
      } else {
        const on = i === this.selected || i === this.hovered;
        const lx = X + c.sx * this.w * this.cam.s * 1.3;
        const ly = Y - c.sy * this.h * this.cam.s * 1.5;
        ctx.strokeStyle = `rgba(${TEXT}, ${(on ? 0.7 : 0.35) * alpha})`;
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(lx, ly);
        ctx.lineTo(lx + 14, ly);
        ctx.stroke();
        ctx.fillStyle = `rgba(${TEXT}, ${alpha})`;
        ctx.font = `${on ? 600 : 500} 12px "JetBrains Mono", monospace`;
        ctx.fillText(c.label, lx + 18, ly + 4);
      }
      // Landmarks appear only once zoomed into this cluster
      // on narrow screens the panel already lists the unexplored ideas, and eight labels don't fit
      const crowded = c.placeholder && this.w <= 880;
      if (i === this.selected && zoom > 0 && !crowded) this.drawLandmarks(i, zoom, c.placeholder ? ACCENT : TEXT);
    });
  }

  private drawLandmarks(i: number, zoom: number, rgb: string): void {
    const { ctx } = this;
    ctx.font = '11px "JetBrains Mono", monospace';
    this.clusters[i].landmarks.forEach((name, k) => {
      const [mx, my] = this.landmarkPos[i][k];
      const MX = this.sx(mx);
      const MY = this.sy(my);
      ctx.fillStyle = `rgba(${rgb}, ${zoom})`;
      ctx.beginPath();
      ctx.arc(MX, MY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(${rgb}, ${0.4 * zoom})`;
      ctx.beginPath();
      ctx.arc(MX, MY, 7, 0, Math.PI * 2);
      ctx.stroke();
      const tw = ctx.measureText(name).width;
      ctx.fillStyle = `rgba(6, 6, 6, ${0.75 * zoom})`;
      ctx.fillRect(MX + 10, MY - 9, tw + 10, 17);
      ctx.fillStyle = `rgba(${TEXT}, ${0.92 * zoom})`;
      ctx.fillText(name, MX + 15, MY + 4);
    });
  }

  private readout(fit: number, near: { c: number }[]): string {
    if (fit < 1) return `fitting · epoch <b>${Math.round(fit * EPOCHS)}</b> / ${EPOCHS}`;
    if (!this.probe) {
      const real = this.clusters.filter((c) => !c.placeholder).length;
      const open = this.clusters.length - real;
      return `${this.pts.length} points · ${real} clusters · ${open} unexplored region${open === 1 ? '' : 's'}`;
    }
    const counts = new Map<number, number>();
    for (const n of near.slice(0, 15)) if (n.c >= 0) counts.set(n.c, (counts.get(n.c) ?? 0) + 1);
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    const name = top ? this.clusters[top[0]].label : 'noise';
    const x = this.ux(this.probe.X).toFixed(2);
    const y = (1 - this.uy(this.probe.Y)).toFixed(2);
    return `probe (${x}, ${y}) → nearest: <b>${name}</b>`;
  }
}
