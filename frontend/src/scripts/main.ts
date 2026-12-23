/**
 * @file main.ts
 * @description Header & Hero interactive Canvas engine entrypoint
 */

import { StippleEngine } from './canvas/stipple';
import { MathematicalWaveEngine } from './canvas/wave';
import { NeuralGraphEngine } from './canvas/neuralGraph';
import { initAnimations } from './animation';
import { initIntroSection } from './intro';
import { initExperienceSection } from './experience';
import { initProjectsSection } from './projects';
import { initExploringSection } from './exploring';
import { initRecognitionSection } from './recognition';
import { initContactSection } from './contact';
import { ambientSteps, observeVisibility } from './visibility';
import { initSectionIndex } from './sectionIndex';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Initialize Canvas Sub-engines
  const stipple = new StippleEngine(canvas);
  const wave = new MathematicalWaveEngine(ctx);
  const neuralGraph = new NeuralGraphEngine(ctx);

  const resizeCanvas = (): void => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth;
    const height = parent.clientHeight;
    
    // Set display resolution accounting for device pixel ratio
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    stipple.resize(width, height);
    wave.resize(width, height);
    neuralGraph.resize(width, height);
  };

  window.addEventListener('resize', () => {
    resizeCanvas();
    // With reduced motion there is no loop to repaint the cleared canvas
    if (reduceMotion) renderLoop(performance.now());
  });
  resizeCanvas();

  // Mouse movement listener for interactive stipple particle aura
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    stipple.setMouse(x, y);
  });

  // One-off entrance: the stipple grows out of its two corners, the waves draw in from the
  // left, then the networks fade up. Timed to land just after the header stagger.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let introStart = -1;
  let lastDraw = -Infinity;
  const ramp = (elapsed: number, start: number, length: number): number => {
    const t = Math.min(1, Math.max(0, (elapsed - start) / length));
    return 1 - Math.pow(1 - t, 3);
  };

  // Main 60FPS Canvas Render Loop (a single still frame with reduced motion)
  function renderLoop(time: number) {
    if (!ctx) return;

    const steps = ambientSteps(time, lastDraw);
    if (!steps && !reduceMotion) {
      heroRafId = heroVisible ? requestAnimationFrame(renderLoop) : 0;
      return;
    }
    lastDraw = time;

    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    if (introStart < 0) introStart = time;
    const elapsed = reduceMotion ? Infinity : time - introStart;
    const entering = elapsed < 1700;

    // Layer 1: Stipple Granular Dither Noise
    ctx.save();
    if (entering) {
      const r = ramp(elapsed, 0, 1500) * Math.hypot(width * 0.6, height * 0.8);
      ctx.beginPath();
      ctx.arc(0, height, r, 0, Math.PI * 2);
      ctx.moveTo(width + r, 0);
      ctx.arc(width, 0, r, 0, Math.PI * 2);
      ctx.clip();
    }
    stipple.render(time, steps);
    ctx.restore();

    // Layer 2: Dynamic Mathematical Wave Trajectories
    ctx.save();
    if (entering) {
      ctx.beginPath();
      ctx.rect(0, 0, ramp(elapsed, 250, 1300) * width, height);
      ctx.clip();
    }
    wave.render(time);
    ctx.restore();

    // Layer 3: Interactive Neural Network Graphs
    ctx.save();
    if (entering) ctx.globalAlpha = ramp(elapsed, 800, 800);
    neuralGraph.render(steps);
    ctx.restore();

    heroRafId = heroVisible && !reduceMotion ? requestAnimationFrame(renderLoop) : 0;
  }

  // Pause the hero loop while the hero is scrolled out of view
  let heroVisible = true;
  let heroRafId = requestAnimationFrame(renderLoop);
  observeVisibility(canvas, (visible) => {
    heroVisible = visible;
    if (visible && !heroRafId && !reduceMotion) heroRafId = requestAnimationFrame(renderLoop);
  });

  // Initialize Header Intro Animations
  const lenis = initAnimations();

  // Initialize Intro Section (dissolve transition + hover sketches)
  initIntroSection();

  // Initialize Experience Section (credentials timeline & entrance animation)
  initExperienceSection();

  // Initialize Projects Section (six working machines)
  initProjectsSection(lenis);

  // Initialize Currently Exploring Section (latent space map)
  initExploringSection();

  // Initialize Recognition Section (Publication & Kaggle credentials)
  initRecognitionSection();

  // Initialize Contact Section (Direct contact & closing site footer)
  initContactSection();

  // Fixed 01–06 section index (needs all sections built first)
  initSectionIndex(lenis);

  // Sections are live now; drop the marker that hides the build's prerendered copy
  document.querySelectorAll('[data-prerendered]').forEach((el) => el.removeAttribute('data-prerendered'));
});
