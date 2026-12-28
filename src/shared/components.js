function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderProducts(products) {
  if (!products.length) {
    return '<p class="empty-state">No products are available.</p>';
  }

  return products.map((product) => `
    <article class="product-card">
      <img
        class="product-image"
        src="${escapeHTML(product.image)}"
        alt="${escapeHTML(product.name)}"
        width="640"
        height="480"
      />
      <div class="product-card__body">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.description)}</p>
        <strong class="product-price">$${Number(product.price).toFixed(2)}</strong>
      </div>
    </article>
  `).join('');
}

export function renderProductCount(count) {
  return `${count} ${count === 1 ? 'product' : 'products'}`;
}
