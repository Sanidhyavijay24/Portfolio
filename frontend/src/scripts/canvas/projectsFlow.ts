/**
 * @file projectsFlow.ts
 * @description Monochrome, low-key vector flow-field background canvas for the Projects section (03 // PROJECTS).
 * Ported from mockup_projects_bg_mono_v2.html reference parameters.
 * Features:
 *   - Sparse particle density scaled to canvas area (base 55 particles at 680x360 reference).
 *   - Low-intensity off-white strokes (alpha 0.05..0.19) on near-black background (#08080a).
 *   - Seeded PRNG (mulberry32) supporting reseed/regenerate on user click.
 *   - Pause rAF loop when section is off-screen (IntersectionObserver).
 *   - Respects prefers-reduced-motion (renders static frame, reseed snaps to new static state).
 * @module frontend/scripts/canvas
 */

// ─── Mulberry32 PRNG ────────────────────────────────────────────────

function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ─── Interfaces ─────────────────────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  life: number;
}

export interface ProjectsFlowEngine {
  reseed: (newSeed?: number) => void;
  destroy: () => void;
}

// ─── Constants ──────────────────────────────────────────────────────

const REFERENCE_AREA = 680 * 360;
const BASE_PARTICLE_COUNT = 55;
const BACKGROUND_COLOR = '#08080a';
const TRAIL_FADE_COLOR = 'rgba(8, 8, 10, 0.05)';
const STROKE_RGB = '242, 240, 234';

// ─── Core Engine ────────────────────────────────────────────────────

export function initProjectsFlowCanvas(section: HTMLElement): ProjectsFlowEngine | null {
  const canvas = document.createElement('canvas');
  canvas.className = 'projects-flow-canvas';

  // Insert as first child so it sits behind section contents
  section.insertBefore(canvas, section.firstChild);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  let seed = Math.floor(Math.random() * 100000);
  let rand = mulberry32(seed);

  let cw = 0;
  let ch = 0;
  let dpr = 1;

  let particles: Particle[] = [];
  let t = 0;
  let animFrameId = 0;
  let isVisible = false;
  let isRunning = false;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Calculate flow field angle at coordinate (x, y) at time t
  function angleAt(x: number, y: number, timeVal: number): number {
    return Math.sin(x * 0.011 + timeVal * 0.12) + Math.cos(y * 0.013 - timeVal * 0.09);
  }

  function resize(): void {
    const rect = section.getBoundingClientRect();
    cw = rect.width;
    ch = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = cw * dpr;
    canvas.height = ch * dpr;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const canvasArea = cw * ch;
    const density = Math.min(2.2, Math.max(1, Math.sqrt(canvasArea / REFERENCE_AREA)));
    const count = Math.round(BASE_PARTICLE_COUNT * density);

    initParticles(count);

    if (prefersReducedMotion) {
      renderStaticFrame();
    } else {
      // Clear canvas base background
      ctx!.fillStyle = BACKGROUND_COLOR;
      ctx!.fillRect(0, 0, cw, ch);
    }
  }

  function initParticles(count: number): void {
    particles = [];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand() * cw,
        y: rand() * ch,
        life: rand() * 260
      });
    }
  }

  function stepParticles(): void {
    t += 0.22;
    ctx!.fillStyle = TRAIL_FADE_COLOR;
    ctx!.fillRect(0, 0, cw, ch);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const a = angleAt(p.x, p.y, t);

      const nx = p.x + Math.cos(a * 2) * 0.9;
      const ny = p.y + Math.sin(a * 2) * 0.9;

      const speed = Math.min(Math.abs(a) / 2.4, 1);
      const alpha = 0.05 + speed * 0.14;

      ctx!.strokeStyle = `rgba(${STROKE_RGB}, ${alpha.toFixed(2)})`;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(p.x, p.y);
      ctx!.lineTo(nx, ny);
      ctx!.stroke();

      p.x = nx;
      p.y = ny;
      p.life -= 1;

      if (p.life <= 0 || p.x < 0 || p.x > cw || p.y < 0 || p.y > ch) {
        p.x = rand() * cw;
        p.y = rand() * ch;
        p.life = 140 + rand() * 180;
      }
    }
  }

  function loop(): void {
    if (!isRunning) return;
    stepParticles();
    animFrameId = requestAnimationFrame(loop);
  }

  function startLoop(): void {
    if (prefersReducedMotion) {
      renderStaticFrame();
      return;
    }
    if (!isRunning) {
      isRunning = true;
      animFrameId = requestAnimationFrame(loop);
    }
  }

  function stopLoop(): void {
    isRunning = false;
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = 0;
    }
  }

  function renderStaticFrame(): void {
    stopLoop();
    ctx!.fillStyle = BACKGROUND_COLOR;
    ctx!.fillRect(0, 0, cw, ch);

    // Warm up the field statically over several iterations
    for (let s = 0; s < 45; s++) {
      stepParticles();
    }
  }

  function reseed(newSeed?: number): void {
    seed = newSeed !== undefined ? newSeed : Math.floor(Math.random() * 100000);
    rand = mulberry32(seed);

    const canvasArea = cw * ch;
    const density = Math.min(2.2, Math.max(1, Math.sqrt(canvasArea / REFERENCE_AREA)));
    const count = Math.round(BASE_PARTICLE_COUNT * density);

    initParticles(count);

    if (prefersReducedMotion) {
      renderStaticFrame();
    } else {
      // Clear background cleanly for the new flow trails
      ctx!.fillStyle = BACKGROUND_COLOR;
      ctx!.fillRect(0, 0, cw, ch);
    }
  }

  // Set up Resize & Intersection Observers
  resize();

  const resizeHandler = () => resize();
  window.addEventListener('resize', resizeHandler);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      });
    },
    { threshold: 0.05 }
  );

  observer.observe(section);

  return {
    reseed,
    destroy: () => {
      stopLoop();
      window.removeEventListener('resize', resizeHandler);
      observer.disconnect();
      canvas.remove();
    }
  };
}
