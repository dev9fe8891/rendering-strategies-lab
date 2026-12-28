import { getProductsSnapshot } from '../shared/data.js';
import { renderProducts } from '../shared/components.js';
import { renderDocumentStart, renderProductsSection, renderInspector, renderDocumentEnd } from '../shared/template.js';
import { createMetadata } from '../shared/metadata.js';
import { DATA_DELAY_MS } from '../server/config.js';

export async function streamPage(response) {
  response.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Transfer-Encoding': 'chunked',
    'X-Rendering-Strategy': 'Streaming SSR'
  });

  response.flushHeaders();

  // Send the document shell and a visible fallback before product data is ready.
  response.write(renderDocumentStart());
  response.write(renderProductsSection({
    productsHTML: '<p class="loading-placeholder">Products are being streamed…</p>',
    productCount: 0,
    isLoading: true
  }).replace('Last data update: <time id="last-updated">—</time>', 'Last data update: <time id="last-updated">Waiting for streamed data</time>'));

  const snapshot = await getProductsSnapshot({ delayMs: DATA_DELAY_MS });
  const metadata = createMetadata({
    strategy: 'Streaming SSR',
    renderingLocation: 'Server',
    generationMode: 'On request · streamed in chunks',
    cacheStatus: 'Not cached',
    initialProductCount: 0,
    finalProductCount: snapshot.products.length,
    generatedAt: new Date().toISOString(),
    dataUpdatedAt: snapshot.updatedAt,
    streaming: true,
    firstChunkProductCount: 0
  });

  const productsHTML = renderProducts(snapshot.products);
  const safeUpdatedAt = JSON.stringify(snapshot.updatedAt);

  // The second chunk replaces the fallback with the same product markup used by the other strategies.
  response.write(`
    <template id="streamed-products">${productsHTML}</template>
    <script>
      const streamedProducts = document.querySelector('#streamed-products');
      document.querySelector('#products').innerHTML = streamedProducts.innerHTML;
      document.querySelector('#products').classList.remove('is-loading');
      document.querySelector('#product-count').textContent = '${snapshot.products.length} ${snapshot.products.length === 1 ? 'product' : 'products'}';
      document.querySelector('#last-updated').textContent = ${safeUpdatedAt};
      streamedProducts.remove();
    </script>
  `);
  response.write(renderInspector(metadata));
  response.end(renderDocumentEnd(metadata));
}
