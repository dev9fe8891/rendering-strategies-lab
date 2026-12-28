# rendering-strategies-lab

```text
package.json
└── npm start / npm run dev
    └── src/server/server.js
        ├── http.createServer()
        ├── server.listen(PORT)
        └── routeRequest(request, response)
            └── src/server/router.js
                └── new URL(request.url, 'http://localhost')
                    └── pathname
                        ├── / → readFile(public/index.html) → sendHTML() → response.end()
                        ├── /csr → createCSRPage() → sendHTML() → response.end()
                        ├── /ssr → createSSRPage() → sendHTML() → response.end()
                        ├── /ssg → readSSGPage() → sendHTML() → response.end()
                        ├── /isr → getISRPage() → response.writeHead() → response.end()
                        ├── /streaming → streamPage(response)
                        ├── /api/products → handleAPI(request, response)
                        ├── /styles/* → servePublicFile(pathname, response)
                        ├── /scripts/* → servePublicFile(pathname, response)
                        ├── /assets/* → servePublicFile(pathname, response)
                        └── * → response.writeHead(404) → response.end()
```

## `/`

```text
src/server/router.js
└── routeRequest()
    └── readFile(public/index.html)
        └── sendHTML()
            └── response.end()
                └── public/index.html
                    ├── /styles/* → src/server/router.js → servePublicFile() → response.end()
                    ├── /scripts/* → src/server/router.js → servePublicFile() → response.end()
                    └── /assets/* → src/server/router.js → servePublicFile() → response.end()
```

## `/csr`

```text
src/server/router.js
└── routeRequest()
    └── createCSRPage()
        ├── createMetadata()
        └── renderPage()
            ├── renderProductsSection()
            │   └── renderProductCount()
            ├── renderDocumentStart()
            ├── renderInspector()
            └── renderDocumentEnd()
                └── serializeMetadata()
        └── sendHTML()
            └── response.end()
                ├── public/scripts/main.js
                │   ├── fetchProducts()
                │   │   └── public/scripts/api.js
                │   │       └── fetch('/api/products')
                │   │           └── src/server/router.js → routeRequest()
                │   │               └── handleAPI()
                │   │                   └── src/server/api.js
                │   │                       └── getProductsSnapshot()
                │   │                           └── src/shared/data.js
                │   │                               └── getProducts()
                │   │                                   ├── delay()
                │   │                                   │   └── src/utils/delay.js
                │   │                                   └── readFile(src/data/products.json)
                │   │                                       └── JSON.parse()
                │   │                           └── new Date().toISOString()
                │   └── updateProducts()
                │       └── renderProducts()
                │           └── public/scripts/main.js
                └── public/scripts/inspector.js
```

## `/ssr`

```text
src/server/router.js
└── routeRequest()
    └── createSSRPage()
        └── src/strategies/ssr.js
            └── getProductsSnapshot()
                └── src/shared/data.js
                    └── getProducts()
                        ├── delay()
                        │   └── src/utils/delay.js
                        └── readFile(src/data/products.json)
                            └── JSON.parse()
                └── new Date().toISOString()
            ├── createMetadata()
            ├── renderProducts()
            │   └── src/shared/components.js
            │       └── escapeHTML()
            └── renderPage()
                └── src/shared/template.js
                    ├── renderProductsSection()
                    │   └── renderProductCount()
                    ├── renderDocumentStart()
                    ├── renderInspector()
                    └── renderDocumentEnd()
                        └── serializeMetadata()
                            └── src/shared/metadata.js
        └── sendHTML()
            └── response.end()
                ├── public/scripts/main.js
                └── public/scripts/inspector.js
```

## `npm run build` → `/ssg`

```text
package.json
└── scripts/build.js
    └── getProductsSnapshot()
        └── src/shared/data.js
            └── getProducts()
                ├── delay()
                │   └── src/utils/delay.js
                └── readFile(src/data/products.json)
                    └── JSON.parse()
        ├── createMetadata()
        ├── renderProducts()
        │   └── src/shared/components.js
        │       └── escapeHTML()
        ├── renderPage()
        │   └── src/shared/template.js
        │       ├── renderProductsSection()
        │       │   └── renderProductCount()
        │       ├── renderDocumentStart()
        │       ├── renderInspector()
        │       └── renderDocumentEnd()
        │           └── serializeMetadata()
        ├── mkdir(generated/ssg)
        └── writeFile(generated/ssg/index.html)
```

```text
GET /ssg
└── src/server/router.js
    └── routeRequest()
        └── readSSGPage()
            └── src/strategies/ssg.js
                └── readFile(generated/ssg/index.html)
        └── sendHTML()
            └── response.end()
                ├── public/scripts/main.js
                └── public/scripts/inspector.js
```

## `/isr`

```text
src/server/router.js
└── routeRequest()
    └── getISRPage()
        └── src/strategies/isr.js
            ├── cachedHTML === null
            │   └── regenerate()
            │       ├── getProductsSnapshot()
            │       │   └── src/shared/data.js
            │       │       └── getProducts()
            │       │           ├── delay() → src/utils/delay.js
            │       │           └── readFile(src/data/products.json) → JSON.parse()
            │       ├── createMetadata()
            │       ├── renderProducts()
            │       │   └── src/shared/components.js → escapeHTML()
            │       ├── renderPage()
            │       │   └── src/shared/template.js
            │       │       ├── renderProductsSection() → renderProductCount()
            │       │       ├── renderDocumentStart()
            │       │       ├── renderInspector()
            │       │       └── renderDocumentEnd() → serializeMetadata()
            │       ├── cachedHTML
            │       └── generatedAtMs
            └── cachedHTML !== null
                ├── Date.now() - generatedAtMs < ISR_REVALIDATE_SECONDS * 1000
                │   └── cachedHTML
                └── Date.now() - generatedAtMs >= ISR_REVALIDATE_SECONDS * 1000
                    ├── regenerate()
                    └── cachedHTML
        ├── response.writeHead()
        └── response.end(result.html)
            ├── public/scripts/main.js
            └── public/scripts/inspector.js
```

## `/streaming`

```text
src/server/router.js
└── routeRequest()
    └── streamPage(response)
        └── src/strategies/streaming.js
            ├── response.writeHead()
            ├── response.flushHeaders()
            ├── renderDocumentStart()
            │   └── response.write()
            ├── renderProductsSection()
            │   └── renderProductCount()
            │       └── response.write()
            ├── getProductsSnapshot()
            │   └── src/shared/data.js
            │       └── getProducts()
            │           ├── delay() → src/utils/delay.js
            │           └── readFile(src/data/products.json) → JSON.parse()
            ├── createMetadata()
            ├── renderProducts()
            │   └── src/shared/components.js → escapeHTML()
            ├── response.write(template + inline script)
            ├── renderInspector()
            │   └── response.write()
            ├── renderDocumentEnd()
            │   └── serializeMetadata()
            │       └── response.end()
            ├── public/scripts/main.js
            └── public/scripts/inspector.js
```

## `/api/products`

```text
public/scripts/api.js
└── fetchProducts()
    └── fetch('/api/products')
        └── src/server/router.js
            └── routeRequest()
                └── handleAPI()
                    └── src/server/api.js
                        ├── request.method !== 'GET'
                        │   └── response.writeHead(405) → response.end()
                        └── request.method === 'GET'
                            └── getProductsSnapshot()
                                └── src/shared/data.js
                                    └── getProducts()
                                        ├── delay() → src/utils/delay.js
                                        └── readFile(src/data/products.json) → JSON.parse()
                            └── JSON.stringify(snapshot)
                                └── response.end()
```

## `#refresh-data`

```text
public/scripts/main.js
└── refreshProducts()
    └── fetchProducts()
        └── public/scripts/api.js
            └── fetch('/api/products')
                └── src/server/router.js
                    └── routeRequest()
                        └── handleAPI()
                            └── src/server/api.js
                                └── getProductsSnapshot()
                                    └── src/shared/data.js
                                        └── getProducts()
                                            ├── delay() → src/utils/delay.js
                                            └── readFile(src/data/products.json) → JSON.parse()
    └── response.json()
        └── updateProducts()
            └── renderProducts()
                └── public/scripts/main.js
```

## `public/scripts/inspector.js`

```text
public/scripts/inspector.js
├── performance.getEntriesByType('navigation')
│   ├── formatMilliseconds()
│   └── setMetric()
├── performance.getEntriesByType('paint')
│   ├── first-contentful-paint
│   └── PerformanceObserver
├── DOMContentLoaded
│   └── setTimeout()
│       └── setMetric()
├── load
│   └── setTimeout()
│       └── setMetric()
└── window.__RENDERING_META__
    └── metadata.strategy
        ├── CSR
        ├── SSG
        ├── ISR
        ├── Streaming SSR
        └── SSR
```

## `/styles/*` · `/scripts/*` · `/assets/*`

```text
src/server/router.js
└── routeRequest()
    └── servePublicFile(pathname, response)
        └── src/server/static.js
            ├── decodeURIComponent()
            ├── resolve(publicRoot, relativePath)
            ├── startsWith(publicRoot + sep)
            ├── readFile(filePath)
            ├── extname()
            ├── response.writeHead()
            └── response.end()
```

## `http.createServer()`

```text
src/server/server.js
└── routeRequest(request, response)
    └── catch(error)
        ├── console.error(error)
        ├── response.headersSent
        │   └── response.writeHead(500)
        └── response.writableEnded
            └── response.end('Internal server error')
```
