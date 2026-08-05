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
    naming: 'main.js'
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

  console.log('🎉 Production build completed cleanly! Static files ready in dist/');
}

build().catch((err) => {
  console.error('Build process failed:', err);
  process.exit(1);
});
