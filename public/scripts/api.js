export async function fetchProducts() {
  const response = await fetch('/api/products', {
    headers: { Accept: 'application/json' }
  });

  if (!response.ok) {
    throw new Error(`Products request failed (${response.status}).`);
  }

  return response.json();
}
