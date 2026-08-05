/**
 * @file introSketches.ts
 * @description Technical linework sketches & architecture SVG showcase for the intro section.
 * Rendered in a middle-right sketch panel + rightmost SVG diagram panel.
 * Auto-cycles through all 4 projects with the corresponding text phrase highlighted,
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
}

// ─── SVG Paths for the 4 Projects ───────────────────────────────────

const SVG_PATHS: string[] = [
  './urbanpinn.svg',
  './aeroml.svg',
  './pgtime.svg',
  './traceback-ai.svg'
];

// ─── Sketch Renderers ───────────────────────────────────────────────

/**
 * Sketch 1: Coherent velocity field — 4x4 grid of arrows following
 * a smooth flow direction that curves across the grid.
 */
function renderVelocityField(ctx: CanvasRenderingContext2D, w: number, h: number, _time: number): void {
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.9)';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';

  const cols = 4;
  const rows = 4;
  const cellW = w / (cols + 1);
  const cellH = h / (rows + 1);
  const arrowLen = Math.min(cellW, cellH) * 0.55;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = cellW * (c + 1);
      const cy = cellH * (r + 1);

      const nx = c / (cols - 1);
      const ny = r / (rows - 1);

      const baseAngle = nx * (Math.PI / 3);
      const verticalBend = (ny - 0.5) * (Math.PI / 5);
      const angle = baseAngle + verticalBend;

      const dx = Math.cos(angle) * arrowLen;
      const dy = Math.sin(angle) * arrowLen;

      const startX = cx - dx * 0.5;
      const startY = cy - dy * 0.5;
      const endX = cx + dx * 0.5;
      const endY = cy + dy * 0.5;

      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(endX, endY);
      ctx.stroke();

      const headLen = arrowLen * 0.25;
      const headAngle = Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(
        endX - headLen * Math.cos(angle - headAngle),
        endY - headLen * Math.sin(angle - headAngle)
      );
      ctx.lineTo(endX, endY);
      ctx.lineTo(
        endX - headLen * Math.cos(angle + headAngle),
        endY - headLen * Math.sin(angle + headAngle)
      );
      ctx.stroke();
    }
  }
}

/**
 * Sketch 2: Airfoil cross-section — teardrop shape with curved top,
 * flat-ish bottom, pointed trailing edge, and 2-3 thin airflow lines.
 */
function renderAirfoil(ctx: CanvasRenderingContext2D, w: number, h: number, _time: number): void {
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.9)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';

  const cx = w * 0.5;
  const cy = h * 0.55;
  const chordLen = w * 0.7;
  const leading = cx - chordLen * 0.45;
  const trailing = cx + chordLen * 0.55;

  ctx.beginPath();
  ctx.moveTo(leading, cy);
  ctx.bezierCurveTo(
    leading + chordLen * 0.2, cy - chordLen * 0.22,
    leading + chordLen * 0.55, cy - chordLen * 0.15,
    trailing, cy
  );
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(leading, cy);
  ctx.bezierCurveTo(
    leading + chordLen * 0.25, cy + chordLen * 0.06,
    leading + chordLen * 0.6, cy + chordLen * 0.04,
    trailing, cy
  );
  ctx.stroke();

  ctx.lineWidth = 0.8;
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.5)';

  const flowOffsets = [0.08, 0.16, 0.25];
  for (const offset of flowOffsets) {
    ctx.beginPath();
    ctx.moveTo(leading - chordLen * 0.15, cy - chordLen * offset);
    ctx.bezierCurveTo(
      leading + chordLen * 0.15, cy - chordLen * (offset + 0.12),
      leading + chordLen * 0.5, cy - chordLen * (offset + 0.06),
      trailing + chordLen * 0.12, cy - chordLen * (offset * 0.3)
    );
    ctx.stroke();
  }
}

/**
 * Sketch 3: Row history fork — horizontal tick marks representing
 * a table's row versions, with the last tick branching upward.
 */
function renderHistoryFork(ctx: CanvasRenderingContext2D, w: number, h: number, _time: number): void {
  ctx.strokeStyle = 'rgba(245, 245, 247, 0.9)';
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';

  const tickCount = 6;
  const baseY = h * 0.6;
  const startX = w * 0.12;
  const endX = w * 0.78;
  const tickGap = (endX - startX) / (tickCount - 1);
  const tickH = h * 0.12;

  ctx.beginPath();
  ctx.moveTo(startX - 10, baseY);
  ctx.lineTo(endX + 10, baseY);
  ctx.stroke();

  for (let i = 0; i < tickCount - 1; i++) {
    const x = startX + i * tickGap;
    ctx.beginPath();
    ctx.moveTo(x, baseY - tickH);
    ctx.lineTo(x, baseY + tickH);
    ctx.stroke();
  }

  const forkX = startX + (tickCount - 1) * tickGap;
  const forkSpread = tickGap * 0.45;
  const forkRise = h * 0.22;

  ctx.beginPath();
  ctx.moveTo(forkX, baseY + tickH);
  ctx.lineTo(forkX, baseY - tickH);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(forkX, baseY - tickH);
  ctx.lineTo(forkX - forkSpread, baseY - tickH - forkRise);
  ctx.stroke();

  const lbx = forkX - forkSpread;
  const lby = baseY - tickH - forkRise;
  ctx.beginPath();
  ctx.moveTo(lbx, lby - tickH * 0.6);
  ctx.lineTo(lbx, lby + tickH * 0.6);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(forkX, baseY - tickH);
  ctx.lineTo(forkX + forkSpread, baseY - tickH - forkRise);
  ctx.stroke();

  const rbx = forkX + forkSpread;
  const rby = baseY - tickH - forkRise;
  ctx.beginPath();
  ctx.moveTo(rbx, rby - tickH * 0.6);
  ctx.lineTo(rbx, rby + tickH * 0.6);
  ctx.stroke();
}

/**
 * Sketch 4: LLM agent tracer — 5 nodes in an irregular graph with
 * one highlighted path and an animated tracing dot.
 */
function renderAgentTracer(ctx: CanvasRenderingContext2D, w: number, h: number, time: number): void {
  const nodes: { x: number; y: number }[] = [
    { x: w * 0.15, y: h * 0.35 },
    { x: w * 0.4,  y: h * 0.18 },
    { x: w * 0.65, y: h * 0.4 },
    { x: w * 0.45, y: h * 0.7 },
    { x: w * 0.85, y: h * 0.65 }
  ];

  const edges: [number, number][] = [
    [0, 1], [0, 3], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]
  ];

  const highlightPath = [0, 1, 2, 4];
  const highlightEdges = new Set<string>();
  for (let i = 0; i < highlightPath.length - 1; i++) {
    const a = highlightPath[i];
    const b = highlightPath[i + 1];
    highlightEdges.add(`${a}-${b}`);
    highlightEdges.add(`${b}-${a}`);
  }

  ctx.lineCap = 'round';
  for (const [a, b] of edges) {
    const key = `${a}-${b}`;
    const isHighlight = highlightEdges.has(key);

    ctx.beginPath();
    ctx.strokeStyle = isHighlight
      ? 'rgba(245, 245, 247, 0.9)'
      : 'rgba(245, 245, 247, 0.25)';
    ctx.lineWidth = isHighlight ? 1.8 : 1;
    ctx.moveTo(nodes[a].x, nodes[a].y);
    ctx.lineTo(nodes[b].x, nodes[b].y);
    ctx.stroke();
  }

  const nodeRadius = 4;
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const isOnPath = highlightPath.includes(i);

    ctx.beginPath();
    ctx.arc(n.x, n.y, nodeRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isOnPath
      ? 'rgba(245, 245, 247, 0.95)'
      : 'rgba(245, 245, 247, 0.4)';
    ctx.lineWidth = isOnPath ? 1.6 : 1;
    ctx.stroke();

    if (isOnPath) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, nodeRadius * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 245, 247, 0.9)';
      ctx.fill();
    }
  }

  let totalLen = 0;
  const segLens: number[] = [];
  for (let i = 0; i < highlightPath.length - 1; i++) {
    const a = nodes[highlightPath[i]];
    const b = nodes[highlightPath[i + 1]];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    segLens.push(len);
    totalLen += len;
  }

  const cycleMs = 2500;
  const progress = (time % cycleMs) / cycleMs;
  let targetDist = progress * totalLen;
  let dotX = nodes[highlightPath[0]].x;
  let dotY = nodes[highlightPath[0]].y;

  for (let i = 0; i < segLens.length; i++) {
    if (targetDist <= segLens[i]) {
      const t = targetDist / segLens[i];
      const a = nodes[highlightPath[i]];
      const b = nodes[highlightPath[i + 1]];
      dotX = a.x + (b.x - a.x) * t;
      dotY = a.y + (b.y - a.y) * t;
      break;
    }
    targetDist -= segLens[i];
  }

  ctx.beginPath();
  ctx.arc(dotX, dotY, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(245, 245, 247, 0.95)';
  ctx.fill();
}

// ─── Sketch Configs ─────────────────────────────────────────────────

const SKETCH_CONFIGS: SketchConfig[] = [
  { phrase: 'physics-informed neural network', render: renderVelocityField },
  { phrase: 'reverse-designing airfoils', render: renderAirfoil },
  { phrase: 'PostgreSQL extension', render: renderHistoryFork },
  { phrase: 'tracer for LLM agents', render: renderAgentTracer }
];

const SKETCH_LABELS: Record<string, string> = {
  'physics-informed neural network': 'VELOCITY FIELD // PINN',
  'reverse-designing airfoils': 'AIRFOIL CROSS-SECTION',
  'PostgreSQL extension': 'ROW VERSION HISTORY',
  'tracer for LLM agents': 'AGENT TRACE GRAPH'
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
  private cycleTimerId = 0;
  private isManualHover = false;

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

      span.addEventListener('touchstart', (e) => {
        e.preventDefault();
        if (this.isManualHover && this.activeIndex === i) {
          this.onManualLeave();
        } else {
          this.onManualEnter(i);
        }
      }, { passive: false });
    }

    document.addEventListener('touchstart', (e) => {
      if (!this.isManualHover) return;
      let isSketchSpan = false;
      this.boundSpans.forEach((_, spanEl) => {
        if (spanEl.contains(e.target as Node)) isSketchSpan = true;
      });
      if (!isSketchSpan) this.onManualLeave();
    });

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
    this.nextIndex = index;
    this.crossfading = true;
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
    if (this.rafId) return;
    this.renderLoop(performance.now());
  }

  private renderLoop = (time: number): void => {
    if (this.crossfading) {
      if (this.nextIndex !== -1) {
        // Phase 1: Fade out
        this.fadeAlpha -= (16 / CROSSFADE_MS);
        if (this.fadeAlpha <= 0) {
          this.fadeAlpha = 0;
          this.activeIndex = this.nextIndex;
          this.activeSketch = SKETCH_CONFIGS[this.activeIndex];
          this.highlightPhrase(this.activeIndex);

          // Update SVG diagram image in sync
          if (this.svgImgEl) {
            this.svgImgEl.src = SVG_PATHS[this.activeIndex];
          }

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

    // Render Canvas Sketch
    this.sketchCtx.clearRect(0, 0, this.sketchSize, this.sketchSize);
    this.sketchCtx.globalAlpha = Math.max(0, Math.min(1, this.fadeAlpha));
    this.activeSketch.render(this.sketchCtx, this.sketchSize, this.sketchSize, time);
    this.sketchCtx.globalAlpha = 1;

    this.sketchCanvas.style.opacity = String(Math.max(0, Math.min(1, this.fadeAlpha)));

    // Sync SVG Image opacity during crossfade
    if (this.svgImgEl) {
      this.svgImgEl.style.opacity = String(Math.max(0, Math.min(1, this.fadeAlpha)));
    }

    this.rafId = requestAnimationFrame(this.renderLoop);
  };

  public destroy(): void {
    this.stopCycle();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.sketchCanvas.remove();
    this.labelEl.remove();
    if (this.svgImgEl) this.svgImgEl.remove();
  }
}
