/**
 * @file stipple.ts
 * @description High-density corner stipple dither field with live organic pixel fading motion and occasional shooting star trails
 */

import { isPhone } from '../visibility';

interface StipplePixel {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  phase: number;
  freq: number;
  corner: 'bottom-left' | 'top-right';
  glow: number; // Lingering glow intensity [0, 1] triggered by cursor or shooting stars
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  speed: number;
  active: boolean;
}

export class StippleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  private pixels: StipplePixel[] = [];
  private stars: ShootingStar[] = [];
  private mouseX: number = -1000;
  private mouseY: number = -1000;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2d context');
    this.ctx = context;
  }

  public resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.initStipplePattern();
  }

  public setMouse(x: number, y: number) {
    this.mouseX = x;
    this.mouseY = y;
  }

  private initStipplePattern() {
    if (!this.width || !this.height) return;
    this.pixels = [];
    this.stars = [];

    // A phone's hero is about a sixth of the desktop area, so it needs fewer dots
    const countPerCorner = isPhone() ? 1800 : 2800;

    // 1. Bottom-Left Corner Cluster
    for (let i = 0; i < countPerCorner; i++) {
      const radiusMax = Math.hypot(this.width * 0.55, this.height * 0.75);
      const rRatio = Math.pow(Math.random(), 2.0);
      const dist = rRatio * radiusMax;
      const angle = (Math.random() * 1.2 - 0.1) * (Math.PI / 2);

      const x = dist * Math.cos(angle);
      const y = this.height - dist * Math.sin(angle);

      const falloff = Math.max(0.12, 1 - (dist / radiusMax));
      const baseAlpha = Math.min(1.0, falloff * (Math.random() * 0.7 + 0.3));

      this.pixels.push({
        x: Math.max(0, Math.min(this.width, x)),
        y: Math.max(0, Math.min(this.height, y)),
        size: Math.random() < 0.75 ? 1 : (Math.random() < 0.9 ? 1.5 : 2),
        baseAlpha,
        phase: Math.random() * Math.PI * 2,
        freq: 0.002 + Math.random() * 0.004,
        corner: 'bottom-left',
        glow: 0
      });
    }

    // 2. Top-Right Corner Cluster
    for (let i = 0; i < countPerCorner; i++) {
      const radiusMax = Math.hypot(this.width * 0.52, this.height * 0.7);
      const rRatio = Math.pow(Math.random(), 2.0);
      const dist = rRatio * radiusMax;
      const angle = (Math.random() * 1.2 + 0.9) * (Math.PI / 2);

      const x = this.width + dist * Math.cos(angle);
      const y = dist * Math.sin(angle);

      const falloff = Math.max(0.12, 1 - (dist / radiusMax));
      const baseAlpha = Math.min(1.0, falloff * (Math.random() * 0.7 + 0.3));

      this.pixels.push({
        x: Math.max(0, Math.min(this.width, x)),
        y: Math.max(0, Math.min(this.height, y)),
        size: Math.random() < 0.75 ? 1 : (Math.random() < 0.9 ? 1.5 : 2),
        baseAlpha,
        phase: Math.random() * Math.PI * 2,
        freq: 0.002 + Math.random() * 0.004,
        corner: 'top-right',
        glow: 0
      });
    }
  }

  private spawnShootingStar() {
    // Pick random edge to spawn from: 0 = Top, 1 = Bottom, 2 = Left, 3 = Right
    const edge = Math.floor(Math.random() * 4);
    let startX = 0;
    let startY = 0;

    const offset = 30; // Spawn just offscreen

    switch (edge) {
      case 0: // Top Edge
        startX = Math.random() * this.width;
        startY = -offset;
        break;
      case 1: // Bottom Edge
        startX = Math.random() * this.width;
        startY = this.height + offset;
        break;
      case 2: // Left Edge
        startX = -offset;
        startY = Math.random() * this.height;
        break;
      case 3: // Right Edge
        startX = this.width + offset;
        startY = Math.random() * this.height;
        break;
    }

    // Aim the shooting star towards the central region of the canvas
    const targetX = this.width * (0.25 + Math.random() * 0.5);
    const targetY = this.height * (0.25 + Math.random() * 0.5);

    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy);

    // Speed vector calculation
    const speed = 9 + Math.random() * 8;
    const vx = (dx / dist) * speed;
    const vy = (dy / dist) * speed;

    this.stars.push({
      x: startX,
      y: startY,
      vx,
      vy,
      length: 100 + Math.random() * 90,
      speed,
      active: true
    });
  }

  public render(time: number, steps = 1) {
    if (!this.ctx || !this.width || !this.height) return;

    // 1. Spawning shooting stars occasionally (reduced frequency)
    const activeStars = this.stars.filter(s => s.active);
    if (activeStars.length < 2 && Math.random() < 0.0035 * steps) {
      this.spawnShootingStar();
    }


    // 2. Update and render shooting stars
    this.ctx.save();
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      if (!s.active) continue;

      s.x += s.vx * steps;
      s.y += s.vy * steps;

      // Deactivate star if it crosses bounds completely
      if (
        s.x > this.width + s.length ||
        s.y > this.height + s.length ||
        s.x < -s.length ||
        s.y < -s.length
      ) {
        s.active = false;
        continue;
      }

      // Draw the thin streak gradient tail
      const tailX = s.x - (s.vx / s.speed) * s.length;
      const tailY = s.y - (s.vy / s.speed) * s.length;

      const gradient = this.ctx.createLinearGradient(tailX, tailY, s.x, s.y);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.35)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0.95)');

      this.ctx.strokeStyle = gradient;
      this.ctx.lineWidth = 1.2;
      this.ctx.beginPath();
      this.ctx.moveTo(tailX, tailY);
      this.ctx.lineTo(s.x, s.y);
      this.ctx.stroke();
    }
    this.ctx.restore();

    // 3. Render stipple pixels with twinkling, cursor glow, and shooting star trails
    this.ctx.fillStyle = '#ffffff';
    const decay = 0.94 ** steps;

    for (let i = 0; i < this.pixels.length; i++) {
      const p = this.pixels[i];

      // Decay any existing lingering glow (simulates lingering wake effect)
      p.glow *= decay;

      // Twin-frequency organic fading
      const fadeFactor = 0.25 + 0.75 * Math.sin(time * p.freq + p.phase);

      // Check proximity to mouse pointer
      const dxMouse = this.mouseX - p.x;
      const dyMouse = this.mouseY - p.y;
      const mouseDist = Math.hypot(dxMouse, dyMouse);

      if (mouseDist < 140) {
        const influence = 1 - mouseDist / 140;
        p.glow = Math.max(p.glow, influence * 0.7);
      }

      // Check proximity to active shooting stars to trigger a lingering trail glow
      for (let j = 0; j < this.stars.length; j++) {
        const s = this.stars[j];
        if (!s.active) continue;

        const dxStar = s.x - p.x;
        const dyStar = s.y - p.y;
        const starDist = Math.hypot(dxStar, dyStar);

        // If star head is close, ignite lingering pixel glow
        if (starDist < 75) {
          const influence = 1 - starDist / 75;
          p.glow = Math.max(p.glow, influence * 0.95);
        }
      }

      let alpha = p.baseAlpha * fadeFactor + p.glow * 0.8;
      let renderSize = p.size;

      if (p.glow > 0.1) {
        renderSize += p.glow * 1.2; // expand slightly when glowing
      }

      alpha = Math.max(0, Math.min(1.0, alpha));
      if (alpha < 0.03) continue;

      this.ctx.globalAlpha = alpha;
      this.ctx.fillRect(Math.round(p.x), Math.round(p.y), renderSize, renderSize);
    }

    this.ctx.globalAlpha = 1.0;
  }
}
