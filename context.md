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
  - [x] Projects Section (`03 // PROJECTS`): Built 4 tall ticket-style cards (`~1:2.2` aspect ratio) in a fixed row. Populated all 4 collapsed card art windows with real image assets (`urbanpinn.png`, `aeroml.png`, `pgtime.png`, `traceback-ai.png`) and architecture diagram windows (`/architecture/urbanpinn.png`, `/architecture/aeroml.png`, `/architecture/pgtime.png`). Added side-by-side preview image thumbnails (`.card-previews-row`) below the description text on all 4 collapsed cards (`urbanpinn`: `urbanpinn_1.png`, `urbanpinn_2.png`; `aeroml`: `aeroml_1.png`, `aeroml_2.png`; `pgtime`: `pgtime_1.png`, `pgtime_2.png`; `traceback-ai`: `tracebackai_1.png`, `tracebackai_2.png`) with true transparent background fill (`background: transparent`), zero border (`border: none`), zero padding (`padding: 0`), and full-size image scaling (`width: 100%`, `height: 100%`, `object-fit: cover`) to blend PNG vector artwork directly onto the dark card surface. Shifted summary description text downwards (`margin-top: 16px`) for balanced vertical centering and pushed dual preview thumbnails further downward (`padding-bottom: 12px` on card, `margin-bottom: 0`) towards the bottom border of each card. Added GitHub SVG icon button to the top-right header bar of each collapsed card directly to the left of the sparkle star icon (with `stopPropagation()` so direct repo links function cleanly without triggering modal popups). Removed bottom card footer row (`001`, `+`, `view repo ->`). Positioned project-specific tech tags directly below the art window image slot on each collapsed card (`urbanpinn`: PyTorch, PINNs, SIREN, Autodiff, Navier-Stokes, 3D Wind Sim; `aeroml`: TensorFlow, PCA, Gradient Search, Ensemble, Bun / Hono; `pgtime`: C, PostgreSQL, Triggers, Node / Python / Go SDKs; `traceback-ai`: Python, Cascade-Weighted Blame, Execution Tracing, Multi-Agent). Added creative glassmorphic `WORKING ON IT` floating badge (`.card-work-badge`, scaled to `11px` font & `5px 12px` padding) to the top-right corner of the collapsed card art window for `IN PROGRESS` projects (`Traceback AI`). Removed blinking white dot from modal overlay work badge. Implemented blurred in-progress overlay (`.modal-work-overlay` with `WORKING ON IT` badge) for `Traceback AI` (and `IN PROGRESS` projects) while keeping top-right header control buttons (`X` close & GitHub icon) clear and interactive. Restored clean high-level summary descriptions on collapsed cards while assigning diagram figure caption text (`FIG. 01` for UrbanPINN, `FIG. 02` for AeroML, `FIG. 03 — write path...` for PGTime) to the modal popup view under the architecture diagram. Integrated monochrome low-key vector flow-field background canvas (`projectsFlow.ts`) behind cards (`rgb(242,240,234)` lines, `#08080a` background, sparse density scaled to area, slow drift, low opacity ceiling). Included interactive `reseed ↺` control. Expanded project popup into a wider 2-column detail view (`min(96%, 1650px)` width, `90vh` max-height, `data-lenis-prevent="true"`, isolated wheel event propagation, completely hid all scrollbars): removed `CODE_001` tag, replaced bottom `view repo ->` text button with an enhanced GitHub SVG icon button (`38x38px`, `20px` SVG, glowing subtle border + contrast hover fill) positioned in `.modal-right-header` next to scaled `38x38px` close (`X`) control. Fixed right column vertical alignment (`justify-content: flex-start`) eliminating blank gap above `// DETAILS`. Removed finding callout block (`modal-finding-block`). Shifted header action buttons inward (`padding-right: 16px` on right column, `margin-right: 8px`) ensuring zero contact with the modal card's outer right border. Flushed architecture diagram directly to top-left border (`max-height: 480px`, `62/38` split). Expanded `// DETAILS` lists for UrbanPINN, AeroML, and PGTime into comprehensive technical bullets (6, 6, and 7 bullets respectively). Removed bottom meta section (tech tags + status line + dashed divider). Responsive single-column collapse below `900px`. Respects `prefers-reduced-motion`.
  - [x] Currently Exploring Section (`04 // CURRENTLY EXPLORING`): Built quiet status list of active research/side-projects (`exploring.ts` & `exploring.css`). Integrated 3 exact entries ("Circuit discovery in a tiny transformer" [researching], "An autonomous ML research agent" [building], "ESA machine unlearning challenge" [active]). Full-width rows with thin hairline dividers, no cards, no box-shadows/glows. Left column features tiny 6px status dots: static for researching/building, and slow opacity heartbeat breathe animation (`~2.5s` cycle, opacity `0.35` -> `0.95`, no glow) for active. Custom SVG specimen icons (modular arithmetic clock face, iterative refresh loop arrow, satellite & debris fragments) with Rest opacity (`0.45`) brightening to `0.95` on row hover. Title in serif display typography (`var(--font-section)`), body description in `var(--font-body)` (`13.5px`, `#C9C7BE`). **Background Canvas**: Conway-style Cellular Automata Field (`exploringAutomata.ts`), featuring a sparse 12px lattice of binary state cells in low monochrome opacity (`2%–5%`), where mouse movement over the section seeds new active cells that slowly evolve and decay over time. Staggered one-time entrance animation (`120ms` per row, `IntersectionObserver` 0.25 threshold, unobserve after firing). Full `prefers-reduced-motion` support.
  - [x] Brand Assets & Favicon: Created sharp vector SVG brand favicon (`frontend/public/favicon.svg`) featuring the portfolio's signature 6-pointed needle star glyph set inside a dark squircle (`#08080A` fill, `rgba(255,255,255,0.18)` stroke, `#F2F0EA` star path). Linked `<link rel="icon" type="image/svg+xml" href="/favicon.svg">` and `<link rel="apple-touch-icon" href="/favicon.svg">` in `index.html`. Replaced long em dash (`—`) with standard dash (`-`) in `<title>` and `og:title` tags for clean browser tab rendering (`Sanidhya Vijay - ML Engineer • AI Engineer • Data Scientist`).
  - [x] Recognition Section (`05 // RECOGNITION`): Built 2-column layout pairing IEEE publication credentials with Kaggle & open-source stats (`recognition.ts` & `recognition.css`). Left column features centered publication block (`// PUBLICATION · LEAD AUTHOR`, `~230x298px` paper frame with 26px corner-bracket accents, static preview SVG, IEEE Xplore link) and an **Open Source & Codebase** block below it (top row pair: `pgtime` Author card & `XGBoost` Contributor card; middle bottom: `InvenTree` Contributor card centered below both). Center column features vertical hairline ruler divider with 4 perpendicular tick marks (`min-height: 560px`). Right column features `// KAGGLE SCOREBOARD`, Kaggle rank (`1,294` / `61,484 · notebooks expert`), dynamic rank-position ruler with calculated percentile marker (`2.1%` position along full track with `top 5%` highlighted segment), 7 metallic bronze medal SVG marks (`stroke: #CD7F32`, `fill: rgba(205,127,50,0.15)`) resting on a baseline shelf, activity metrics (`295 upvotes · 241 forks · highest ever: #1,293`), and a **Top 5 Featured Notebooks feed** displaying your top 5 notebooks (*NDR_trial1* ▲ 57, *Arrhenius Kinetics* ▲ 47, *ROGII Geostat Hybrid* ▲ 34, *Adaptive_blending* ▲ 24, *MedGemma 1.5* ▲ 23) with bronze medal icons linking directly to their respective Kaggle code URLs. Clean dark `#08080a` background (canvas background animation removed per request). Faint 6-pointed needle star watermark (`150x150px`, `4%` opacity) preserved in the section's far bottom-right outer margin (`bottom: 24px; right: 32px`). Reliable entrance animation via `IntersectionObserver` (`0.08` threshold). Responsive single-column collapse below `900px`. Full `prefers-reduced-motion` support.
  - [x] Contact Section (`06 // CONTACT`): Built quiet, frictionless closing section (`contact.ts` & `contact.css`). Features standard `[ 06 // CONTACT ]` header with hairline divider, terminal prompt eyebrow (`> reach me at`), dominant email address (`sanidhyavijay2004@gmail.com`) rendered in large serif display typography with `mailto:` link + automated click-to-copy clipboard mechanism triggering an inline `[ copied ]` confirmation badge (`#CD7F32` warm bronze accent fading in/out over 1.5s), secondary mono meta line (phone `tel:` link [`+91 7014911610`] and `India · UTC+5:30` timezone), profile links row (`github →`, `linkedin →` [https://www.linkedin.com/in/sanidhya-vijay-603a0035b/], `kaggle →`), and an integrated site closing footer (`© 2026 Sanidhya Vijay. All rights reserved. Designed & built with Bun, TypeScript, and Hono.`). Completely plain, quiet layout with zero cards, zero borders, zero box-shadows, and zero glowing effects. One-time staggered entrance animation via `IntersectionObserver` (`0.25` threshold, `unobserve` after firing; header, prompt, email, meta, and social row staggered 100-150ms apart, static once revealed). Full `prefers-reduced-motion` support.
  - [x] Production Build & GitHub Pages Deployment Pipeline: Created self-contained production build automation script (`frontend/build.ts`) that bundles TypeScript ESM modules (`main.js`), concatenates modular CSS stylesheets into a single optimized `styles.css`, copies all public static assets (`favicon.svg`, `/publication/`, `/architecture/`, project thumbnails), and outputs a ready-to-host `dist/` directory. Added `.github/workflows/deploy.yml` GitHub Actions pipeline that automatically builds with Bun and deploys the portfolio site to GitHub Pages on every push to `main`. Fixed all image, SVG, and asset links across `index.html`, `projects.ts`, `introSketches.ts`, and `recognition.ts` to relative paths (`./`) so assets resolve perfectly on subpath hosting (`https://sanidhyavijay24.github.io/Portfolio/`).
  - [x] Search Engine Indexing & SEO Infrastructure: Generated `robots.txt` (`frontend/public/robots.txt`) and XML Sitemap (`frontend/public/sitemap.xml`, formatted with W3C ISO DateTime standard `2026-08-10T00:00:00+00:00`). Embedded `<link rel="canonical" href="https://sanidhyavijay24.github.io/Portfolio/">` tag, Google Search Console verification meta tag (`iDghMfK2MteWStu13EdLBP6TaKjXFcckZB3rw7fjwik`), and structured JSON-LD `Person` Schema script in `index.html` head to enable immediate Google Search indexing and rich snippet rendering.
  - [x] SEO Strategy Roadmap Documentation: Created comprehensive SEO & search visibility roadmap (`docs/future_seo.md`) detailing Open Graph social card image generation (`og:image`), expanded `SoftwareSourceCode` and `ScholarlyArticle` JSON-LD schemas, semantic `<h2>` heading hierarchy, Core Web Vitals preconnects, and off-page authority backlink checklists.
















## Data Models & Contracts
- Single-page application architecture with modular TypeScript canvas renderers.

## Technical Debt & Notes
- Ensure high performance on 60fps canvas rendering by using requestAnimationFrame and offscreen pixel buffering for stipple noise.
