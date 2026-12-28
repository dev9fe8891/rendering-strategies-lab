import { getProductsSnapshot } from '../shared/data.js';
import { renderProducts } from '../shared/components.js';
import { renderPage } from '../shared/template.js';
import { createMetadata } from '../shared/metadata.js';
import { DATA_DELAY_MS } from '../server/config.js';

export async function createSSRPage() {
  const snapshot = await getProductsSnapshot({ delayMs: DATA_DELAY_MS });
  const generatedAt = new Date().toISOString();
  const metadata = createMetadata({
    strategy: 'SSR',
    renderingLocation: 'Server',
    generationMode: 'On every request',
    cacheStatus: 'Not cached',
    initialProductCount: snapshot.products.length,
    finalProductCount: snapshot.products.length,
    generatedAt,
    dataUpdatedAt: snapshot.updatedAt,
    streaming: false
  });

  return renderPage({
    productsHTML: renderProducts(snapshot.products),
    productCount: snapshot.products.length,
    updatedAt: snapshot.updatedAt,
    metadata
  });
}
