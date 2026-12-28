import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { getProductsSnapshot } from '../src/shared/data.js';
import { renderProducts } from '../src/shared/components.js';
import { renderPage } from '../src/shared/template.js';
import { createMetadata } from '../src/shared/metadata.js';
import { DATA_DELAY_MS } from '../src/server/config.js';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(currentDirectory, '..');
const outputDirectory = resolve(projectRoot, 'generated/ssg');
const outputFile = resolve(outputDirectory, 'index.html');

const snapshot = await getProductsSnapshot({ delayMs: DATA_DELAY_MS });
const buildAt = new Date().toISOString();
const metadata = createMetadata({
  strategy: 'SSG',
  renderingLocation: 'Build process',
  generationMode: 'At build time',
  cacheStatus: 'Static file',
  initialProductCount: snapshot.products.length,
  finalProductCount: snapshot.products.length,
  generatedAt: buildAt,
  dataUpdatedAt: snapshot.updatedAt,
  streaming: false,
  buildAt
});

const html = renderPage({
  productsHTML: renderProducts(snapshot.products),
  productCount: snapshot.products.length,
  updatedAt: snapshot.updatedAt,
  metadata
});

await mkdir(outputDirectory, { recursive: true });
await writeFile(outputFile, html, 'utf8');

console.log(`SSG page generated: ${outputFile}`);
console.log(`Products: ${snapshot.products.length}`);
console.log(`Built at: ${buildAt}`);
