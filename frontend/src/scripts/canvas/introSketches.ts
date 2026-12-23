/**
 * @file introSketches.ts
 * @description Technical linework sketches & architecture SVG showcase for the intro section.
 * Rendered in a middle-right sketch panel + rightmost SVG diagram panel.
 * Auto-cycles through all 5 projects with the corresponding text phrase highlighted,
 * middle canvas sketch, and right SVG diagram synced. On manual hover, pauses
 * the cycle to show the hovered project visuals, then resumes on mouse leave.
 * Monochrome only — white linework on black, no fills, no glow.
 * @module frontend/scripts/canvas
 */

// ─── Types ──────────────────────────────────────────────────────────

type SketchRenderer = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
) => void;

interface SketchConfig {
  phrase: string;
  render: SketchRenderer;
  /** Moment in the animation, in ms, that best stands alone as a still (reduced motion). */
  still: number;
}

// ─── SVG Paths for the 4 Projects ───────────────────────────────────

const SVG_PATHS: string[] = [
  './sqldoctor.svg',
  './urbanpinn.svg',
  './aeroml.svg',
  './pgtime.svg',
  './traceback-ai.svg'
];

// ─── Sketch Renderers ───────────────────────────────────────────────

/* Shared helpers for the animated About sketches */
const INK = 'rgba(245, 245, 247, 0.9)';
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

function sketchLabel(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left'): void {
  ctx.font = `${size}px monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

/**
 * Sketch 1: UrbanPINN — side view of a few buildings with wind streamlines
 * lifting over them, particles advecting faster with height (boundary-layer
 * profile) and a small eddy spinning in the wake of the tallest tower.
 */
function renderVelocityField(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  const baseAlpha = ctx.globalAlpha;
  const s = h / 275;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const ground = h * 0.82;
  const left = w * 0.05;
  const right = w * 0.95;
  const buildings = [
    { x: w * 0.3, bw: w * 0.1, bh: h * 0.28 },
    { x: w * 0.43, bw: w * 0.085, bh: h * 0.36 },
    { x: w * 0.555, bw: w * 0.12, bh: h * 0.2 }
  ];

  // Streamline height above ground at x for a line whose free-stream height is b
  const lift = (x: number, b: number): number => {
    let d = 0;
    for (const bd of buildings) {
      const c = bd.x + bd.bw / 2;
      const dx = Math.max(0, Math.abs(x - c) - bd.bw / 2);
      // flows rise smoothly ahead of the building and settle slowly in the wake
      const reach = x < c ? 26 * s : 46 * s;
      const g = Math.exp(-Math.pow(dx / reach, 2));
      // lift fades to zero ~1.6 tower-heights up; slope stays > -1 so streamlines never cross
      const fall = Math.max(0, 1 - b / (1.6 * bd.bh));
      d = Math.max(d, (bd.bh + 6 * s) * g * Math.pow(fall, 1.2));
    }
    return d;
  };
  const yAt = (x: number, b: number): number => ground - b - lift(x, b);

  // Ground and buildings
  ctx.lineWidth = 1.3;
  ctx.globalAlpha = baseAlpha;
  ctx.beginPath();
  ctx.moveTo(left, ground);
  ctx.lineTo(right, ground);
  ctx.stroke();
  for (const bd of buildings) {
    ctx.strokeRect(bd.x, ground - bd.bh, bd.bw, bd.bh);
  }

  // Streamlines
  const heights = [8, 26, 48, 74, 104, 138].map((v) => v * s);
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = baseAlpha * 0.3;
  for (const b of heights) {
    ctx.beginPath();
    for (let x = left; x <= right; x += 3) {
      const y = yAt(x, b);
      if (x === left) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Advecting particles: faster higher up (log-like wind profile)
  ctx.lineWidth = 1.6;
  const span = right - left;
  heights.forEach((b, i) => {
    const speed = (0.035 + 0.05 * Math.log1p(b / (20 * s))) * s;
    for (let k = 0; k < 3; k++) {
      const x = left + ((time * speed + k * (span / 3) + i * 37) % span);
      const tail = 7 * s;
      const x0 = Math.max(left, x - tail);
      const fade = Math.min(1, (x - left) / 20, (right - x) / 20);
      ctx.globalAlpha = baseAlpha * 0.9 * Math.max(0, fade);
      ctx.beginPath();
      ctx.moveTo(x0, yAt(x0, b));
      ctx.lineTo(x, yAt(x, b));
      ctx.stroke();
    }
  });

  // Recirculation eddy in the lee of the building cluster
  const lee = buildings[buildings.length - 1];
  const ex = lee.x + lee.bw + 15 * s;
  const ey = ground - lee.bh * 0.5;
  const er = 9 * s;
  const a0 = -(time / 520) % (Math.PI * 2);
  ctx.lineWidth = 1.1;
  ctx.globalAlpha = baseAlpha * 0.75;
  ctx.beginPath();
  ctx.arc(ex, ey, er, a0, a0 + Math.PI * 1.45);
  ctx.stroke();
  const tipA = a0;
  ctx.beginPath();
  ctx.arc(ex + Math.cos(tipA) * er, ey + Math.sin(tipA) * er, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = baseAlpha * 0.55;
  sketchLabel(ctx, 'wind →', left, h * 0.1, 9 * s);
  sketchLabel(ctx, '∇·u = 0', right, h * 0.1, 9 * s, 'right');
  ctx.globalAlpha = baseAlpha;
}

/**
 * Sketch 2: AeroML — inverse design. A thick symmetric airfoil takes discrete
 * gradient steps until it matches a dashed target section; flow particles
 * stream over the current shape.
 */
function renderAirfoil(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  const baseAlpha = ctx.globalAlpha;
  const s = h / 275;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const x0 = w * 0.16;
  const chord = w * 0.68;
  const cy = h * 0.54;
  const N = 44;

  // NACA-4-style section: camber m (max at p = 0.4), thickness t
  const section = (m: number, t: number): { up: [number, number][]; lo: [number, number][] } => {
    const p = 0.4;
    const up: [number, number][] = [];
    const lo: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const xc = (1 - Math.cos((i / N) * Math.PI)) / 2;
      const yt = 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1036 * xc ** 4);
      const yc = xc < p ? (m / (p * p)) * (2 * p * xc - xc * xc) : (m / ((1 - p) ** 2)) * (1 - 2 * p + 2 * p * xc - xc * xc);
      up.push([x0 + xc * chord, cy - (yc + yt) * chord]);
      lo.push([x0 + xc * chord, cy - (yc - yt) * chord]);
    }
    return { up, lo };
  };
  const drawSection = (sec: { up: [number, number][]; lo: [number, number][] }): void => {
    ctx.beginPath();
    sec.up.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    for (let i = sec.lo.length - 1; i >= 0; i--) ctx.lineTo(sec.lo[i][0], sec.lo[i][1]);
    ctx.closePath();
    ctx.stroke();
  };

  // Optimisation progress: 12 discrete steps, then hold
  const period = 5600;
  const ph = (time % period) / period;
  const steps = 12;
  const k = Math.min(steps, Math.floor(clamp01(ph / 0.68) * (steps + 1)));
  const u = 1 - Math.pow(1 - k / steps, 2);
  const m = 0.065 * u;
  const t = 0.2 + (0.11 - 0.2) * u;
  const done = k >= steps;
  const fadeOut = ph > 0.94 ? 1 - (ph - 0.94) / 0.06 : 1;

  // Target (dashed)
  ctx.globalAlpha = baseAlpha * 0.4;
  ctx.lineWidth = 1;
  ctx.setLineDash([3 * s, 4 * s]);
  drawSection(section(0.065, 0.11));
  ctx.setLineDash([]);

  // Current shape
  const cur = section(m, t);
  ctx.globalAlpha = baseAlpha * fadeOut;
  ctx.lineWidth = done ? 1.8 : 1.4;
  drawSection(cur);

  // Flow over the current shape: streamlines follow the upper / lower surface, decaying outward
  const surfaceAt = (pts: [number, number][], x: number): number => {
    if (x <= pts[0][0]) return cy;
    if (x >= pts[pts.length - 1][0]) return cy;
    for (let i = 1; i < pts.length; i++) {
      if (pts[i][0] >= x) {
        const [ax, ay] = pts[i - 1];
        const [bx, by] = pts[i];
        return ay + ((by - ay) * (x - ax)) / Math.max(1e-6, bx - ax);
      }
    }
    return cy;
  };
  const left = w * 0.04;
  const right = w * 0.96;
  const offsets = [-22, -46, 20, 42].map((v) => v * s);
  const yLine = (x: number, off: number): number => {
    const pts = off < 0 ? cur.up : cur.lo;
    const bump = surfaceAt(pts, x) - cy;
    return cy + off + bump * Math.exp(-Math.abs(off) / (40 * s));
  };
  ctx.lineWidth = 0.8;
  ctx.globalAlpha = baseAlpha * 0.28 * fadeOut;
  for (const off of offsets) {
    ctx.beginPath();
    for (let x = left; x <= right; x += 3) {
      const y = yLine(x, off);
      if (x === left) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.lineWidth = 1.6;
  const span = right - left;
  offsets.forEach((off, i) => {
    // flow is faster over the (cambered) upper surface
    const speed = (off < 0 ? 0.085 : 0.06) * s;
    for (let j = 0; j < 2; j++) {
      const x = left + ((time * speed + j * (span / 2) + i * 53) % span);
      const xa = Math.max(left, x - 7 * s);
      const fade = Math.max(0, Math.min(1, (x - left) / 20, (right - x) / 20));
      ctx.globalAlpha = baseAlpha * 0.9 * fade * fadeOut;
      ctx.beginPath();
      ctx.moveTo(xa, yLine(xa, off));
      ctx.lineTo(x, yLine(x, off));
      ctx.stroke();
    }
  });

  // Readout
  ctx.globalAlpha = baseAlpha * 0.6 * fadeOut;
  sketchLabel(ctx, `step ${String(k).padStart(2, '0')}/${steps}`, left, h * 0.88, 9 * s);
  sketchLabel(ctx, done ? '✓ target L/D' : 'L/D ↑', right, h * 0.88, 9 * s, 'right');
  ctx.globalAlpha = baseAlpha * 0.45;
  sketchLabel(ctx, '- - target', left, h * 0.12, 9 * s);
  ctx.globalAlpha = baseAlpha;
}

/**
 * Sketch 3: PGTime — every UPDATE to the live row drops the old version onto an
 * append-only timeline; then an AS OF cursor scrubs back to read a past version.
 */
function renderHistoryFork(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  const baseAlpha = ctx.globalAlpha;
  const s = h / 275;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const period = 7600;
  const ph = (time % period) / period;
  const fade = ph > 0.93 ? 1 - (ph - 0.93) / 0.07 : 1;

  const lineY = h * 0.74;
  const slots = 5;
  const slotX = (i: number): number => w * (0.17 + i * 0.165);
  const live = { x: w * 0.5, y: h * 0.2, bw: w * 0.36, bh: h * 0.11 };
  const mini = { bw: w * 0.1, bh: h * 0.055 };

  const drawRow = (cx: number, cy: number, bw: number, bh: number, cells: number): void => {
    ctx.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
    for (let c = 1; c < cells; c++) {
      const x = cx - bw / 2 + (bw * c) / cells;
      ctx.beginPath();
      ctx.moveTo(x, cy - bh / 2);
      ctx.lineTo(x, cy + bh / 2);
      ctx.stroke();
    }
  };

  // Timeline
  ctx.globalAlpha = baseAlpha * fade;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.07, lineY);
  ctx.lineTo(w * 0.93, lineY);
  ctx.stroke();
  // arrow head (time →)
  ctx.beginPath();
  ctx.moveTo(w * 0.93 - 6 * s, lineY - 4 * s);
  ctx.lineTo(w * 0.93, lineY);
  ctx.lineTo(w * 0.93 - 6 * s, lineY + 4 * s);
  ctx.stroke();

  // Live row (flashes on each update)
  const updWin = 0.1;
  let flash = 0;
  let landed = 0;
  for (let i = 0; i < slots; i++) {
    const st = 0.04 + i * updWin;
    if (ph >= st + updWin * 0.8) landed = i + 1;
    const lp = (ph - st) / (updWin * 0.8);
    if (lp >= 0 && lp < 1) {
      flash = Math.max(flash, 1 - lp * 3);
      // falling copy of the old version
      const e = easeInOut(lp);
      const fx = live.x + (slotX(i) - live.x) * e;
      const fy = live.y + (lineY - mini.bh / 2 - 6 * s - live.y) * e;
      const fw = live.bw + (mini.bw - live.bw) * e;
      const fh = live.bh + (mini.bh - live.bh) * e;
      ctx.globalAlpha = baseAlpha * 0.8 * fade;
      ctx.lineWidth = 1;
      drawRow(fx, fy, fw, fh, 3);
    }
  }
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = baseAlpha * fade;
  drawRow(live.x, live.y, live.bw, live.bh, 3);
  if (flash > 0) {
    ctx.globalAlpha = baseAlpha * 0.25 * flash * fade;
    ctx.fillRect(live.x - live.bw / 2, live.y - live.bh / 2, live.bw, live.bh);
  }
  ctx.globalAlpha = baseAlpha * 0.55 * fade;
  sketchLabel(ctx, 'live row', live.x, live.y - live.bh / 2 - 9 * s, 9 * s, 'center');
  if (flash > 0.2) sketchLabel(ctx, 'UPDATE', live.x + live.bw / 2 + 6 * s, live.y, 9 * s);

  // AS OF scrub phase
  const scrubStart = 0.6;
  const scrubEnd = 0.8;
  let cursorX = -1;
  let picked = -1;
  if (ph >= scrubStart) {
    const sp = easeInOut(clamp01((ph - scrubStart) / (scrubEnd - scrubStart)));
    const fromX = w * 0.9;
    const toX = slotX(1);
    cursorX = fromX + (toX - fromX) * sp;
    if (sp >= 1) picked = 1;
  }

  // Landed (append-only) versions
  for (let i = 0; i < landed; i++) {
    const x = slotX(i);
    const isPicked = i === picked;
    ctx.globalAlpha = baseAlpha * (isPicked ? 1 : cursorX >= 0 ? 0.45 : 0.8) * fade;
    ctx.lineWidth = isPicked ? 1.8 : 1;
    drawRow(x, lineY - mini.bh / 2 - 6 * s, mini.bw, mini.bh, 3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, lineY - 4 * s);
    ctx.lineTo(x, lineY + 4 * s);
    ctx.stroke();
    ctx.globalAlpha = baseAlpha * 0.55 * fade;
    sketchLabel(ctx, `v${i + 1}`, x, lineY + 13 * s, 9 * s, 'center');
  }

  // AS OF cursor
  if (cursorX >= 0) {
    ctx.globalAlpha = baseAlpha * fade;
    ctx.lineWidth = 1;
    ctx.setLineDash([3 * s, 3 * s]);
    ctx.beginPath();
    ctx.moveTo(cursorX, h * 0.46);
    ctx.lineTo(cursorX, lineY + 22 * s);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cursorX - 4 * s, h * 0.46 - 6 * s);
    ctx.lineTo(cursorX + 4 * s, h * 0.46 - 6 * s);
    ctx.lineTo(cursorX, h * 0.46);
    ctx.closePath();
    ctx.fill();
    sketchLabel(ctx, 'AS OF', cursorX + 7 * s, h * 0.46 - 4 * s, 9 * s);
  }
  ctx.globalAlpha = baseAlpha;
}

/**
 * Sketch 4: Traceback AI — a forward pulse runs through a multi-step agent graph,
 * the final step fails, then blame cascades backwards; ring size shows each
 * step's share, and the real culprit (an earlier tool call) lights up.
 */
function renderAgentTracer(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  const baseAlpha = ctx.globalAlpha;
  const s = h / 275;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  const nodes = [
    { x: w * 0.12, y: h * 0.4 }, // plan
    { x: w * 0.32, y: h * 0.24 }, // route
    { x: w * 0.42, y: h * 0.62 }, // tool call (culprit)
    { x: w * 0.6, y: h * 0.38 }, // retrieve
    { x: w * 0.76, y: h * 0.6 }, // draft
    { x: w * 0.9, y: h * 0.34 } // answer (fails)
  ];
  const path = [0, 1, 2, 3, 4, 5];
  const extraEdges: [number, number][] = [[1, 3], [0, 2]];
  const blame = [0.12, 0.3, 1, 0.42, 0.24, 0.16];
  const culprit = 2;

  const period = 6400;
  const ph = (time % period) / period;
  const fade = ph > 0.94 ? 1 - (ph - 0.94) / 0.06 : 1;
  const fwdEnd = 0.38;
  const failEnd = 0.46;
  const backEnd = 0.8;

  // Segment lengths along the forward path
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const a = nodes[path[i]];
    const b = nodes[path[i + 1]];
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    segs.push(l);
    total += l;
  }
  const pointAt = (d: number): { x: number; y: number; seg: number } => {
    let rem = Math.max(0, Math.min(total, d));
    for (let i = 0; i < segs.length; i++) {
      if (rem <= segs[i]) {
        const a = nodes[path[i]];
        const b = nodes[path[i + 1]];
        const t = rem / segs[i];
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, seg: i };
      }
      rem -= segs[i];
    }
    const last = nodes[path[path.length - 1]];
    return { x: last.x, y: last.y, seg: segs.length };
  };

  // Edges
  ctx.lineWidth = 0.9;
  ctx.globalAlpha = baseAlpha * 0.22 * fade;
  for (const [a, b] of extraEdges) {
    ctx.beginPath();
    ctx.moveTo(nodes[a].x, nodes[a].y);
    ctx.lineTo(nodes[b].x, nodes[b].y);
    ctx.stroke();
  }
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = baseAlpha * 0.55 * fade;
  for (let i = 0; i < path.length - 1; i++) {
    const a = nodes[path[i]];
    const b = nodes[path[i + 1]];
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Forward pass progress
  const fwd = clamp01(ph / fwdEnd);
  const head = pointAt(fwd * total);
  const reached = fwd >= 1 ? path.length : head.seg + 1;

  // Backward blame wave (distance measured from the end)
  const back = clamp01((ph - failEnd) / (backEnd - failEnd));
  const backHead = pointAt(total * (1 - easeInOut(back)));

  // Blame rings
  if (ph >= failEnd) {
    for (let i = 0; i < nodes.length; i++) {
      // a node is "reached" by the wave once the wave head has passed it
      const nodeDist = segs.slice(0, i).reduce((acc, v) => acc + v, 0);
      const waveDist = total * (1 - easeInOut(back));
      if (waveDist > nodeDist + 0.5) continue;
      const grow = easeOutCubic(clamp01((nodeDist - waveDist) / (total * 0.12) + 0.15));
      const r = (6 + 18 * blame[i]) * s * grow;
      const isC = i === culprit;
      ctx.lineWidth = isC ? 1.6 : 1;
      ctx.globalAlpha = baseAlpha * (isC ? 0.95 : 0.4) * fade;
      ctx.beginPath();
      ctx.arc(nodes[i].x, nodes[i].y, r, 0, Math.PI * 2);
      ctx.stroke();
      if (isC && back >= 1) {
        const pulse = (time % 1200) / 1200;
        ctx.globalAlpha = baseAlpha * 0.5 * (1 - pulse) * fade;
        ctx.beginPath();
        ctx.arc(nodes[i].x, nodes[i].y, r + 10 * s * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = baseAlpha * 0.8 * fade;
        sketchLabel(ctx, 'root cause', nodes[i].x, nodes[i].y + r + 11 * s, 9 * s, 'center');
      }
    }
  }

  // Nodes
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const visited = i < reached;
    ctx.globalAlpha = baseAlpha * (visited ? 0.95 : 0.4) * fade;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(n.x, n.y, 4.2 * s, 0, Math.PI * 2);
    ctx.stroke();
    if (visited) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, 1.8 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Failure mark on the last step
  if (ph >= fwdEnd) {
    const last = nodes[path[path.length - 1]];
    const blink = ph < failEnd ? (Math.floor(time / 140) % 2 === 0 ? 1 : 0.35) : 0.9;
    const xr = 5 * s;
    ctx.globalAlpha = baseAlpha * blink * fade;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(last.x + 9 * s, last.y - 9 * s - xr);
    ctx.lineTo(last.x + 9 * s + 2 * xr, last.y - 9 * s + xr);
    ctx.moveTo(last.x + 9 * s + 2 * xr, last.y - 9 * s - xr);
    ctx.lineTo(last.x + 9 * s, last.y - 9 * s + xr);
    ctx.stroke();
  }

  // Moving pulse: forward (solid) then backward (hollow)
  ctx.globalAlpha = baseAlpha * fade;
  if (ph < fwdEnd) {
    ctx.beginPath();
    ctx.arc(head.x, head.y, 3.2 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (ph >= failEnd && back < 1) {
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(backHead.x, backHead.y, 3.4 * s, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.globalAlpha = baseAlpha * 0.55 * fade;
  const caption = ph < fwdEnd ? 'agent run →' : ph < failEnd ? 'step 6 failed' : '← blame cascade';
  sketchLabel(ctx, caption, w * 0.06, h * 0.88, 9 * s);
  ctx.globalAlpha = baseAlpha;
}

/**
 * Sketch 0: SQL Doctor verifier gate — three candidate rewrites flow into a
 * hexagonal verifier; one passes through to a check, one bounces back.
 */
function renderVerifierGate(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.9)';
  ctx.fillStyle = 'rgba(245, 245, 247, 0.95)';
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const baseAlpha = ctx.globalAlpha; // crossfade alpha set by the manager

  const cx = w * 0.56;
  const cy = h * 0.5;
  const r = Math.min(w, h) * 0.17;

  // Hexagon gate
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Inputs: three candidate lanes, each entering the gate's left side at its own height
  const startX = w * 0.08;
  const gateX = cx - r * 0.87;
  const lanes = [h * 0.24, h * 0.5, h * 0.76];
  const entryY = (ly: number): number => cy + (ly - cy) * 0.32;
  ctx.globalAlpha = baseAlpha * 0.5;
  lanes.forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(startX, ly);
    ctx.bezierCurveTo(w * 0.24, ly, w * 0.26, entryY(ly), gateX, entryY(ly));
    ctx.stroke();
  });
  ctx.globalAlpha = baseAlpha;

  // Output: check mark to the right
  const okX = w * 0.9;
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.9, cy);
  ctx.lineTo(okX - 12, cy);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(okX - 8, cy);
  ctx.lineTo(okX - 3, cy + 5);
  ctx.lineTo(okX + 6, cy - 6);
  ctx.stroke();

  // Animated candidates: the middle one passes through, the outer two are rejected and bounce back
  const period = 2400;
  const lanePoint = (ly: number, u: number): [number, number] => {
    // point on the lane's bezier at parameter u (0..1)
    const p0x = startX, p1x = w * 0.24, p2x = w * 0.26, p3x = gateX;
    const p0y = ly, p1y = ly, p2y = entryY(ly), p3y = entryY(ly);
    const m = 1 - u;
    const x = m * m * m * p0x + 3 * m * m * u * p1x + 3 * m * u * u * p2x + u * u * u * p3x;
    const y = m * m * m * p0y + 3 * m * m * u * p1y + 3 * m * u * u * p2y + u * u * u * p3y;
    return [x, y];
  };
  lanes.forEach((ly, i) => {
    const t = ((time + i * 800) % period) / period;
    const passes = i === 1;
    let x: number;
    let y: number;
    if (passes) {
      if (t < 0.55) {
        [x, y] = lanePoint(ly, t / 0.55);
      } else {
        // through the gate and out to the check mark
        const u = (t - 0.55) / 0.45;
        x = gateX + (okX - 14 - gateX) * u;
        y = cy;
      }
    } else if (t < 0.55) {
      [x, y] = lanePoint(ly, t / 0.55);
    } else {
      // rejected: bounce back out along its lane, fading
      const u = (t - 0.55) / 0.45;
      [x, y] = lanePoint(ly, 1 - u * 0.7);
      ctx.globalAlpha = baseAlpha * (1 - u);
    }
    ctx.beginPath();
    ctx.arc(x, y, passes ? 3 : 2.5, 0, Math.PI * 2);
    if (passes) ctx.fill();
    else ctx.stroke();
    ctx.globalAlpha = baseAlpha;
  });
}

// ─── Sketch Configs ─────────────────────────────────────────────────

const SKETCH_CONFIGS: SketchConfig[] = [
  { phrase: 'SQL Doctor', render: renderVerifierGate, still: 1200 },
  { phrase: 'physics-informed neural network', render: renderVelocityField, still: 4000 },
  { phrase: 'reverse-designing airfoils', render: renderAirfoil, still: 4760 },
  { phrase: 'PostgreSQL extension', render: renderHistoryFork, still: 6460 },
  { phrase: 'tracer for LLM agents', render: renderAgentTracer, still: 5568 }
];

const SKETCH_LABELS: Record<string, string> = {
  'SQL Doctor': 'VERIFIER GATE // SQL DOCTOR',
  'physics-informed neural network': 'WIND OVER BUILDINGS // URBANPINN',
  'reverse-designing airfoils': 'INVERSE DESIGN // AEROML',
  'PostgreSQL extension': 'TIME TRAVEL // PGTIME',
  'tracer for LLM agents': 'BLAME CASCADE // TRACEBACK AI'
};

// ─── Auto-Cycling Sketch & SVG Manager ──────────────────────────────

const CYCLE_INTERVAL_MS = 3500;
const CROSSFADE_MS = 250;

export class IntroSketchManager {
  private panel: HTMLElement;
  private svgPanel: HTMLElement | null = null;

  private sketchCanvas: HTMLCanvasElement;
  private sketchCtx: CanvasRenderingContext2D;
  private labelEl: HTMLElement;
  private svgImgEl: HTMLImageElement | null = null;

  private activeIndex = 0;
  private activeSketch: SketchConfig;
  private fadeAlpha = 1;
  private crossfading = false;
  private nextIndex = -1;

  private rafId = 0;
  private paused = false;
  private loopStarted = false;
  private cycleTimerId = 0;
  private isManualHover = false;
  private calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  private sketchSize = 220;
  private boundSpans: Map<HTMLElement, number> = new Map();

  constructor(panel: HTMLElement, svgPanel?: HTMLElement) {
    this.panel = panel;
    this.svgPanel = svgPanel || null;

    // 1. Setup Canvas in Middle Panel
    this.sketchCanvas = document.createElement('canvas');
    this.sketchCanvas.className = 'intro-sketch-canvas';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.sketchCanvas.width = this.sketchSize * dpr;
    this.sketchCanvas.height = this.sketchSize * dpr;
    this.sketchCanvas.style.width = `${this.sketchSize}px`;
    this.sketchCanvas.style.height = `${this.sketchSize}px`;

    const ctx = this.sketchCanvas.getContext('2d');
    if (!ctx) throw new Error('Could not get sketch canvas context');
    this.sketchCtx = ctx;
    this.sketchCtx.scale(dpr, dpr);

    this.panel.appendChild(this.sketchCanvas);

    // Label below canvas
    this.labelEl = document.createElement('div');
    this.labelEl.className = 'intro-sketch-label';
    this.panel.appendChild(this.labelEl);

    // 2. Setup SVG Diagram Card in Rightmost Panel (Column 3)
    if (this.svgPanel) {
      const card = document.createElement('div');
      card.className = 'intro-svg-card';

      this.svgImgEl = document.createElement('img');
      this.svgImgEl.className = 'intro-svg-image';
      this.svgImgEl.src = SVG_PATHS[0];
      this.svgImgEl.alt = 'System Architecture Diagram';

      card.appendChild(this.svgImgEl);
      this.svgPanel.appendChild(card);
    }

    this.activeSketch = SKETCH_CONFIGS[0];
    this.updateLabel(0);
  }

  /**
   * Bind hoverable spans and start auto-cycling.
   */
  public bindSpans(container: HTMLElement): void {
    this.boundSpans.clear();

    for (let i = 0; i < SKETCH_CONFIGS.length; i++) {
      const config = SKETCH_CONFIGS[i];
      const span = container.querySelector(
        `[data-sketch="${config.phrase}"]`
      ) as HTMLElement | null;

      if (!span) continue;
      this.boundSpans.set(span, i);

      span.addEventListener('mouseenter', () => this.onManualEnter(i));
      span.addEventListener('mouseleave', () => this.onManualLeave());
      span.addEventListener('focus', () => this.onManualEnter(i));
      span.addEventListener('blur', () => this.onManualLeave());
    }

    this.highlightPhrase(0);
    this.startCycle();
    this.startRenderLoop();
  }

  // ─── Manual Hover ───────────────────────────────────────────────

  private onManualEnter(index: number): void {
    this.isManualHover = true;
    this.stopCycle();
    this.transitionTo(index);
  }

  private onManualLeave(): void {
    this.isManualHover = false;
    this.startCycle();
  }

  // ─── Auto-Cycle Timer ───────────────────────────────────────────

  private startCycle(): void {
    this.stopCycle();
    if (this.calm) return;
    this.cycleTimerId = window.setInterval(() => {
      if (this.isManualHover) return;
      const next = (this.activeIndex + 1) % SKETCH_CONFIGS.length;
      this.transitionTo(next);
    }, CYCLE_INTERVAL_MS);
  }

  private stopCycle(): void {
    if (this.cycleTimerId) {
      clearInterval(this.cycleTimerId);
      this.cycleTimerId = 0;
    }
  }

  // ─── Crossfade Transition ─────────────────────────────────────

  private transitionTo(index: number): void {
    if (index === this.activeIndex && this.nextIndex === -1 && !this.crossfading) return;
    if (this.calm) {
      this.show(index);
      this.drawSketch(SKETCH_CONFIGS[index].still);
      return;
    }
    this.nextIndex = index;
    this.crossfading = true;
  }

  /** Swaps the sketch, highlighted phrase, label and diagram together. */
  private show(index: number): void {
    this.activeIndex = index;
    this.activeSketch = SKETCH_CONFIGS[index];
    this.highlightPhrase(index);
    if (this.svgImgEl) this.svgImgEl.src = SVG_PATHS[index];
  }

  // ─── Phrase & Visual Sync ─────────────────────────────────────

  private highlightPhrase(index: number): void {
    this.boundSpans.forEach((_, span) => {
      span.classList.remove('sketch-active');
    });

    this.boundSpans.forEach((configIdx, span) => {
      if (configIdx === index) {
        span.classList.add('sketch-active');
      }
    });

    this.updateLabel(index);
  }

  private updateLabel(index: number): void {
    const phrase = SKETCH_CONFIGS[index].phrase;
    this.labelEl.textContent = SKETCH_LABELS[phrase] || phrase.toUpperCase();
  }

  // ─── Render Loop ──────────────────────────────────────────────

  private startRenderLoop(): void {
    if (this.calm) {
      this.drawSketch(this.activeSketch.still);
      return;
    }
    this.loopStarted = true;
    if (this.rafId || this.paused) return;
    this.renderLoop(performance.now());
  }

  /** Pause / resume the sketch render loop (used when the section leaves the viewport). */
  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused && this.loopStarted && !this.rafId) {
      this.rafId = requestAnimationFrame(this.renderLoop);
    }
  }

  private drawSketch(time: number): void {
    this.sketchCtx.clearRect(0, 0, this.sketchSize, this.sketchSize);
    this.sketchCtx.globalAlpha = Math.max(0, Math.min(1, this.fadeAlpha));
    this.activeSketch.render(this.sketchCtx, this.sketchSize, this.sketchSize, time);
    this.sketchCtx.globalAlpha = 1;
  }

  private renderLoop = (time: number): void => {
    if (this.crossfading) {
      if (this.nextIndex !== -1) {
        // Phase 1: Fade out
        this.fadeAlpha -= (16 / CROSSFADE_MS);
        if (this.fadeAlpha <= 0) {
          this.fadeAlpha = 0;
          this.show(this.nextIndex);
          this.nextIndex = -1;
        }
      } else {
        // Phase 2: Fade in
        this.fadeAlpha += (16 / CROSSFADE_MS);
        if (this.fadeAlpha >= 1) {
          this.fadeAlpha = 1;
          this.crossfading = false;
        }
      }
    }

    this.drawSketch(time);

    this.sketchCanvas.style.opacity = String(Math.max(0, Math.min(1, this.fadeAlpha)));

    // Sync SVG Image opacity during crossfade
    if (this.svgImgEl) {
      this.svgImgEl.style.opacity = String(Math.max(0, Math.min(1, this.fadeAlpha)));
    }

    this.rafId = this.paused ? 0 : requestAnimationFrame(this.renderLoop);
  };

  public destroy(): void {
    this.stopCycle();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.sketchCanvas.remove();
    this.labelEl.remove();
    if (this.svgImgEl) this.svgImgEl.remove();
  }
}
