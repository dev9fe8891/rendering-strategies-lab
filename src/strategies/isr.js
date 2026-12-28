import { getProductsSnapshot } from '../shared/data.js';
import { renderProducts } from '../shared/components.js';
import { renderPage } from '../shared/template.js';
import { createMetadata } from '../shared/metadata.js';
import { DATA_DELAY_MS, ISR_REVALIDATE_SECONDS } from '../server/config.js';

const CACHE_STATUS_TOKEN = '__ISR_CACHE_STATUS__';
let cachedHTML = null;
let generatedAtMs = 0;
let regenerationInProgress = false;
let lastError = null;

async function regenerate() {
  if (regenerationInProgress) return;
  regenerationInProgress = true;

  try {
    const snapshot = await getProductsSnapshot({ delayMs: DATA_DELAY_MS });
    const generatedAt = new Date().toISOString();
    const metadata = createMetadata({
      strategy: 'ISR',
      renderingLocation: 'Server',
      generationMode: 'Cached HTML with background revalidation',
      cacheStatus: CACHE_STATUS_TOKEN,
      initialProductCount: snapshot.products.length,
      finalProductCount: snapshot.products.length,
      generatedAt,
      dataUpdatedAt: snapshot.updatedAt,
      streaming: false,
      revalidateAfterSeconds: ISR_REVALIDATE_SECONDS
    });

    cachedHTML = renderPage({
      productsHTML: renderProducts(snapshot.products),
      productCount: snapshot.products.length,
      updatedAt: snapshot.updatedAt,
      metadata
    });
    generatedAtMs = Date.now();
    lastError = null;
  } catch (error) {
    lastError = error;
  } finally {
    regenerationInProgress = false;
  }
}

export async function getISRPage() {
  if (!cachedHTML) {
    await regenerate();
    if (!cachedHTML) throw lastError ?? new Error('Unable to generate the ISR page.');
    return {
      html: cachedHTML.replaceAll(CACHE_STATUS_TOKEN, 'MISS · generated now'),
      cacheStatus: 'MISS · generated now'
    };
  }

  const isExpired = Date.now() - generatedAtMs >= ISR_REVALIDATE_SECONDS * 1000;

  if (isExpired) {
    const status = regenerationInProgress ? 'STALE · revalidation in progress' : 'STALE · revalidation started';
    void regenerate();
    return {
      html: cachedHTML.replaceAll(CACHE_STATUS_TOKEN, status),
      cacheStatus: status
    };
  }

  return {
    html: cachedHTML.replaceAll(CACHE_STATUS_TOKEN, 'HIT · fresh'),
    cacheStatus: 'HIT · fresh'
  };
}

export function getISRCacheInfo() {
  return {
    generatedAt: generatedAtMs ? new Date(generatedAtMs).toISOString() : null,
    revalidationInProgress: regenerationInProgress,
    lastError: lastError?.message ?? null
  };
}
