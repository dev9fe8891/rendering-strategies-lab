import { renderPage } from '../shared/template.js';
import { createMetadata } from '../shared/metadata.js';
import { renderProducts } from '../shared/components.js';

export function createCSRPage() {
  const now = new Date().toISOString();
  const metadata = createMetadata({
    strategy: 'CSR',
    renderingLocation: 'Browser',
    generationMode: 'After client-side fetch',
    cacheStatus: 'Not cached',
    initialProductCount: 0,
    finalProductCount: 0,
    generatedAt: now,
    dataUpdatedAt: 'Fetched after page load',
    streaming: false
  });

  return renderPage({
    productsHTML: '<p class="loading-placeholder">Loading products in the browser…</p>',
    productCount: 0,
    updatedAt: 'Waiting for browser fetch',
    metadata,
    isLoading: true
  });
}
