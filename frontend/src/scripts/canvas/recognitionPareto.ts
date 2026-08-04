/**
 * @file recognitionPareto.ts
 * @description Pareto Frontier & Hyper-Volume Hyperplane canvas background for Section 05 // RECOGNITION
 * @module frontend/scripts/canvas/recognitionPareto
 */

interface ParetoPoint {
  x: number;
  y: number;
  label: string;
}

export class RecognitionParetoEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mouseX = -1000;
  private mouseY = -1000;
  private points: ParetoPoint[] = [];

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
    this.ctx.scale(dpr, dpr);

    // Generate static Pareto optimal benchmark points
    this.points = [
      { x: width * 0.15, y: height * 0.75, label: 'P₁' },
      { x: width * 0.32, y: height * 0.48, label: 'P₂ (IEEE)' },
      { x: width * 0.55, y: height * 0.30, label: 'P₃ (Top 2.1%)' },
      { x: width * 0.78, y: height * 0.18, label: 'P₄' },
      { x: width * 0.90, y: height * 0.12, label: 'P₅' }
    ];
  }

  public render(timestamp: number): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;

    this.ctx.clearRect(0, 0, width, height);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeOffset = prefersReducedMotion ? 0 : Math.sin(timestamp * 0.0006) * 12;

    // 1. Draw Diagonal Hyper-Volume Hyperplane Grid Lines
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(242, 240, 234, 0.025)';
    this.ctx.lineWidth = 0.5;
    this.ctx.setLineDash([3, 8]);

    const step = 80;
    for (let x = -height; x < width + height; x += step) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x + height * 0.8, height);
      this.ctx.stroke();
    }
    this.ctx.restore();

    // 2. Draw Pareto Frontier Curves
    if (this.points.length >= 3) {
      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(242, 240, 234, 0.05)';
      this.ctx.lineWidth = 1;
      this.ctx.setLineDash([6, 5]);

      // Primary Pareto Frontier Curve
      this.ctx.beginPath();
      this.ctx.moveTo(this.points[0].x, this.points[0].y + timeOffset * 0.3);
      for (let i = 1; i < this.points.length; i++) {
        const pPrev = this.points[i - 1];
        const pCurr = this.points[i];
        const cpX = (pPrev.x + pCurr.x) / 2;
        const cpY = (pPrev.y + pCurr.y) / 2;
        this.ctx.quadraticCurveTo(cpX, cpY + timeOffset * 0.2, pCurr.x, pCurr.y + timeOffset * 0.3);
      }
      this.ctx.stroke();

      // Secondary Faint Shadow Pareto Arc
      this.ctx.strokeStyle = 'rgba(242, 240, 234, 0.025)';
      this.ctx.setLineDash([2, 6]);
      this.ctx.beginPath();
      this.ctx.moveTo(this.points[0].x - 30, this.points[0].y + 40);
      for (let i = 1; i < this.points.length; i++) {
        const pCurr = this.points[i];
        this.ctx.lineTo(pCurr.x - 30, pCurr.y + 40);
      }
      this.ctx.stroke();
      this.ctx.restore();
    }

    // 3. Draw Benchmark Point Micro-Crosses (+) and Labels
    this.ctx.save();
    this.ctx.strokeStyle = 'rgba(242, 240, 234, 0.12)';
    this.ctx.fillStyle = 'rgba(242, 240, 234, 0.25)';
    this.ctx.font = '9px "JetBrains Mono", monospace';

    this.points.forEach((pt) => {
      const y = pt.y + timeOffset * 0.3;
      const crossSize = 3.5;

      // Draw Crosshair
      this.ctx.beginPath();
      this.ctx.moveTo(pt.x - crossSize, y);
      this.ctx.lineTo(pt.x + crossSize, y);
      this.ctx.moveTo(pt.x, y - crossSize);
      this.ctx.lineTo(pt.x, y + crossSize);
      this.ctx.stroke();

      // Label
      this.ctx.fillText(pt.label, pt.x + 8, y + 3);
    });
    this.ctx.restore();

    // 4. Interactive Mouse Proximity Tangent Beam
    if (this.mouseX > 0 && this.mouseY > 0 && !prefersReducedMotion) {
      // Find nearest Pareto point
      let minDist = Infinity;
      let nearestPt: ParetoPoint | null = null;

      this.points.forEach((pt) => {
        const d = Math.hypot(this.mouseX - pt.x, this.mouseY - pt.y);
        if (d < minDist) {
          minDist = d;
          nearestPt = pt;
        }
      });

      if (nearestPt && minDist < 220) {
        const pt = nearestPt as ParetoPoint;
        const opacity = (1 - minDist / 220) * 0.18;

        this.ctx.save();
        this.ctx.strokeStyle = `rgba(242, 240, 234, ${opacity})`;
        this.ctx.lineWidth = 0.6;
        this.ctx.setLineDash([3, 3]);

        // Line connecting cursor to nearest Pareto point
        this.ctx.beginPath();
        this.ctx.moveTo(this.mouseX, this.mouseY);
        this.ctx.lineTo(pt.x, pt.y + timeOffset * 0.3);
        this.ctx.stroke();

        // Tangent derivative label next to mouse cursor
        this.ctx.fillStyle = `rgba(242, 240, 234, ${opacity * 1.5})`;
        this.ctx.font = '9px "JetBrains Mono", monospace';
        this.ctx.fillText('dJ/dθ = 0', this.mouseX + 10, this.mouseY - 6);
        this.ctx.restore();
      }
    }
  }
}
