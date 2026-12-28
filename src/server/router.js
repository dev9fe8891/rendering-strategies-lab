import { createCSRPage } from '../strategies/csr.js';
import { createSSRPage } from '../strategies/ssr.js';
import { readSSGPage } from '../strategies/ssg.js';
import { getISRPage } from '../strategies/isr.js';
import { streamPage } from '../strategies/streaming.js';
import { handleAPI } from './api.js';
import { servePublicFile } from './static.js';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(currentDirectory, '../..');
const landingPage = resolve(projectRoot, 'public/index.html');

function sendHTML(response, html, strategy) {
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Rendering-Strategy': strategy
  });
  response.end(html);
}

export async function routeRequest(request, response) {
  const url = new URL(request.url, 'http://localhost');
  const { pathname } = url;

  if (pathname === '/api/products') {
    await handleAPI(request, response);
    return;
  }

  if (pathname === '/') {
    const html = await readFile(landingPage, 'utf8');
    sendHTML(response, html, 'Landing page');
    return;
  }

  if (pathname === '/csr') {
    sendHTML(response, createCSRPage(), 'CSR');
    return;
  }

  if (pathname === '/ssr') {
    sendHTML(response, await createSSRPage(), 'SSR');
    return;
  }

  if (pathname === '/ssg') {
    try {
      sendHTML(response, await readSSGPage(), 'SSG');
    } catch {
      response.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('SSG page not found. Run npm run build first.');
    }
    return;
  }

  if (pathname === '/isr') {
    const result = await getISRPage();
    response.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Rendering-Strategy': 'ISR',
      'X-ISR-Cache': result.cacheStatus
    });
    response.end(result.html);
    return;
  }

  if (pathname === '/streaming') {
    await streamPage(response);
    return;
  }

  if (pathname.startsWith('/styles/') || pathname.startsWith('/scripts/') || pathname.startsWith('/assets/')) {
    await servePublicFile(pathname, response);
    return;
  }

  response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end('Page not found');
}
