/**
 * @file introDissolve.ts
 * @description Particle dissolve animation engine for the intro section.
 * Hero equation/code overlay elements break into particles:
 * 1. Character particles converge into the intro paragraph text.
 * 2. Unclaimed residue particles (~22% of pool) drift off slowly to form
 *    the resting background dither field, with text-area clearance masking.
 * Uses @chenglou/pretext for DOM-free text layout computation.
 * @module frontend/scripts/canvas
 */

import { prepareWithSegments, layoutWithLines } from '@chenglou/pretext';

// ─── Types ──────────────────────────────────────────────────────────

interface CharTarget {
  char: string;
  x: number;
  y: number;
  lineIndex: number;
  charIndex: number;
}

interface DissolveParticle {
  isResidue: boolean;
  // Spawn position (from hero overlay area)
  sx: number;
  sy: number;
  // Target position (character slot for text particles)
  tx: number;
  ty: number;
  // Current position
  cx: number;
  cy: number;
  // Drift velocity for residue particles
  vx: number;
  vy: number;
  // Particle visual traits
  size: number;
  targetAlpha: number;
  // Animation timing
  delay: number;
  duration: number;
  char: string;
  arrived: boolean;
}

export interface DOMParagraphBounds {
  x: number;
  y: number;
  width: number;
  height?: number;
}

// ─── Constants ──────────────────────────────────────────────────────

const INTRO_TEXT_P1 = `I'm a final-year Computer Science (Data Science) student at Manipal University Jaipur, and an AI Engineer Intern at Review.Ai since February 2026. Most days I'm making LLM features faster, building evaluation pipelines, and tuning RAG systems until the numbers actually move.`;

const INTRO_TEXT_P2 = `Outside work, I tend to disappear down engineering rabbit holes. Most recently I built SQL Doctor, a PostgreSQL optimizer whose LLM suggestions have to survive a deterministic verifier. I've also built a physics-informed neural network to simulate urban wind flow, worked on reverse-designing airfoils from target aerodynamic performance, written a PostgreSQL extension because I wanted better history tracking, and built a tracer for LLM agents after getting tired of debugging them blind. I like projects that sit somewhere between machine learning, systems, and 'this would be fun to see if it actually works.'`;

const FONT_SIZE = 18;
const LINE_HEIGHT = 30;
const FONT_STRING = `${FONT_SIZE}px Inter`;
const PARAGRAPH_GAP = LINE_HEIGHT;
const STAGGER_PER_CHAR = 5;
// Cap on the total stagger so longer intro text doesn't make the assembly drag on
const MAX_TOTAL_STAGGER_MS = 2600;
const PARTICLE_DURATION_BASE = 900;
const PARTICLE_DURATION_VARIANCE = 400;

// ─── Easing ─────────────────────────────────────────────────────────

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

// ─── Engine ─────────────────────────────────────────────────────────

export class IntroDissolveEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: DissolveParticle[] = [];
  private targets: CharTarget[] = [];
  private animationStarted = false;
  private animationComplete = false;
  private startTime = 0;
  private width = 0;
  private height = 0;
  private rafId = 0;
  private paused = false;
  private running = false;
  private onComplete: (() => void) | null = null;

  // DOM Paragraph Bounds for text clearance masking
  private p1Bounds?: DOMParagraphBounds;
  private p2Bounds?: DOMParagraphBounds;

  // Reduced motion flag
  private prefersReducedMotion = false;

  constructor(canvas: HTMLCanvasElement, onComplete?: () => void) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Could not get 2d context for intro canvas');
    this.ctx = ctx;
    this.onComplete = onComplete || null;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Compute text layout using pretext, deriving character target coordinates
   * from exact DOM paragraph bounding rects to guarantee zero layout shift.
   */
  public computeLayout(
    width: number,
    height: number,
    p1Bounds?: DOMParagraphBounds,
    p2Bounds?: DOMParagraphBounds,
    fontSize: number = FONT_SIZE,
    lineHeight: number = LINE_HEIGHT
  ): void {
    this.width = width;
    this.height = height;
    this.p1Bounds = p1Bounds;
    this.p2Bounds = p2Bounds;

    const fontStr = `${fontSize}px Inter`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.scale(dpr, dpr);

    const p1StartX = p1Bounds ? p1Bounds.x : Math.max(60, width * 0.08);
    const p1StartY = p1Bounds ? p1Bounds.y : Math.max(60, height * 0.12);
    const p1Width = p1Bounds ? p1Bounds.width : Math.min(width - p1StartX * 2, 780);

    this.targets = [];

    const prepared1 = prepareWithSegments(INTRO_TEXT_P1, fontStr);
    const layout1 = layoutWithLines(prepared1, p1Width, lineHeight);

    const p2StartX = p2Bounds ? p2Bounds.x : p1StartX;
    const p2StartY = p2Bounds
      ? p2Bounds.y
      : p1StartY + layout1.lines.length * lineHeight + lineHeight;
    const p2Width = p2Bounds ? p2Bounds.width : p1Width;

    const prepared2 = prepareWithSegments(INTRO_TEXT_P2, fontStr);
    const layout2 = layoutWithLines(prepared2, p2Width, lineHeight);

    this.ctx.font = fontStr;
    this.ctx.textBaseline = 'top';

    let globalCharIndex = 0;

    // Process paragraph 1
    for (let i = 0; i < layout1.lines.length; i++) {
      const line = layout1.lines[i];
      const y = p1StartY + i * lineHeight;
      let x = p1StartX;

      for (let j = 0; j < line.text.length; j++) {
        const ch = line.text[j];
        this.targets.push({
          char: ch,
          x,
          y,
          lineIndex: i,
          charIndex: globalCharIndex++
        });
        x += this.ctx.measureText(ch).width;
      }
    }

    // Process paragraph 2
    for (let i = 0; i < layout2.lines.length; i++) {
      const line = layout2.lines[i];
      const y = p2StartY + i * lineHeight;
      let x = p2StartX;

      for (let j = 0; j < line.text.length; j++) {
        const ch = line.text[j];
        this.targets.push({
          char: ch,
          x,
          y,
          lineIndex: layout1.lines.length + i,
          charIndex: globalCharIndex++
        });
        x += this.ctx.measureText(ch).width;
      }
    }
  }

  /**
   * Spawn particles:
   * 1. Character particles for every character target.
   * 2. Unclaimed residue particles (~22% extra) that drift into the background.
   */
  public spawnParticles(heroSourceRects: DOMRect[], canvasRect: DOMRect): void {
    this.particles = [];

    const spawnZones: { x: number; y: number; w: number; h: number }[] = [];

    for (const rect of heroSourceRects) {
      spawnZones.push({
        x: rect.left - canvasRect.left,
        y: rect.top - canvasRect.top,
        w: rect.width,
        h: rect.height
      });
    }

    if (spawnZones.length === 0) {
      spawnZones.push({
        x: this.width * 0.1,
        y: -this.height * 0.3,
        w: this.width * 0.8,
        h: this.height * 0.4
      });
    }

    // 1. Character Particles (converge to text targets)
    const stagger = Math.min(STAGGER_PER_CHAR, MAX_TOTAL_STAGGER_MS / Math.max(1, this.targets.length));
    for (let i = 0; i < this.targets.length; i++) {
      const t = this.targets[i];
      const zone = spawnZones[Math.floor(Math.random() * spawnZones.length)];

      const sx = zone.x + Math.random() * zone.w + (Math.random() - 0.5) * 80;
      const sy = zone.y + Math.random() * zone.h + (Math.random() - 0.5) * 80;

      const delay = i * stagger;
      const duration = PARTICLE_DURATION_BASE + Math.random() * PARTICLE_DURATION_VARIANCE;

      this.particles.push({
        isResidue: false,
        sx,
        sy,
        tx: t.x,
        ty: t.y,
        cx: sx,
        cy: sy,
        vx: 0,
        vy: 0,
        size: 1.5,
        targetAlpha: 0.95,
        delay,
        duration,
        char: t.char,
        arrived: false
      });
    }

    // 2. Unclaimed Residue Particles (~26% of target count)
    const residueCount = Math.floor(this.targets.length * 0.26);
    for (let i = 0; i < residueCount; i++) {
      const zone = spawnZones[Math.floor(Math.random() * spawnZones.length)];

      const sx = zone.x + Math.random() * zone.w + (Math.random() - 0.5) * 100;
      const sy = zone.y + Math.random() * zone.h + (Math.random() - 0.5) * 100;

      // Slow drift velocity
      const vx = this.prefersReducedMotion ? 0 : (Math.random() - 0.5) * 0.24;
      const vy = this.prefersReducedMotion ? 0 : (Math.random() - 0.5) * 0.24;

      // Organic size & opacity variation carried over from hero DNA (enhanced visibility)
      const size = 1.2 + Math.random() * 1.5;          // 1.2px to 2.7px
      const targetAlpha = 0.25 + Math.random() * 0.25; // 25% to 50% opacity

      this.particles.push({
        isResidue: true,
        sx,
        sy,
        tx: 0,
        ty: 0,
        cx: sx,
        cy: sy,
        vx,
        vy,
        size,
        targetAlpha,
        delay: Math.random() * 1000,
        duration: 1500,
        char: '',
        arrived: false
      });
    }
  }

  /**
   * Begin the dissolve animation loop.
   */
  public start(): void {
    if (this.animationStarted) return;
    this.animationStarted = true;
    this.running = true;
    this.startTime = performance.now();
    this.tick(this.startTime);
  }

  /**
   * Skip text assembly immediately for prefers-reduced-motion.
   */
  public skipToEnd(): void {
    this.animationStarted = true;
    this.animationComplete = true;
    this.running = true;
    if (this.onComplete) this.onComplete();
    this.tick(performance.now());
  }

  /**
   * Check if position (x, y) falls inside the DOM paragraph text bounding area.
   * Used for clearance masking so background residue dots never overlap letterforms.
   */
  private isInsideTextBounds(x: number, y: number): boolean {
    const pad = 16;

    if (this.p1Bounds) {
      const b = this.p1Bounds;
      const h = b.height || 180;
      if (
        x >= b.x - pad &&
        x <= b.x + b.width + pad &&
        y >= b.y - pad &&
        y <= b.y + h + pad
      ) {
        return true;
      }
    }

    if (this.p2Bounds) {
      const b = this.p2Bounds;
      const h = b.height || 260;
      if (
        x >= b.x - pad &&
        x <= b.x + b.width + pad &&
        y >= b.y - pad &&
        y <= b.y + h + pad
      ) {
        return true;
      }
    }

    return false;
  }

  /**
   * Core continuous animation loop:
   * Handles text particle assembly, then transitions to continuous background
   * drift for unclaimed residue particles.
   */
  private tick = (now: number): void => {
    const elapsed = now - this.startTime;
    const ctx = this.ctx;

    // Clear canvas background
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.font = FONT_STRING;
    ctx.textBaseline = 'top';

    let allTextCharsArrived = true;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];

      // ── A. Unclaimed Residue Particles ────────────────────────────
      if (p.isResidue) {
        // Update drift position
        if (!this.prefersReducedMotion) {
          p.cx += p.vx;
          p.cy += p.vy;

          // Wrap edges to maintain constant density
          if (p.cx < -10) p.cx = this.width + 10;
          if (p.cx > this.width + 10) p.cx = -10;
          if (p.cy < -10) p.cy = this.height + 10;
          if (p.cy > this.height + 10) p.cy = -10;
        }

        // Fade in gradually over initial second
        const fade = Math.min(1, Math.max(0, (elapsed - p.delay) / 1000));
        let alpha = p.targetAlpha * fade;

        // Apply text clearance mask: dim dots directly behind text blocks
        if (this.isInsideTextBounds(p.cx, p.cy)) {
          alpha *= 0.25;
        }

        if (alpha > 0.02) {
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(p.cx, p.cy, p.size, p.size);
        }
        continue;
      }

      // ── B. Character Text Particles ──────────────────────────────
      // Once main text animation complete, DOM text is revealed, so skip drawing canvas text
      if (this.animationComplete) continue;

      if (p.arrived) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(245, 245, 247, 0.95)';
        ctx.fillText(p.char, p.tx, p.ty);
        continue;
      }

      const localElapsed = elapsed - p.delay;

      if (localElapsed < 0) {
        allTextCharsArrived = false;
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.sx, p.sy, 1.5, 1.5);
        continue;
      }

      const progress = Math.min(1, localElapsed / p.duration);
      const eased = easeOutCubic(progress);

      p.cx = p.sx + (p.tx - p.sx) * eased;
      p.cy = p.sy + (p.ty - p.sy) * eased;

      if (progress >= 1) {
        p.arrived = true;
        p.cx = p.tx;
        p.cy = p.ty;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(245, 245, 247, 0.95)';
        ctx.fillText(p.char, p.tx, p.ty);
      } else {
        allTextCharsArrived = false;

        if (progress < 0.6) {
          const dotSize = 1.2 + (1 - progress) * 1.5;
          ctx.globalAlpha = 0.5 + progress * 0.4;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(p.cx - dotSize / 2, p.cy, dotSize, dotSize);
        } else {
          const charBlend = (progress - 0.6) / 0.4;

          if (charBlend < 0.5) {
            const dotSize = 1.2 * (1 - charBlend);
            ctx.globalAlpha = (1 - charBlend) * 0.6;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(p.cx - dotSize / 2, p.cy, dotSize, dotSize);
          }

          ctx.globalAlpha = charBlend * 0.95;
          ctx.fillStyle = 'rgba(245, 245, 247, 0.95)';
          ctx.fillText(p.char, p.cx, p.cy);
        }
      }
    }

    ctx.globalAlpha = 1;

    // Check if character assembly finished for the first time
    if (!this.animationComplete && allTextCharsArrived) {
      this.animationComplete = true;
      if (this.onComplete) this.onComplete();
    }

    // Continue animation loop for background residue drift (stops while off-screen)
    this.rafId = this.paused ? 0 : requestAnimationFrame(this.tick);
  };

  /** Pause / resume the residue drift loop (used when the section leaves the viewport). */
  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (!paused && this.running && !this.rafId) {
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  public destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}
