# Architecture

## Shared application, different delivery strategies

The project deliberately separates the application from its rendering strategy.

- `src/data/products.json` is the single source of product data.
- `src/shared/components.js` renders product cards.
- `src/shared/template.js` renders the common page structure and Rendering Inspector.
- `public/styles/main.css` styles every route.
- `public/scripts/main.js` provides the same post-load refresh interaction on every route.
- `src/strategies/` decides when and where the initial product markup is generated.

The page shell, product cards, navigation, product count, timestamp, refresh control, and inspector layout are shared. The initial HTML differs intentionally because that difference is the subject of the lab.

## Request flow

```text
Browser
  |
  | GET /csr, /ssr, /ssg, /isr, /streaming
  v
Node HTTP Server
  |
  v
Router
  |
  +--> CSR          -> HTML shell; browser fetches /api/products
  +--> SSR          -> read data -> render shared template -> send HTML
  +--> SSG          -> serve generated/ssg/index.html
  +--> ISR          -> serve cached HTML; revalidate after expiry
  +--> Streaming    -> write shell -> read data -> write product chunk

Browser assets and product JSON API are served by the same Node server.
```

## Why Streaming SSR is shown separately

Streaming SSR is a delivery technique for server-rendered HTML rather than a wholly separate rendering location from SSR. It is included as a fifth lab route because it makes progressive response delivery observable in DevTools.

## ISR policy in this repository

The implementation uses a small in-memory stale-while-revalidate cache:

1. The first request generates and caches the HTML.
2. Requests before expiry receive the cached HTML.
3. The first request after expiry receives stale HTML and starts regeneration in the background.
4. A later request receives the regenerated HTML.

This is one possible ISR policy, not a universal definition of ISR.
