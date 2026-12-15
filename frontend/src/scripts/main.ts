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
import { observeVisibility } from './visibility';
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

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Mouse movement listener for interactive stipple particle aura
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    stipple.setMouse(x, y);
  });

  // Main 60FPS Canvas Render Loop
  function renderLoop(time: number) {
    if (!ctx) return;
    
    const parent = canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;
    
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    // Layer 1: Stipple Granular Dither Noise
    stipple.render(time);

    // Layer 2: Dynamic Mathematical Wave Trajectories
    wave.render(time);

    // Layer 3: Interactive Neural Network Graphs
    neuralGraph.render(time);

    heroRafId = heroVisible ? requestAnimationFrame(renderLoop) : 0;
  }

  // Pause the hero loop while the hero is scrolled out of view
  let heroVisible = true;
  let heroRafId = requestAnimationFrame(renderLoop);
  observeVisibility(canvas, (visible) => {
    heroVisible = visible;
    if (visible && !heroRafId) heroRafId = requestAnimationFrame(renderLoop);
  });

  // Initialize Header Intro Animations
  const lenis = initAnimations();

  // Initialize Intro Section (dissolve transition + hover sketches)
  initIntroSection();

  // Initialize Experience Section (credentials timeline & entrance animation)
  initExperienceSection();

  // Initialize Projects Section (dealt ticket cards & interactive popup)
  initProjectsSection();

  // Initialize Currently Exploring Section (quiet status list & entrance animation)
  initExploringSection();

  // Initialize Recognition Section (Publication & Kaggle credentials)
  initRecognitionSection();

  // Initialize Contact Section (Direct contact & closing site footer)
  initContactSection();

  // Fixed 01–06 section index (needs all sections built first)
  initSectionIndex(lenis);
});
