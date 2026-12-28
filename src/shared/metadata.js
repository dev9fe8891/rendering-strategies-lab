export function createMetadata({
  strategy,
  renderingLocation,
  generationMode,
  cacheStatus = 'Not applicable',
  initialProductCount,
  finalProductCount,
  generatedAt,
  dataUpdatedAt,
  streaming = false,
  firstChunkProductCount = null,
  buildAt = null,
  revalidateAfterSeconds = null
}) {
  return {
    strategy,
    renderingLocation,
    generationMode,
    cacheStatus,
    initialProductCount,
    finalProductCount,
    generatedAt,
    dataUpdatedAt,
    streaming,
    firstChunkProductCount,
    buildAt,
    revalidateAfterSeconds
  };
}

export function serializeMetadata(metadata) {
  // Prevent a data value from prematurely closing the inline script element.
  return JSON.stringify(metadata).replaceAll('<', '\\u003c');
}
