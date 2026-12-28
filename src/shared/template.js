import { renderProductCount } from './components.js';
import { serializeMetadata } from './metadata.js';

export function renderDocumentStart({ title = 'Render Store' } = {}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="A small store used to explore web rendering strategies." />
  <title>${title} | Rendering Strategies Lab</title>
  <link rel="stylesheet" href="/styles/main.css" />
</head>
<body>
  <div class="site-shell">
    <header class="site-header">
      <a class="brand" href="/">Render<span>Store</span></a>
      <nav class="strategy-nav" aria-label="Rendering strategies">
        <a href="/csr">CSR</a>
        <a href="/ssr">SSR</a>
        <a href="/ssg">SSG</a>
        <a href="/isr">ISR</a>
        <a href="/streaming">Streaming</a>
      </nav>
    </header>
    <main>
      <section class="store-intro">
        <p class="eyebrow">THE RENDERING LAB STORE</p>
        <h1>Everyday essentials.</h1>
        <p class="intro-copy">One store, five rendering strategies. Explore the same products delivered in different ways.</p>
      </section>
`;
}

export function renderProductsSection({ productsHTML, productCount, isLoading = false }) {
  const countLabel = isLoading ? 'Loading…' : renderProductCount(productCount);
  return `
      <section class="catalog-section" aria-labelledby="catalog-title">
        <div class="section-heading">
          <div>
            <p class="eyebrow">THE COLLECTION</p>
            <h2 id="catalog-title">Our products</h2>
          </div>
          <span class="product-count" id="product-count">${countLabel}</span>
        </div>
        <div class="products-grid${isLoading ? ' is-loading' : ''}" id="products" aria-live="polite">
          ${productsHTML}
        </div>
        <div class="catalog-footer">
          <p>Last data update: <time id="last-updated">—</time></p>
          <button class="button button--secondary" id="refresh-data" type="button">Refresh data</button>
        </div>
        <p class="error-message" id="error-message" role="alert" hidden></p>
      </section>
`;
}

export function renderInspector(metadata, { includeMetrics = true } = {}) {
  const rows = [
    ['Strategy', metadata.strategy, 'inspector-strategy'],
    ['Rendering location', metadata.renderingLocation, 'inspector-location'],
    ['HTML generation', metadata.generationMode, 'inspector-generation'],
    ['Cache status', metadata.cacheStatus, 'inspector-cache'],
    ['Products in first HTML chunk', metadata.initialProductCount, 'inspector-initial-count'],
    ['Products after rendering', metadata.finalProductCount, 'inspector-final-count'],
    ['Generated at', metadata.generatedAt, 'inspector-generated-at'],
    ['Data snapshot', metadata.dataUpdatedAt, 'inspector-data-updated'],
    ['Streaming response', metadata.streaming ? 'Yes' : 'No', 'inspector-streaming'],
    ['Products in first chunk', metadata.firstChunkProductCount ?? '—', 'inspector-first-chunk-count'],
    ['Build time', metadata.buildAt ?? '—', 'inspector-build-at'],
    ['Revalidation interval', metadata.revalidateAfterSeconds ? `${metadata.revalidateAfterSeconds}s` : '—', 'inspector-revalidate']
  ];

  const rowsHTML = rows.map(([label, value, id]) => `
    <div class="inspector-row">
      <dt>${label}</dt>
      <dd id="${id}">${value}</dd>
    </div>
  `).join('');

  return `
      <section class="inspector" id="rendering-inspector" aria-labelledby="inspector-title">
        <div class="inspector-heading">
          <div>
            <p class="eyebrow">UNDER THE HOOD</p>
            <h2 id="inspector-title">Rendering Inspector</h2>
          </div>
          <span class="inspector-indicator"><span></span> Live diagnostics</span>
        </div>
        <dl class="inspector-grid">${rowsHTML}</dl>
        ${includeMetrics ? `
          <div class="metrics-block">
            <h3>Browser performance</h3>
            <div class="metrics-grid">
              <div class="metric"><span>TTFB</span><strong id="metric-ttfb">Measuring…</strong></div>
              <div class="metric"><span>FCP</span><strong id="metric-fcp">Measuring…</strong></div>
              <div class="metric"><span>DOM ready</span><strong id="metric-dom">Measuring…</strong></div>
              <div class="metric"><span>Page load</span><strong id="metric-load">Measuring…</strong></div>
            </div>
          </div>
          <div class="timeline-block">
            <h3>Rendering timeline</h3>
            <ol class="timeline" id="rendering-timeline">
              <li><span>Document response received</span><small>Browser navigation</small></li>
              <li><span>HTML parsed</span><small>Document lifecycle</small></li>
              <li><span>Client JavaScript initialized</span><small>Shared application script</small></li>
            </ol>
          </div>
        ` : ''}
        <div class="inspector-note" id="inspector-note">Metrics are measured by the browser where available. Navigation timings can vary between runs.</div>
      </section>
`;
}

export function renderDocumentEnd(metadata) {
  return `
    </main>
    <footer class="site-footer">
      <p>Rendering Strategies Lab <span>·</span> Built with HTML, CSS, and Vanilla JavaScript.</p>
    </footer>
  </div>
  <script>window.__RENDERING_META__ = ${serializeMetadata(metadata)};</script>
  <script type="module" src="/scripts/main.js"></script>
  <script type="module" src="/scripts/inspector.js"></script>
</body>
</html>
`;
}

export function renderPage({ productsHTML, productCount, updatedAt, metadata, isLoading = false }) {
  const productsSection = renderProductsSection({
    productsHTML,
    productCount,
    isLoading
  });

  return [
    renderDocumentStart(),
    productsSection.replace('Last data update: <time id="last-updated">—</time>', `Last data update: <time id="last-updated">${updatedAt ?? '—'}</time>`),
    renderInspector(metadata),
    renderDocumentEnd(metadata)
  ].join('');
}
