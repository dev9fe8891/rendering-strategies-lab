const navigation = performance.getEntriesByType("navigation")[0];
const paintEntries = performance.getEntriesByType("paint");

function formatMilliseconds(value) {
  return Number.isFinite(value) ? `${Math.round(value)} ms` : "Unavailable";
}

function setMetric(id, value) {
  const element = document.querySelector(`#${id}`);
  if (element) element.textContent = value;
}

if (navigation) {
  setMetric(
    "metric-ttfb",
    formatMilliseconds(navigation.responseStart - navigation.requestStart),
  );

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      const nav = performance.getEntriesByType("navigation")[0];

      setMetric("metric-dom", formatMilliseconds(nav.domContentLoadedEventEnd));
    }, 0);
  });

  window.addEventListener("load", () => {
    setTimeout(() => {
      const nav = performance.getEntriesByType("navigation")[0];

      setMetric("metric-load", formatMilliseconds(nav.loadEventEnd));
    }, 0);
  });
}

const firstContentfulPaint = paintEntries.find(
  (entry) => entry.name === "first-contentful-paint",
);
setMetric(
  "metric-fcp",
  firstContentfulPaint
    ? formatMilliseconds(firstContentfulPaint.startTime)
    : "Waiting for paint…",
);

if (!firstContentfulPaint && "PerformanceObserver" in window) {
  try {
    const paintObserver = new PerformanceObserver((entries) => {
      const fcp = entries
        .getEntries()
        .find((entry) => entry.name === "first-contentful-paint");
      if (fcp) {
        setMetric("metric-fcp", formatMilliseconds(fcp.startTime));
        paintObserver.disconnect();
      }
    });
    paintObserver.observe({ type: "paint", buffered: true });
  } catch {
    setMetric("metric-fcp", "Unavailable");
  }
}

const timeline = document.querySelector("#rendering-timeline");
const metadata = window.__RENDERING_META__ ?? {};

if (timeline && metadata.strategy === "CSR") {
  timeline.innerHTML = `
    <li><span>HTML shell received</span><small>Server returned an empty product container</small></li>
    <li><span>Product API requested</span><small>Browser initiated fetch()</small></li>
    <li><span>Products rendered</span><small>Browser created product DOM</small></li>
  `;
} else if (timeline && metadata.strategy === "SSG") {
  timeline.innerHTML = `
    <li><span>HTML generated</span><small>During the build process</small></li>
    <li><span>Static HTML requested</span><small>Server served the generated file</small></li>
    <li><span>Page initialized</span><small>Shared browser JavaScript executed</small></li>
  `;
} else if (timeline && metadata.strategy === "ISR") {
  timeline.innerHTML = `
    <li><span>Cached HTML requested</span><small>Server checked the in-memory cache</small></li>
    <li><span>Cached response delivered</span><small>Stale or fresh snapshot</small></li>
    <li><span>Revalidation checked</span><small>Background regeneration when expired</small></li>
  `;
} else if (timeline && metadata.strategy === "Streaming SSR") {
  timeline.innerHTML = `
    <li><span>Initial HTML chunk received</span><small>Page shell and loading placeholder</small></li>
    <li><span>Product HTML chunk received</span><small>Server streamed the product markup</small></li>
    <li><span>Response completed</span><small>Browser parsed the full document</small></li>
  `;
}
