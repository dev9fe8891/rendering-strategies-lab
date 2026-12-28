import { getProductsSnapshot } from '../shared/data.js';
import { DATA_DELAY_MS } from './config.js';

export async function handleAPI(request, response) {
  if (request.method !== 'GET') {
    response.writeHead(405, {
      'Content-Type': 'application/json; charset=utf-8',
      Allow: 'GET'
    });
    response.end(JSON.stringify({ error: 'Method not allowed.' }));
    return;
  }

  const snapshot = await getProductsSnapshot({ delayMs: DATA_DELAY_MS });
  response.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(JSON.stringify(snapshot));
}
