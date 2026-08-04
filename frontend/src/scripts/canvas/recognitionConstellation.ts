/**
 * @file recognitionConstellation.ts
 * @description Constellation Star Map & Triangulation Vector background canvas for Section 05 // RECOGNITION
 * @module frontend/scripts/canvas/recognitionConstellation
 */

interface StarNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
}

export class RecognitionConstellationEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private nodes: StarNode[] = [];
  private maxNodes = 55;
  private connectDistance = 130;
  private mouseRadius = 190;
  private mouseX = -1000;
  private mouseY = -1000;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2d context for recognition canvas');
    this.ctx = context;

    this.initListeners();
  }

  private initListeners(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    parent.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
    });

    parent.addEventListener('mouseleave', () => {
      this.mouseX = -1000;
      this.mouseY = -1000;
    });
  }

  public resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.canvas.style.width = `${width}px`;
    this.canvas.style.height = `${height}px`;

    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.scale(dpr, dpr);

    // Density scaled to canvas area
    const area = width * height;
    const count = Math.min(Math.floor(area / 16000), this.maxNodes);

    this.nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.2 + 1.0,
      alpha: Math.random() * 0.4 + 0.25
    }));
  }

  public render(timestamp: number): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;

    this.ctx.clearRect(0, 0, width, height);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Update Node Positions (unless prefers-reduced-motion)
    if (!prefersReducedMotion) {
      for (const node of this.nodes) {
        node.x += node.vx;
        node.y += node.vy;

        // Bounce gently off boundaries
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      }
    }

    // 2. Draw Inter-Node Triangulation Lines
    this.ctx.lineWidth = 0.5;

    for (let i = 0; i < this.nodes.length; i++) {
      const nodeA = this.nodes[i];

      for (let j = i + 1; j < this.nodes.length; j++) {
        const nodeB = this.nodes[j];
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        const dist = Math.hypot(dx, dy);

        if (dist < this.connectDistance) {
          const lineAlpha = (1 - dist / this.connectDistance) * 0.045;
          this.ctx.strokeStyle = `rgba(242, 240, 234, ${lineAlpha})`;
          this.ctx.beginPath();
          this.ctx.moveTo(nodeA.x, nodeA.y);
          this.ctx.lineTo(nodeB.x, nodeB.y);
          this.ctx.stroke();
        }
      }

      // 3. Mouse Proximity Triangulation Connections
      if (this.mouseX > 0 && this.mouseY > 0) {
        const mdx = this.mouseX - nodeA.x;
        const mdy = this.mouseY - nodeA.y;
        const mdist = Math.hypot(mdx, mdy);

        if (mdist < this.mouseRadius) {
          const mouseLineAlpha = (1 - mdist / this.mouseRadius) * 0.16;
          this.ctx.strokeStyle = `rgba(242, 240, 234, ${mouseLineAlpha})`;
          this.ctx.beginPath();
          this.ctx.moveTo(this.mouseX, this.mouseY);
          this.ctx.lineTo(nodeA.x, nodeA.y);
          this.ctx.stroke();
        }
      }

      // 4. Render Perfectly Round Micro-Star Circles (Pixel Snapped)
      const px = Math.round(nodeA.x);
      const py = Math.round(nodeA.y);
      const r = Math.max(1.2, nodeA.radius);

      this.ctx.fillStyle = `rgba(242, 240, 234, ${nodeA.alpha * 0.5})`;
      this.ctx.beginPath();
      this.ctx.arc(px, py, r, 0, Math.PI * 2);
      this.ctx.fill();
    }
  }
}
