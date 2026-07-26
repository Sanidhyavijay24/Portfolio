/**
 * @file wave.ts
 * @description Renders dynamic mathematical sine / bezier curves matching the exact hero diagram trajectory
 */

export class MathematicalWaveEngine {
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public resize(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  public render(time: number) {
    if (!this.ctx || !this.width || !this.height) return;

    const t = time * 0.0008;

    this.ctx.save();
    this.ctx.lineWidth = 1.75;

    // Line 1: Primary upward sweeping mathematical curve (from bottom-left to top-right)
    this.ctx.beginPath();
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';

    const p0 = { x: 0, y: this.height * 0.85 };
    const p1 = { 
      x: this.width * 0.35, 
      y: this.height * 0.95 + Math.sin(t) * 15 
    };
    const p2 = { 
      x: this.width * 0.55, 
      y: this.height * 0.2 + Math.cos(t * 1.2) * 20 
    };
    const p3 = { x: this.width, y: this.height * 0.35 + Math.sin(t * 0.8) * 10 };

    this.ctx.moveTo(p0.x, p0.y);
    this.ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    this.ctx.stroke();

    // Line 2: Intersecting smooth sine wave (crossing through center to lower right)
    this.ctx.beginPath();
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';

    const q0 = { x: 0, y: this.height * 0.9 };
    const q1 = { 
      x: this.width * 0.45, 
      y: this.height * 0.5 + Math.cos(t * 0.9) * 25 
    };
    const q2 = { 
      x: this.width * 0.75, 
      y: this.height * 0.92 + Math.sin(t * 1.1) * 15 
    };
    const q3 = { x: this.width, y: this.height * 0.75 };

    this.ctx.moveTo(q0.x, q0.y);
    this.ctx.bezierCurveTo(q1.x, q1.y, q2.x, q2.y, q3.x, q3.y);
    this.ctx.stroke();

    this.ctx.restore();
  }
}

