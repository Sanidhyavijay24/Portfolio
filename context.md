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
  - [x] Intro Section: Particle dissolve transition using @chenglou/pretext for DOM-free text layout. 3-column layout with synchronized sketch canvas & SVG diagram card. Residue particle drift system.
  - [x] Experience Section: Credentials timeline component (`02 // EXPERIENCE`). Implemented interactive HTML5 Canvas blueprint grid (`experienceGrid.ts`): architectural grid unroll synced with scroll entrance, plus mouse proximity spotlight field with combined Concept A (Finite Element cell cross-bracing diagonals) and Concept B (dynamic cursor-to-node vector triangulation beams + illuminated crosshairs at `0.75` peak opacity). Structured Chambal Fertilisers entry with a matching corner-bracket framed company header card and a slightly smaller title size (`16.5px`). Added internal tools bullet to AI Research Analyst role, added 2 new tags (`Next.js`, `REST / SSE`) to AI Engineer role (5 total), added 3 tags to AI Research Analyst role, and 3 tags to Chambal entry. Star alignment & full color consistency active. Respects prefers-reduced-motion.
  - [x] Projects Section (`03 // PROJECTS`): Built 4 tall ticket-style cards (`~1:2.2` aspect ratio) in a fixed row. Updated UrbanPINN collapsed state art window with `urbanpinn_image.png`. Integrated monochrome low-key vector flow-field background canvas (`projectsFlow.ts`) behind cards (`rgb(242,240,234)` lines, `#08080a` background, sparse density scaled to area, slow drift, low opacity ceiling). Included interactive `reseed ↺` control. Expanded project popup into a wide 2-column detail view (`~92%` width up to `1400px`, max-height `85vh`, added `data-lenis-prevent="true"`, isolated wheel event propagation, completely hid all scrollbars via `scrollbar-width: none`, `overflow-x: hidden`, and `::-webkit-scrollbar { display: none }`): full-width header row, 55/45 body split. Left column: architecture diagram window (`/architecture/<project-slug>.png` with fallback to SVG diagram), core description write-up, and `AeroML` `CdMin` finding callout block. Right column: `// DETAILS` bullet list (SIREN/physics-loss/coverage, forward/reverse-mode/ensemble/web-app, trigger/attach()/SDK, blame-algorithm), confirmed tech tags, restated status line, and `view repo ->` button. Responsive single-column collapse below `900px`. Respects `prefers-reduced-motion`.
  - [ ] Currently Exploring Section (Interactive matrix of active research interests)
  - [ ] Kaggle Section (Competitions, badges, and rankings showcase)
  - [ ] Contact Section (Interactive CLI terminal and direct channels)
















## Data Models & Contracts
- Single-page application architecture with modular TypeScript canvas renderers.

## Technical Debt & Notes
- Ensure high performance on 60fps canvas rendering by using requestAnimationFrame and offscreen pixel buffering for stipple noise.
