import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { delay } from '../utils/delay.js';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const productsFile = resolve(currentDirectory, '../data/products.json');

export async function getProducts({ delayMs = 0 } = {}) {
  if (delayMs > 0) {
    await delay(delayMs);
  }

  const fileContents = await readFile(productsFile, 'utf8');
  return JSON.parse(fileContents);
}

export async function getProductsSnapshot(options = {}) {
  const products = await getProducts(options);
  return {
    products,
    updatedAt: new Date().toISOString()
  };
}
