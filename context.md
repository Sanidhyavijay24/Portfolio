# Context Ledger: Sanidhyavijay Portfolio

## Project Overview
Interactive, high-aesthetic, flowing ML/AI Engineer & Data Scientist Portfolio for **Sanidhya Vijay**. The header and hero section faithfully recreates the minimalist editorial technical aesthetic (Swiss typography + dynamic WebGL/Canvas mathematical sine curves, stipple dithering, floating LaTeX/code nodes, and neural network graphs).

## Tech Stack
- **Runtime & Package Manager:** Bun (exclusive)
- **Frontend Core:** HTML5, Modern TypeScript (ESNext), Vanilla CSS (Custom Design Tokens)
- **Animation & Visuals:** GSAP + ScrollTrigger, HTML5 Canvas / WebGL (Interactive Stipple & Sine Wave Physics Engine), Lenis (Smooth Scroll), Lucide/SVG Icons
- **Fonts:** Google Fonts (Bebas Neue / Syne / JetBrains Mono / Inter)

## Architecture
```
c:\Codes\Portfolio/
├── context.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── public/
│   └── src/
│       ├── styles/
│       │   ├── variables.css
│       │   ├── header.css
│       │   └── main.css
│       ├── scripts/
│       │   ├── canvas/
│       │   │   ├── stipple.ts
│       │   │   ├── wave.ts
│       │   │   └── neuralGraph.ts
│       │   ├── animation.ts
│       │   └── main.ts
```

## Feature Status Checklist
- [x] Context ledger initialization (`context.md`)
- [x] Frontend directory setup & `package.json` with Bun
- [x] Editorial Header Component (Swiss typography, exact text layout, star badges, responsive sub-headers)
- [x] Physics Canvas Hero (Stipple particle field, animated mathematical sine waves, glowing formula nodes, neural net visualizer)
- [x] Header Refinement: Removed status pill badge and static glowing radial orb from the canvas
- [x] Header Refinement: Replaced star glyphs with mathematically precise, vertically-aligned, sharp 6-pointed needle stars
- [x] Header Refinement: Shifted `def set _rrna3ry(kewv)` code block directly under the name in the empty space (`left: 6%; top: 20%`), and fixed right-side formula overlaps (restored `right`-based spacing)
- [x] Header Refinement: Replaced gibberish code snippets with clean, meaningful, valid PyTorch machine learning code (Self-Attention dot-product scaling & masking, Sequential Layer feedforward module)
- [x] Header Refinement: Replaced gibberish math equations with mathematically correct, high-relevance ML formulas (KL Divergence $D_{KL}(P \parallel Q)$, Student's t-Distribution density, and RBF Kernel $K(x, x')$) and shifted right-side equations lower and RBF Kernel leftward (`left: 10%`) for optimal spacing
- [x] Developer Experience Fix: Updated `frontend/package.json` `"dev"` script to `"bun run server.ts"` and updated `frontend/tsconfig.json` `"include"` array to recognize Bun types in `server.ts` with zero red squiggly lint errors
- [x] Repository Setup: Created `.gitignore` and `README.md` to prepare project for clean GitHub tracking
- [x] Canvas Motion Refinement: Implemented 5,600 high-density dual corner (bottom-left & top-right) stipple pixel field with bright organic sine-wave fading & flickering motion + interactive cursor glow

- [x] Canvas Motion Refinement: Implemented 4-directional diagonal shooting star trails (spawning from top, bottom, left, and right edges at a subtle, reduced frequency) with lingering stipple pixel wakes
- [ ] Website Section Implementation Phase:
  - [x] Intro Section: Particle dissolve transition using @chenglou/pretext for DOM-free text layout. Hero overlay elements break into particles: character particles assemble the text with 1:1 pixel accuracy, while ~26% unclaimed residue particles drift off into the background with increased opacity (25%-50%) and size (1.2px-2.7px). Post-assembly, the same canvas loop stays active behind DOM text rendering the lingering residue particles drifting continuously with screen wrapping and text clearance masking for optimal contrast. Auto-cycles 4 technical linework sketches on the right. Respects prefers-reduced-motion.
  - [ ] Experience Section (Clean brutalist timeline)
  - [ ] Projects Section (High-metric glassmorphism cards)
  - [ ] Currently Exploring Section (Interactive matrix of active research interests)
  - [ ] Kaggle Section (Competitions, badges, and rankings showcase)
  - [ ] Contact Section (Interactive CLI terminal and direct channels)
















## Data Models & Contracts
- Single-page application architecture with modular TypeScript canvas renderers.

## Technical Debt & Notes
- Ensure high performance on 60fps canvas rendering by using requestAnimationFrame and offscreen pixel buffering for stipple noise.
