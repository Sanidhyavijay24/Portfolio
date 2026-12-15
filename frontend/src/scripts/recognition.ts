export interface KaggleNotebook {
  title: string;
  meta: string;
  upvotes: number;
  url: string;
}

export const FEATURED_NOTEBOOKS: KaggleNotebook[] = [
  {
    title: 'NDR_trial1',
    meta: 'Score: 229.2314 · Updated 1 month ago',
    upvotes: 57,
    url: 'https://www.kaggle.com/code/sanidhyavijay24/ndr-trial1'
  },
  {
    title: '🧪 Arrhenius Kinetics + TTA [0.09831]',
    meta: 'Score: 0.09831 · Updated 8 months ago',
    upvotes: 47,
    url: 'https://www.kaggle.com/code/sanidhyavijay24/arrhenius-kinetics-tta-0-09831'
  },
  {
    title: '[9.946] ROGII: Geostat, Softmax NCC Hybrid',
    meta: 'Score: 9.946 · Updated 3 months ago',
    upvotes: 34,
    url: 'https://www.kaggle.com/code/sanidhyavijay24/9-946-rogii-geostat-softmax-ncc-hybrid'
  },
  {
    title: 'Adaptive_blending | AUC 0.95410',
    meta: 'AUC: 0.9541 · Updated 5 months ago',
    upvotes: 24,
    url: 'https://www.kaggle.com/code/sanidhyavijay24/adaptive-blending-auc-0-95410'
  },
  {
    title: '📋 MedGemma 1.5: Longitudinal X-Ray Analysis',
    meta: 'Medical VLM · Updated 7 months ago',
    upvotes: 23,
    url: 'https://www.kaggle.com/code/sanidhyavijay24/medgemma-1-5-longitudinal-x-ray-analysis'
  }
];

export function initRecognitionSection(): void {
  const section = document.getElementById('recognition-section');
  if (!section) return;

  section.innerHTML = '';

  const container = document.createElement('div');
  container.className = 'recognition-container';

  // Section Header (05 // RECOGNITION)
  const headerRow = document.createElement('div');
  headerRow.className = 'section-header-row';
  headerRow.innerHTML = `
    <span class="section-header-tag">[ 05 // RECOGNITION ]</span>
    <div class="section-header-line"></div>
  `;
  container.appendChild(headerRow);

  // Main 2-Column Grid
  const grid = document.createElement('div');
  grid.className = 'recognition-grid';

  // LEFT COLUMN: Publication + Open Source Cards
  const colLeft = document.createElement('div');
  colLeft.className = 'recognition-col-left';

  colLeft.innerHTML = `
    <div class="recognition-pub-wrapper">
      <div class="recognition-eyebrow">// PUBLICATION &middot; LEAD AUTHOR</div>

      <a href="https://ieeexplore.ieee.org/document/11496296" target="_blank" rel="noopener noreferrer" class="recognition-paper-link" title="View IEEE Publication on IEEE Xplore">
        <div class="recognition-paper-frame">
          <!-- Paper Preview Image with Fallback Mockup -->
          <img class="recognition-paper-img" src="./publication/wccst-2026-p1.svg" alt="IEEE WcCST 2026 Paper First Page" onerror="this.src='./publication/wccst-2026-p1.png';this.onerror=function(){this.style.display='none';this.nextElementSibling.style.display='flex';};" />
          <div class="recognition-paper-mockup" style="display:none;">
            <div class="paper-line header-line-1"></div>
            <div class="paper-line header-line-2"></div>
            <div class="paper-cols-grid">
              <div class="paper-col">
                <div class="paper-line"></div>
                <div class="paper-line w-92"></div>
                <div class="paper-line w-96"></div>
                <div class="paper-line w-80"></div>
                <div class="paper-line w-90"></div>
              </div>
              <div class="paper-col">
                <div class="paper-line"></div>
                <div class="paper-line w-88"></div>
                <div class="paper-line w-94"></div>
                <div class="paper-line w-82"></div>
                <div class="paper-line w-91"></div>
              </div>
            </div>
          </div>

          <!-- Larger, clearer corner brackets (26px, 1.3px stroke, #6A6A64) -->
          <svg class="recognition-corner-tr" width="26" height="26" viewBox="0 0 26 26">
            <path d="M2,24 L2,4 Q2,2 4,2 L24,2" fill="none" stroke="#6A6A64" stroke-width="1.3" />
          </svg>
          <svg class="recognition-corner-bl" width="26" height="26" viewBox="0 0 26 26">
            <path d="M24,2 L24,22 Q24,24 22,24 L2,24" fill="none" stroke="#6A6A64" stroke-width="1.3" />
          </svg>

          <span class="recognition-read-tag">read &rarr;</span>
        </div>

        <div class="recognition-paper-info">
          <div class="recognition-paper-title">Privacy-Preserving Edge&ndash;Cloud Framework</div>
          <div class="recognition-paper-meta">WcCST 2026 &middot; doi.org/10.1109/WcCST67302.2026</div>
        </div>
      </a>
    </div>

    <!-- Open Source & Codebase Block -->
    <div class="recognition-os-block">
      <div class="recognition-eyebrow os-block-title">// OPEN SOURCE &amp; CODEBASE</div>

      <!-- Top Row Pair: pgtime & XGBoost -->
      <div class="os-top-row">
        <!-- Maintained Project Card: pgtime -->
        <a href="https://github.com/Sanidhyavijay24/pgtime" target="_blank" rel="noopener noreferrer" class="os-card os-card-author" title="View pgtime repository on GitHub">
          <div class="os-card-header">
            <span class="os-card-name">pgtime</span>
            <span class="os-badge os-badge-author">AUTHOR</span>
          </div>
          <div class="os-card-desc">C-based temporal table extension for PostgreSQL with zero app-level overhead</div>
          <div class="os-card-tags">
            <span class="os-tag">C</span>
            <span class="os-tag">PostgreSQL</span>
          </div>
        </a>

        <!-- Contributor Project 1: XGBoost -->
        <a href="https://github.com/dmlc/xgboost" target="_blank" rel="noopener noreferrer" class="os-card" title="View XGBoost repository on GitHub">
          <div class="os-card-header">
            <span class="os-card-name">XGBoost</span>
            <span class="os-badge os-badge-contrib">CONTRIBUTOR</span>
          </div>
          <div class="os-card-desc">Gradient boosting framework &middot; R/Python integration</div>
          <div class="os-card-tags">
            <span class="os-tag">C++</span>
            <span class="os-tag">CUDA</span>
          </div>
        </a>
      </div>

      <!-- Middle Bottom: InvenTree centered below pgtime & XGBoost -->
      <div class="os-mid-row">
        <!-- Contributor Project 2: InvenTree -->
        <a href="https://github.com/inventree/InvenTree" target="_blank" rel="noopener noreferrer" class="os-card os-card-mid" title="View InvenTree repository on GitHub">
          <div class="os-card-header">
            <span class="os-card-name">InvenTree</span>
            <span class="os-badge os-badge-contrib">CONTRIBUTOR</span>
          </div>
          <div class="os-card-desc">Inventory management system &middot; bug squashing</div>
          <div class="os-card-tags">
            <span class="os-tag">Python</span>
            <span class="os-tag">Django</span>
          </div>
        </a>
      </div>
    </div>

    <!-- Honors & Certifications Block -->
    <div class="recognition-honors-block">
      <div class="recognition-eyebrow os-block-title">// HONORS &amp; CERTIFICATIONS</div>
      <div class="honors-row">
        <span class="honors-title">National Finalist &middot; Trilytics 2025</span>
        <span class="os-badge os-badge-author">COMPETITION</span>
      </div>
      <div class="honors-certs">
        <span class="os-tag">Python for Data Science &middot; IBM</span>
        <span class="os-tag">Data Analysis with Python &middot; IBM</span>
        <span class="os-tag">Databases and SQL &middot; IBM</span>
        <span class="os-tag">Cloud Foundations &middot; AWS</span>
      </div>
    </div>
  `;

  // DIVIDER: Vertical Hairline with Perpendicular Tick Marks
  const divider = document.createElement('div');
  divider.className = 'recognition-divider';
  divider.innerHTML = `
    <svg width="1" height="560" viewBox="0 0 1 560">
      <line x1="0" y1="0" x2="0" y2="560" stroke="#232320" stroke-width="1" />
      <line x1="-4" y1="50" x2="4" y2="50" stroke="#3A3A36" stroke-width="1" />
      <line x1="-4" y1="220" x2="4" y2="220" stroke="#3A3A36" stroke-width="1" />
      <line x1="-4" y1="390" x2="4" y2="390" stroke="#3A3A36" stroke-width="1" />
      <line x1="-4" y1="510" x2="4" y2="510" stroke="#3A3A36" stroke-width="1" />
    </svg>
  `;

  // RIGHT COLUMN: Kaggle Scoreboard + Featured Notebooks
  const colRight = document.createElement('div');
  colRight.className = 'recognition-col-right';

  // Compute Rank Percentile Position (1,300 / 62,000 ≈ 2.1%)
  const rankVal = 1300;
  const rankTotal = 62000;
  const rankPct = ((rankVal / rankTotal) * 100).toFixed(1); // "2.1"

  // Build 7 medal SVG circles (17x17px, stroke #CD7F32 bronze)
  const medalCirclesHtml = Array.from({ length: 7 })
    .map(
      (_, i) => `
        <span class="medal-mark" style="transition-delay: ${i * 40 + 350}ms;">
          <svg width="17" height="17" viewBox="0 0 14 14">
            <circle cx="7" cy="7" r="5.5" fill="rgba(205, 127, 50, 0.15)" stroke="#CD7F32" stroke-width="1.3" />
          </svg>
        </span>
      `
    )
    .join('');

  // Build Featured Notebooks HTML list
  const notebooksListHtml = FEATURED_NOTEBOOKS.map(
    (nb) => `
      <a class="notebook-row" href="${nb.url}" target="_blank" rel="noopener noreferrer" title="View Kaggle Notebook: ${nb.title}">
        <div class="notebook-info">
          <span class="notebook-title">${nb.title}</span>
          <span class="notebook-meta">${nb.meta}</span>
        </div>
        <div class="notebook-badges">
          <span class="notebook-upvote" title="${nb.upvotes} upvotes">▲ ${nb.upvotes}</span>
          <span class="notebook-medal-icon" title="Bronze Medal">
            <svg width="15" height="15" viewBox="0 0 14 14">
              <circle cx="7" cy="7" r="5.5" fill="rgba(205, 127, 50, 0.18)" stroke="#CD7F32" stroke-width="1.3" />
            </svg>
          </span>
        </div>
      </a>
    `
  ).join('');

  colRight.innerHTML = `
    <div class="recognition-eyebrow">// KAGGLE SCOREBOARD</div>

    <div class="recognition-rank-block">
      <span class="recognition-rank-num">1,300</span>
      <span class="recognition-rank-sub">/ 62,000 &middot; notebooks expert &middot; top 2%</span>
    </div>

    <!-- Rank Position Ruler: Real computed percentile marker -->
    <div class="recognition-ruler-block">
      <div class="recognition-ruler-track">
        <div class="ruler-line-bg"></div>
        <div class="ruler-line-top5"></div>
        <div class="ruler-marker-line" style="left: ${rankPct}%;"></div>
        <svg class="ruler-marker-triangle" width="10" height="10" viewBox="0 0 10 10" style="left: ${rankPct}%;">
          <path d="M5,0 L9,9 L1,9 Z" fill="#F2F0EA" />
        </svg>
        <span class="ruler-label-min">0</span>
        <span class="ruler-label-top5">top 5%</span>
        <span class="ruler-label-max">62,000</span>
      </div>
    </div>

    <!-- Medals Mantle Shelf Row (17px circles) -->
    <div class="recognition-medals-eyebrow">MEDALS</div>
    <div class="recognition-medals-row">
      ${medalCirclesHtml}
      <span class="recognition-medals-count">&times; 7 bronze</span>
    </div>

    <div class="recognition-activity-sub">295 upvotes &middot; 241 forks &middot; highest ever: #1,293</div>

    <!-- Featured Kaggle Notebooks Showcase Feed -->
    <div class="recognition-notebooks-block">
      <div class="recognition-notebooks-header">// TOP FEATURED NOTEBOOKS</div>
      <div class="recognition-notebooks-list">
        ${notebooksListHtml}
      </div>
    </div>
  `;

  grid.appendChild(colLeft);
  grid.appendChild(divider);
  grid.appendChild(colRight);

  container.appendChild(grid);

  // Large Faint Sparkle Glyph Watermark in Far Bottom-Right Empty Space of Section (~160x160px, 4% opacity)
  const watermarkSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  watermarkSvg.setAttribute('class', 'recognition-sparkle-watermark');
  watermarkSvg.setAttribute('viewBox', '0 0 100 100');
  watermarkSvg.innerHTML = `<path d="M 50 5 L 53.5 43.94 L 88.97 27.5 L 57 50 L 88.97 72.5 L 53.5 56.06 L 50 95 L 46.5 56.06 L 11.03 72.5 L 43 50 L 11.03 27.5 L 46.5 43.94 Z" fill="#F2F0EA" />`;
  section.appendChild(watermarkSvg);

  section.appendChild(container);

  // Entrance Animation via IntersectionObserver (~0.08 threshold, unobserve after firing)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    colLeft.classList.add('is-visible');
    colRight.classList.add('is-visible');
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          colLeft.classList.add('is-visible');
          colRight.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  observer.observe(section);
}
