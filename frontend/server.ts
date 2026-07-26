/**
 * @file server.ts
 * @description Fast development server using Bun.serve with robust path resolution & TS bundling
 */

import path from 'path';

const PORT = 3000;
const DIR = import.meta.dir; // absolute path to frontend/ directory

function resolvePath(urlPath: string): string | null {
  const clean = urlPath.replace(/^\//, '');

  // Try direct relative to frontend/
  let full = path.join(DIR, clean);
  if (Bun.file(full).size > 0 || clean.endsWith('.ts')) return full;

  // Try inside public/
  full = path.join(DIR, 'public', clean);
  if (Bun.file(full).size > 0) return full;

  // Try relative to workspace root
  const root = path.dirname(DIR);
  full = path.join(root, clean);
  if (Bun.file(full).size > 0 || clean.endsWith('.ts')) return full;

  return null;
}

function startServer(port: number): void {
  try {
    Bun.serve({
      port: port,
      async fetch(req: Request): Promise<Response> {
        const url = new URL(req.url);
        let pathname = url.pathname;

        if (pathname === '/') pathname = '/index.html';

        // Bundle TypeScript files dynamically for browser execution
        if (pathname.endsWith('.ts')) {
          const filePath = resolvePath(pathname);
          if (filePath) {
            const build = await Bun.build({
              entrypoints: [filePath],
              target: 'browser',
              format: 'esm',
              sourcemap: 'inline'
            });
            if (build.success && build.outputs.length > 0) {
              return new Response(await build.outputs[0].text(), {
                headers: { 'Content-Type': 'application/javascript' }
              });
            } else {
              console.error('Bun build failed for:', filePath, build.logs);
            }
          }
        }

        // Serve static assets & HTML
        const filePath = resolvePath(pathname);
        if (filePath) {
          const file = Bun.file(filePath);
          if (await file.exists()) {
            return new Response(file);
          }
        }

        return new Response('Not Found', { status: 404 });
      }
    });

    console.log(`🚀 Sanidhya Vijay Portfolio Dev Server running at http://localhost:${port}`);
  } catch (err: unknown) {
    const error = err as { code?: string };
    if (error && error.code === 'EADDRINUSE') {
      console.log(`Port ${port} in use, trying ${port + 1}...`);
      startServer(port + 1);
    } else {
      console.error('Server error:', err);
    }
  }
}

startServer(PORT);
