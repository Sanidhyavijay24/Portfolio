/**
 * @file build.ts
 * @description Production build script for bundling TS, CSS, HTML, and copying static assets to dist/
 * @module frontend/build
 */

import fs from 'fs';
import path from 'path';

const DIR = import.meta.dir;
const DIST_DIR = path.join(DIR, 'dist');
const PUBLIC_DIR = path.join(DIR, 'public');
const STYLES_DIR = path.join(DIR, 'src', 'styles');

/** Containers the scripts empty and rebuild on load, so prerendered copies are safe to put in them. */
const PRERENDER_TARGETS: Array<{ id: string; tag: 'section' | 'div' }> = [
  { id: 'intro-text-container', tag: 'div' },
  { id: 'experience-section', tag: 'section' },
  { id: 'projects-section', tag: 'section' },
  { id: 'exploring-section', tag: 'section' },
  { id: 'recognition-section', tag: 'section' },
  { id: 'contact-section', tag: 'section' }
];

function findChrome(): string {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ];
  const found = candidates.find((c) => c && fs.existsSync(c));
  if (!found) throw new Error('No Chrome or Edge found for prerendering; set CHROME_PATH.');
  return found;
}

/** Returns [start, end) of the element's inner HTML, matching nested tags of the same name. */
function innerRange(html: string, id: string, tag: string): [number, number] {
  const open = html.search(new RegExp(`<${tag}\\b[^>]*\\bid="${id}"[^>]*>`));
  if (open < 0) throw new Error(`Prerender: #${id} not found`);
  const start = html.indexOf('>', open) + 1;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'g');
  re.lastIndex = start;
  let depth = 1;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return [start, m.index];
  }
  throw new Error(`Prerender: #${id} is not closed`);
}

/**
 * Loads the built page in headless Chrome and copies each section's rendered markup into
 * dist/index.html, so crawlers get the full text without running JavaScript.
 */
async function prerender(): Promise<void> {
  const server = Bun.serve({
    port: 0,
    fetch(req) {
      const pathname = decodeURIComponent(new URL(req.url).pathname);
      const file = Bun.file(path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname));
      return file.exists().then((ok) => (ok ? new Response(file) : new Response('Not found', { status: 404 })));
    }
  });

  try {
    const args = [
      '--headless=new',
      '--disable-gpu',
      '--window-size=1440,900',
      '--virtual-time-budget=4000',
      '--dump-dom',
      `http://localhost:${server.port}/`
    ];
    // GitHub's Ubuntu runners block Chrome's user-namespace sandbox
    if (process.env.CI) args.unshift('--no-sandbox');
    // Async spawn: the server above runs on this event loop and has to answer Chrome
    const proc = Bun.spawn([findChrome(), ...args], { stdout: 'pipe', stderr: 'pipe' });
    const timer = setTimeout(() => proc.kill(), 90_000);
    const [rendered, errors] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
    await proc.exited;
    clearTimeout(timer);
    if (proc.exitCode !== 0 || !rendered.includes('</body>')) {
      throw new Error(`Chrome prerender failed (exit ${proc.exitCode}): ${errors.slice(0, 500)}`);
    }

    const htmlPath = path.join(DIST_DIR, 'index.html');
    let html = fs.readFileSync(htmlPath, 'utf8');
    for (const { id, tag } of PRERENDER_TARGETS) {
      const [rs, re] = innerRange(rendered, id, tag);
      const inner = rendered.slice(rs, re);
      if (!inner.trim()) throw new Error(`Prerender: #${id} rendered empty`);
      const [s, e] = innerRange(html, id, tag);
      html = html.slice(0, s) + inner + html.slice(e);
      // main.ts removes this once the live section is built; CSS hides the copy until then
      html = html.replace(`id="${id}"`, `id="${id}" data-prerendered`);
    }
    fs.writeFileSync(htmlPath, html, 'utf8');
  } finally {
    server.stop(true);
  }
}

async function build(): Promise<void> {
  console.log('🚀 Starting production build for Sanidhya Vijay Portfolio...');

  // 1. Clean / recreate dist directory
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // 2. Bundle TypeScript entrypoint
  const buildResult = await Bun.build({
    entrypoints: [path.join(DIR, 'src', 'scripts', 'main.ts')],
    outdir: DIST_DIR,
    target: 'browser',
    format: 'esm',
    minify: true,
    // The project machines are dynamic imports; each becomes a chunk fetched on demand
    splitting: true,
    naming: { entry: 'main.js', chunk: 'chunks/[name]-[hash].js' }
  });

  if (!buildResult.success) {
    console.error('❌ Bun JS build failed:', buildResult.logs);
    process.exit(1);
  }
  console.log('✅ JavaScript bundled successfully -> dist/main.js');

  // 3. Combine CSS stylesheets into dist/styles.css
  const cssFiles = [
    'variables.css',
    'header.css',
    'intro.css',
    'experience.css',
    'projects.css',
    'exploring.css',
    'recognition.css',
    'contact.css',
    'main.css'
  ];

  let combinedCss = '';
  for (const file of cssFiles) {
    const filePath = path.join(STYLES_DIR, file);
    if (fs.existsSync(filePath)) {
      combinedCss += `/* ${file} */\n` + fs.readFileSync(filePath, 'utf8') + '\n\n';
    }
  }

  fs.writeFileSync(path.join(DIST_DIR, 'styles.css'), combinedCss, 'utf8');
  console.log('✅ Stylesheets combined successfully -> dist/styles.css');

  // 4. Copy static assets from public/ to dist/
  if (fs.existsSync(PUBLIC_DIR)) {
    fs.cpSync(PUBLIC_DIR, DIST_DIR, { recursive: true });
    console.log('✅ Public static assets copied successfully -> dist/');
  }

  // 5. Process index.html for dist/
  const htmlPath = path.join(DIR, 'index.html');
  let htmlContent = fs.readFileSync(htmlPath, 'utf8');

  // Replace individual stylesheet links with single styles.css
  const stylesheetRegex = /<link rel="stylesheet" href="\.\/src\/styles\/variables\.css">[\s\S]*?<link rel="stylesheet" href="\.\/src\/styles\/main\.css">/;
  htmlContent = htmlContent.replace(stylesheetRegex, '<link rel="stylesheet" href="./styles.css">');

  // Replace main.ts script tag with bundled main.js
  htmlContent = htmlContent.replace('src="./src/scripts/main.ts"', 'src="./main.js"');

  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), htmlContent, 'utf8');
  console.log('✅ Processed index.html successfully -> dist/index.html');

  // 6. Stamp the sitemap with the date of the commit being built
  const commitDate = Bun.spawnSync(['git', 'log', '-1', '--format=%cI']).stdout.toString().trim();
  if (commitDate) {
    const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
    const sitemap = fs.readFileSync(sitemapPath, 'utf8').replace(/<lastmod>[^<]*<\/lastmod>/, `<lastmod>${commitDate}</lastmod>`);
    fs.writeFileSync(sitemapPath, sitemap, 'utf8');
    console.log(`✅ Sitemap lastmod set to ${commitDate}`);
  }

  // 7. Prerender section markup into index.html
  await prerender();
  console.log('✅ Sections prerendered into dist/index.html');

  console.log('🎉 Production build completed cleanly! Static files ready in dist/');
}

build().catch((err) => {
  console.error('Build process failed:', err);
  process.exit(1);
});
