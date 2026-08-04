/**
 * @file exploringAutomata.ts
 * @description Cellular Automata lattice background canvas for Section 04 // CURRENTLY EXPLORING
 * @module frontend/scripts/canvas/exploringAutomata
 */

export class ExploringAutomataEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cols = 0;
  private rows = 0;
  private cellSize = 12;
  private grid: number[][] = [];
  private nextGrid: number[][] = [];
  private lastStepTime = 0;
  private stepInterval = 140; // Step update every 140ms
  private mouseX = -1000;
  private mouseY = -1000;
  private isHovered = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get 2d context for exploring canvas');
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
      this.isHovered = true;
      this.seedNearMouse();
    });

    parent.addEventListener('mouseleave', () => {
      this.isHovered = false;
      this.mouseX = -1000;
      this.mouseY = -1000;
    });
  }

  public resize(width: number, height: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    this.ctx.scale(dpr, dpr);

    this.cols = Math.ceil(width / this.cellSize);
    this.rows = Math.ceil(height / this.cellSize);

    this.grid = Array.from({ length: this.cols }, () =>
      Array.from({ length: this.rows }, () => (Math.random() < 0.06 ? 1 : 0))
    );
    this.nextGrid = Array.from({ length: this.cols }, () => Array.from({ length: this.rows }, () => 0));
  }

  private seedNearMouse(): void {
    if (this.cols === 0 || this.rows === 0) return;
    const centerCol = Math.floor(this.mouseX / this.cellSize);
    const centerRow = Math.floor(this.mouseY / this.cellSize);

    const radius = 3;
    for (let c = centerCol - radius; c <= centerCol + radius; c++) {
      for (let r = centerRow - radius; r <= centerRow + radius; r++) {
        if (c >= 0 && c < this.cols && r >= 0 && r < this.rows) {
          if (Math.random() < 0.45) {
            this.grid[c][r] = 1;
          }
        }
      }
    }
  }

  private stepAutomata(): void {
    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        let neighbors = 0;

        for (let i = -1; i <= 1; i++) {
          for (let j = -1; j <= 1; j++) {
            if (i === 0 && j === 0) continue;
            const nc = (c + i + this.cols) % this.cols;
            const nr = (r + j + this.rows) % this.rows;
            neighbors += this.grid[nc][nr] > 0 ? 1 : 0;
          }
        }

        const state = this.grid[c][r];
        if (state === 1) {
          // Survival rule
          this.nextGrid[c][r] = neighbors === 2 || neighbors === 3 ? 1 : 0;
        } else {
          // Birth rule
          this.nextGrid[c][r] = neighbors === 3 ? 1 : 0;
        }

        // Random subtle mutation / spontaneous spawn (0.05% chance)
        if (this.nextGrid[c][r] === 0 && Math.random() < 0.0005) {
          this.nextGrid[c][r] = 1;
        }
      }
    }

    // Swap grids
    const temp = this.grid;
    this.grid = this.nextGrid;
    this.nextGrid = temp;
  }

  public render(timestamp: number): void {
    const parent = this.canvas.parentElement;
    const width = parent ? parent.clientWidth : window.innerWidth;
    const height = parent ? parent.clientHeight : window.innerHeight;

    this.ctx.clearRect(0, 0, width, height);

    // Step cellular automata on interval
    if (timestamp - this.lastStepTime > this.stepInterval) {
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        this.stepAutomata();
      }
      this.lastStepTime = timestamp;
    }

    // Render cells in ultra-low opacity monochrome
    this.ctx.strokeStyle = 'rgba(242, 240, 234, 0.035)';
    this.ctx.lineWidth = 0.5;

    for (let c = 0; c < this.cols; c++) {
      for (let r = 0; r < this.rows; r++) {
        if (this.grid[c][r] === 1) {
          const x = c * this.cellSize;
          const y = r * this.cellSize;

          // Fill active cell in ultra-faint gray fill
          this.ctx.fillStyle = 'rgba(242, 240, 234, 0.025)';
          this.ctx.fillRect(x + 1, y + 1, this.cellSize - 2, this.cellSize - 2);

          // Hairline square outline
          this.ctx.strokeRect(x + 0.5, y + 0.5, this.cellSize - 1, this.cellSize - 1);
        }
      }
    }
  }
}
