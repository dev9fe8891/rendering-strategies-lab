import { fetchProducts } from "./api.js";

const productsElement = document.querySelector("#products");
const countElement = document.querySelector("#product-count");
const updatedElement = document.querySelector("#last-updated");
const refreshButton = document.querySelector("#refresh-data");
const errorElement = document.querySelector("#error-message");
const metadata = window.__RENDERING_META__ ?? {};

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderProducts(products) {
  if (!products.length) {
    return '<p class="empty-state">No products are available.</p>';
  }

  return products
    .map(
      (product) => `
    <article class="product-card">
      <img class="product-image" src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" width="640" height="480" />
      <div class="product-card__body">
        <h3>${escapeHTML(product.name)}</h3>
        <p>${escapeHTML(product.description)}</p>
        <strong class="product-price">$${Number(product.price).toFixed(2)}</strong>
      </div>
    </article>
  `,
    )
    .join("");
}

function updateProducts(products, updatedAt) {
  productsElement.innerHTML = renderProducts(products);
  productsElement.classList.remove("is-loading");
  countElement.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  updatedElement.textContent = updatedAt;
  errorElement.hidden = true;

  const finalCount = document.querySelector("#inspector-final-count");
  if (finalCount) finalCount.textContent = String(products.length);

  const dataSnapshot = document.querySelector("#inspector-data-updated");
  if (dataSnapshot) dataSnapshot.textContent = updatedAt;
}

async function refreshProducts({ showLoading = true } = {}) {
  if (showLoading) {
    refreshButton.disabled = true;
    refreshButton.textContent = "Refreshing…";
  }

  errorElement.hidden = true;

  try {
    const result = await fetchProducts();
    updateProducts(result.products, result.updatedAt);
  } catch (error) {
    errorElement.textContent = error.message || "Unable to load products.";
    errorElement.hidden = false;
    productsElement.classList.remove("is-loading");
  } finally {
    refreshButton.disabled = false;
    refreshButton.textContent = "Refresh data";
  }
}

refreshButton?.addEventListener("click", () => refreshProducts());

if (metadata.strategy === "CSR") {
  productsElement.classList.add("is-loading");
  refreshProducts({ showLoading: false });
}
