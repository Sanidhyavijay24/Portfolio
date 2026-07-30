/**
 * @file experienceGrid.ts
 * @description Interactive blueprint grid canvas for the Experience section.
 * Combines two visual effects:
 *   1. Architectural Grid Unroll — grid lines expand outward from the timeline
 *      spine during scroll entrance, synchronized with the existing content
 *      entrance animation.
 *   2. Proximity Field Ripple — after reveal completes, grid intersection nodes
 *      near the mouse cursor illuminate with a soft radial falloff, creating a
 *      "flashlight on a drafting table" effect.
 * The canvas replaces the static CSS background-image grid.
 * Respects prefers-reduced-motion (shows static grid immediately, no mouse effect).
 * @module frontend/scripts/canvas
 */

// ─── Configuration ──────────────────────────────────────────────────

const GRID_CELL = 40;                  // px between grid lines
const LINE_BASE_ALPHA = 0.075;         // resting grid line opacity (clearly visible spec sheet)
const LINE_REVEAL_ALPHA = 0.12;        // slightly brighter during unroll
const NODE_BASE_ALPHA = 0.0;           // intersection dots invisible at rest
const NODE_HOVER_ALPHA = 0.75;         // illuminated node peak brightness (bright lightup)
const HOVER_RADIUS = 190;              // px radius of mouse proximity field
const HOVER_FALLOFF = 1.8;             // smoother exponential falloff curve
const UNROLL_DURATION_MS = 800;        // how long the grid expansion takes
const NODE_SIZE = 2.2;                 // radius of intersection dot (px)

// ─── State ──────────────────────────────────────────────────────────

interface GridState {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  section: HTMLElement;
  width: number;
  height: number;
  dpr: number;
  mouseX: number;
  mouseY: number;
  mouseActive: boolean;
  revealed: boolean;
  revealProgress: number;        // 0→1, drives the unroll animation
  revealStartTime: number;
  spineX: number;                // x-offset of timeline spine relative to section
  animFrameId: number;
  reducedMotion: boolean;
}

// ─── Canvas Setup ───────────────────────────────────────────────────

function createGridCanvas(section: HTMLElement): GridState | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'experience-grid-canvas';
  canvas.style.position = 'absolute';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '1';

  // Insert as first child so content sits on top
  section.insertBefore(canvas, section.firstChild);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state: GridState = {
    canvas,
    ctx,
    section,
    width: 0,
    height: 0,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    mouseX: -9999,
    mouseY: -9999,
    mouseActive: false,
    revealed: reducedMotion,
    revealProgress: reducedMotion ? 1 : 0,
    revealStartTime: 0,
    spineX: 0,
    animFrameId: 0,
    reducedMotion
  };

  resizeCanvas(state);
  return state;
}

function resizeCanvas(state: GridState): void {
  const rect = state.section.getBoundingClientRect();
  state.width = rect.width;
  state.height = rect.height;
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  state.canvas.width = state.width * state.dpr;
  state.canvas.height = state.height * state.dpr;
  state.ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

  // Calculate spine X position relative to section
  const spineCol = state.section.querySelector('.experience-spine-col') as HTMLElement | null;
  if (spineCol) {
    const spineRect = spineCol.getBoundingClientRect();
    state.spineX = spineRect.left - rect.left + 13; // center of spine (x=13)
  } else {
    state.spineX = state.width * 0.08; // fallback
  }
}

// ─── Render ─────────────────────────────────────────────────────────

function renderGrid(state: GridState): void {
  const { ctx, width, height, revealProgress, spineX, mouseX, mouseY, mouseActive } = state;

  ctx.clearRect(0, 0, width, height);

  // Calculate how many grid lines we need
  const cols = Math.ceil(width / GRID_CELL) + 1;
  const rows = Math.ceil(height / GRID_CELL) + 1;

  // Phase offset so grid aligns nicely — snap spine to nearest grid line
  const offsetX = spineX % GRID_CELL;
  const offsetY = 0;

  // ── Draw grid lines ──────────────────────────────────────────────

  for (let i = 0; i < cols; i++) {
    const x = offsetX + i * GRID_CELL;

    // Unroll: lines expand outward from spineX
    const distFromSpine = Math.abs(x - spineX);
    const maxDist = Math.max(spineX, width - spineX);
    const normalizedDist = distFromSpine / maxDist;

    // Line visibility based on reveal progress
    const lineRevealThreshold = normalizedDist * 0.85;
    const lineVisible = revealProgress > lineRevealThreshold;

    if (!lineVisible) continue;

    const lineFadeProgress = Math.min(1, (revealProgress - lineRevealThreshold) / 0.15);
    const alpha = LINE_BASE_ALPHA * lineFadeProgress;

    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let j = 0; j < rows; j++) {
    const y = offsetY + j * GRID_CELL;

    const normalizedY = y / height;
    const hLineRevealThreshold = normalizedY * 0.7;
    const hLineVisible = revealProgress > hLineRevealThreshold;

    if (!hLineVisible) continue;

    const hLineFadeProgress = Math.min(1, (revealProgress - hLineRevealThreshold) / 0.15);
    const alpha = LINE_BASE_ALPHA * hLineFadeProgress;

    ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // ── Mouse Proximity Spotlight & Dynamic Geometry (A + B) ────────

  if (mouseActive && revealProgress >= 1) {
    ctx.save();

    // 1. Base Spotlight Gradient on Main Lines
    const spotlightGrad = ctx.createRadialGradient(
      mouseX, mouseY, 0,
      mouseX, mouseY, HOVER_RADIUS
    );
    spotlightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    spotlightGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.09)');
    spotlightGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = spotlightGrad;
    ctx.lineWidth = 1.0;

    for (let i = 0; i < cols; i++) {
      const x = offsetX + i * GRID_CELL;
      if (Math.abs(x - mouseX) < HOVER_RADIUS) {
        ctx.beginPath();
        ctx.moveTo(x, Math.max(0, mouseY - HOVER_RADIUS));
        ctx.lineTo(x, Math.min(height, mouseY + HOVER_RADIUS));
        ctx.stroke();
      }
    }

    for (let j = 0; j < rows; j++) {
      const y = offsetY + j * GRID_CELL;
      if (Math.abs(y - mouseY) < HOVER_RADIUS) {
        ctx.beginPath();
        ctx.moveTo(Math.max(0, mouseX - HOVER_RADIUS), y);
        ctx.lineTo(Math.min(width, mouseX + HOVER_RADIUS), y);
        ctx.stroke();
      }
    }

    // 2. CONCEPT A: Finite Element Structural Diagonal Bracing in Cells
    for (let i = 0; i < cols - 1; i++) {
      for (let j = 0; j < rows - 1; j++) {
        const x1 = offsetX + i * GRID_CELL;
        const y1 = offsetY + j * GRID_CELL;
        const x2 = x1 + GRID_CELL;
        const y2 = y1 + GRID_CELL;
        const cx = x1 + GRID_CELL / 2;
        const cy = y1 + GRID_CELL / 2;

        const dx = cx - mouseX;
        const dy = cy - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < HOVER_RADIUS) {
          const proximity = 1 - (dist / HOVER_RADIUS);
          const alpha = Math.pow(proximity, 1.6) * 0.28;

          ctx.strokeStyle = `rgba(242, 240, 234, ${alpha})`;
          ctx.lineWidth = 0.6;

          // Diagonal 1: Top-Left to Bottom-Right
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          // Diagonal 2 (Full "X" brace closer to center)
          if (proximity > 0.45) {
            const xAlpha = (proximity - 0.45) * 0.4;
            ctx.strokeStyle = `rgba(242, 240, 234, ${xAlpha})`;
            ctx.beginPath();
            ctx.moveTo(x2, y1);
            ctx.lineTo(x1, y2);
            ctx.stroke();
          }
        }
      }
    }

    // 3. CONCEPT B: Cursor Triangulation Beams to Nearest Nodes
    const nearbyNodes: { x: number; y: number; dist: number }[] = [];

    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const nx = offsetX + i * GRID_CELL;
        const ny = offsetY + j * GRID_CELL;
        const dx = nx - mouseX;
        const dy = ny - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < HOVER_RADIUS) {
          nearbyNodes.push({ x: nx, y: ny, dist });
        }
      }
    }

    // Sort by distance and take the 8 closest nodes
    nearbyNodes.sort((a, b) => a.dist - b.dist);
    const targetNodes = nearbyNodes.slice(0, 8);

    targetNodes.forEach((node) => {
      const proximity = 1 - (node.dist / HOVER_RADIUS);
      const alpha = Math.pow(proximity, 1.4) * 0.42;

      ctx.strokeStyle = `rgba(242, 240, 234, ${alpha})`;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(mouseX, mouseY);
      ctx.lineTo(node.x, node.y);
      ctx.stroke();
    });

    ctx.restore();
  }

  // ── Draw intersection nodes with proximity highlight ─────────────

  if (revealProgress < 0.3) return; // Don't draw nodes until grid is partially visible

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const nx = offsetX + i * GRID_CELL;
      const ny = offsetY + j * GRID_CELL;

      const distFromSpine = Math.abs(nx - spineX);
      const maxDist = Math.max(spineX, width - spineX);
      const normalizedDist = distFromSpine / maxDist;
      const nodeRevealThreshold = normalizedDist * 0.85;
      if (revealProgress < nodeRevealThreshold + 0.1) continue;

      let alpha = NODE_BASE_ALPHA;

      // Proximity highlight (only when mouse is active and reveal is complete)
      if (mouseActive && revealProgress >= 1) {
        const dx = nx - mouseX;
        const dy = ny - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < HOVER_RADIUS) {
          const proximity = 1 - (dist / HOVER_RADIUS);
          const intensity = Math.pow(proximity, HOVER_FALLOFF);
          alpha = NODE_HOVER_ALPHA * intensity;
        }
      }

      if (alpha > 0.005) {
        ctx.fillStyle = `rgba(242, 240, 234, ${alpha})`;
        ctx.beginPath();
        ctx.arc(nx, ny, NODE_SIZE, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

// ─── Animation Loop ─────────────────────────────────────────────────

function gridAnimationLoop(state: GridState): void {
  const now = performance.now();

  // Update reveal progress
  if (!state.revealed && state.revealStartTime > 0) {
    const elapsed = now - state.revealStartTime;
    state.revealProgress = Math.min(1, elapsed / UNROLL_DURATION_MS);

    if (state.revealProgress >= 1) {
      state.revealed = true;
    }
  }

  renderGrid(state);

  // Keep looping if mouse interaction is active or reveal is in progress
  if (!state.revealed || state.mouseActive) {
    state.animFrameId = requestAnimationFrame(() => gridAnimationLoop(state));
  } else {
    // Render one final static frame and stop
    renderGrid(state);
    state.animFrameId = 0;
  }
}

function ensureLoopRunning(state: GridState): void {
  if (state.animFrameId === 0) {
    state.animFrameId = requestAnimationFrame(() => gridAnimationLoop(state));
  }
}

// ─── Event Handlers ─────────────────────────────────────────────────

function setupMouseTracking(state: GridState): void {
  if (state.reducedMotion) return;

  state.section.addEventListener('mousemove', (e: MouseEvent) => {
    const rect = state.section.getBoundingClientRect();
    state.mouseX = e.clientX - rect.left;
    state.mouseY = e.clientY - rect.top;
    state.mouseActive = true;
    ensureLoopRunning(state);
  });

  state.section.addEventListener('mouseleave', () => {
    state.mouseActive = false;
    // Render one final frame to clear the hover highlight
    renderGrid(state);
  });
}

// ─── Public API ─────────────────────────────────────────────────────

/**
 * Initializes the interactive blueprint grid canvas.
 * Call after buildExperienceDOM() and alignTimelineSpine().
 */
export function initExperienceGrid(section: HTMLElement): void {
  const state = createGridCanvas(section);
  if (!state) return;

  // If reduced motion, render static grid immediately
  if (state.reducedMotion) {
    renderGrid(state);
    return;
  }

  // Render initial empty frame
  renderGrid(state);

  // Resize handler
  window.addEventListener('resize', () => {
    resizeCanvas(state);
    renderGrid(state);
  });

  // Setup mouse tracking for proximity effect
  setupMouseTracking(state);

  // Store state on the section for triggerGridReveal to access
  (section as any).__gridState = state;
}

/**
 * Triggers the architectural grid unroll animation.
 * Should be called at the same time as playEntranceAnimation().
 */
export function triggerGridReveal(section: HTMLElement): void {
  const state = (section as any).__gridState as GridState | undefined;
  if (!state || state.revealed) return;

  state.revealStartTime = performance.now();
  ensureLoopRunning(state);
}
