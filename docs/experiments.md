# Experiments

## Experiment A: View Source versus Elements

For each strategy, compare View Page Source with the live DOM in the Elements panel. Record whether product cards are present in the original HTML response and when they appear in the DOM.

## Experiment B: Disable JavaScript

Disable JavaScript and reload all five routes. Note which routes can show the products without client-side rendering.

## Experiment C: Change the source data

Change a product price in `src/data/products.json` and compare the update behavior:

- Reload CSR and SSR.
- Reload SSG without rebuilding, then run `npm run build` and reload it again.
- Wait longer than the configured ISR TTL, request ISR once, then request it again after regeneration has had time to finish.
- Reload Streaming SSR.

## Experiment D: Observe response streaming

Use DevTools Network to inspect `/streaming`. Compare the initial response shell with the later product chunk. Network buffering may affect the visual timing of chunks.

## Experiment E: Compare performance

Record TTFB, FCP, DOMContentLoaded, and load timing for multiple runs. Use the same browser, device, network profile, and cache conditions. Do not treat a single run as a reliable benchmark.
