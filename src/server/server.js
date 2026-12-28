import http from 'node:http';
import { routeRequest } from './router.js';
import { PORT } from './config.js';

const server = http.createServer(async (request, response) => {
  try {
    await routeRequest(request, response);
  } catch (error) {
    console.error(error);

    if (!response.headersSent) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    }

    if (!response.writableEnded) {
      response.end('Internal server error');
    }
  }
});

server.listen(PORT, () => {
  console.log(`Rendering Strategies Lab is running at http://localhost:${PORT}`);
  console.log(`Data delay: ${process.env.DATA_DELAY_MS ?? 1200}ms`);
  console.log(`ISR revalidation: ${process.env.ISR_REVALIDATE_SECONDS ?? 15}s`);
});
