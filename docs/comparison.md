# Strategy comparison

| Property | CSR | SSR | SSG | ISR | Streaming SSR |
|---|---|---|---|---|---|
| Initial product markup | Browser creates it after fetch | Server creates it per request | Created during build | Read from generated cache | Sent in a later response chunk |
| Product data read | Browser API request | Server per request | Build process | During cache generation/revalidation | Server per request |
| HTML available before client JS | No product cards | Yes | Yes | Yes | Eventually, as streamed HTML |
| Needs build step | No | No | Yes | No in this demo | No |
| HTML cache in this demo | No | No | Generated file | In-memory cache | No |
| Typical trade-off | More client work before data appears | Work on each request | Fast delivery, stale until rebuild | Fast cached delivery with regeneration | Earlier shell delivery, more complex response flow |

## Do not confuse these measurements

- TTFB is the time until the first response byte, not a direct measurement of server rendering duration.
- FCP is the first contentful paint, not the time when all products have rendered.
- DOMContentLoaded and the load event describe browser document lifecycle milestones.
- Streaming can improve how soon part of a page arrives, but the final response may still take longer to complete.
