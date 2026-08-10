/**
 * @file neuralGraph.ts
 * @description Renders interactive Neural Network architecture graph visualizations on HTML5 Canvas
 */

interface Node {
  x: number;
  y: number;
  layer: number;
  radius: number;
  activation: number;
}

interface Edge {
  from: Node;
  to: Node;
  weight: number;
}

interface Pulse {
  edge: Edge;
  progress: number; // 0 to 1
  speed: number;
}

export class NeuralGraphEngine {
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  private networks: Array<{ nodes: Node[]; edges: Edge[]; pulses: Pulse[] }> = [];

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  public resize(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.initNetworks();
  }

  private initNetworks() {
    if (!this.width || !this.height) return;
    this.networks = [];

    const isMobile = this.width <= 768;

    if (isMobile) {
      // Mobile: Single compact network shifted to top-right corner
      const net1 = this.createNetwork(
        this.width * 0.80,
        this.height * 0.16,
        [3, 4, 3],
        36,
        20
      );
      this.networks.push(net1);
    } else {
      // Desktop Network 1: Upper Right Network (3-4-3 MLP structure)
      const net1 = this.createNetwork(
        this.width * 0.86,
        this.height * 0.22,
        [3, 4, 3],
        50,
        28
      );

      // Desktop Network 2: Lower Right Network (4-5-4 Deep Architecture)
      const net2 = this.createNetwork(
        this.width * 0.91,
        this.height * 0.62,
        [4, 5, 4],
        45,
        24
      );

      this.networks.push(net1, net2);
    }
  }

  private createNetwork(centerX: number, centerY: number, layers: number[], layerGap: number, nodeGap: number) {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const pulses: Pulse[] = [];

    const totalWidth = (layers.length - 1) * layerGap;
    const startX = centerX - totalWidth / 2;

    const layerNodes: Node[][] = [];

    layers.forEach((count, layerIdx) => {
      const x = startX + layerIdx * layerGap;
      const totalHeight = (count - 1) * nodeGap;
      const startY = centerY - totalHeight / 2;
      const currentLayer: Node[] = [];

      for (let i = 0; i < count; i++) {
        const node: Node = {
          x: x,
          y: startY + i * nodeGap,
          layer: layerIdx,
          radius: 5,
          activation: Math.random()
        };
        nodes.push(node);
        currentLayer.push(node);
      }
      layerNodes.push(currentLayer);
    });

    // Connect adjacent layers fully
    for (let l = 0; l < layerNodes.length - 1; l++) {
      const sourceLayer = layerNodes[l];
      const targetLayer = layerNodes[l + 1];

      sourceLayer.forEach(src => {
        targetLayer.forEach(tgt => {
          const edge: Edge = {
            from: src,
            to: tgt,
            weight: Math.random() * 0.8 + 0.2
          };
          edges.push(edge);

          // Add random activation pulses along synaptic lines
          if (Math.random() < 0.45) {
            pulses.push({
              edge: edge,
              progress: Math.random(),
              speed: 0.008 + Math.random() * 0.015
            });
          }
        });
      });
    }

    return { nodes, edges, pulses };
  }

  public render(time: number) {
    if (!this.ctx || !this.width || !this.height) return;

    this.networks.forEach(net => {
      // 1. Draw Synaptic Connections (Edges)
      net.edges.forEach(e => {
        this.ctx.beginPath();
        this.ctx.strokeStyle = `rgba(255, 255, 255, ${e.weight * 0.4})`;
        this.ctx.lineWidth = 1;
        this.ctx.moveTo(e.from.x, e.from.y);
        this.ctx.lineTo(e.to.x, e.to.y);
        this.ctx.stroke();
      });

      // 2. Animate and Draw Activation Pulses
      net.pulses.forEach(p => {
        p.progress += p.speed;
        if (p.progress > 1) {
          p.progress = 0;
        }

        const px = p.edge.from.x + (p.edge.to.x - p.edge.from.x) * p.progress;
        const py = p.edge.from.y + (p.edge.to.y - p.edge.from.y) * p.progress;

        this.ctx.beginPath();
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = '#00f0ff';
        this.ctx.shadowBlur = 8;
        this.ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
      });

      // 3. Draw Network Vertices (Nodes)
      net.nodes.forEach(n => {
        // Outer glow
        this.ctx.beginPath();
        this.ctx.fillStyle = '#ffffff';
        this.ctx.shadowColor = '#ffffff';
        this.ctx.shadowBlur = 10;
        this.ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        // Inner solid core
        this.ctx.beginPath();
        this.ctx.fillStyle = '#ffffff';
        this.ctx.arc(n.x, n.y, n.radius * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
      });
    });
  }
}
