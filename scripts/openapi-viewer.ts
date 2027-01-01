import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const page = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Local API reference</title><link rel="stylesheet" href="/swagger-ui.css"></head><body><div id="swagger-ui"></div><script src="/swagger-ui-bundle.js"></script><script src="/swagger-ui-standalone-preset.js"></script><script src="/viewer.js"></script></body></html>`;
const initializer = `window.ui = SwaggerUIBundle({ dom_id: '#swagger-ui', urls: [{url: '/openapi.yaml', name: 'Application API'}, {url: '/google-setup.openapi.yaml', name: 'Local Google setup'}], presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset], layout: 'StandaloneLayout', validatorUrl: null, supportedSubmitMethods: [], queryConfigEnabled: false, deepLinking: false });`;
const files: Record<string, { path: string; type: string }> = {
  '/swagger-ui.css': { path: 'node_modules/swagger-ui-dist/swagger-ui.css', type: 'text/css; charset=utf-8' },
  '/swagger-ui-bundle.js': { path: 'node_modules/swagger-ui-dist/swagger-ui-bundle.js', type: 'text/javascript; charset=utf-8' },
  '/swagger-ui-standalone-preset.js': { path: 'node_modules/swagger-ui-dist/swagger-ui-standalone-preset.js', type: 'text/javascript; charset=utf-8' },
  '/openapi.yaml': { path: 'docs/api/openapi.yaml', type: 'application/yaml; charset=utf-8' },
  '/google-setup.openapi.yaml': { path: 'docs/api/google-setup.openapi.yaml', type: 'application/yaml; charset=utf-8' },
};
export function createViewerServer() {
  return createServer(async (request, response) => {
    response.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'");
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('Cache-Control', 'no-store');
    const address = response.socket?.localPort;
    if (request.headers.host !== `127.0.0.1:${address}`) { response.writeHead(400); response.end(); return; }
    if (request.method !== 'GET') { response.writeHead(405, { Allow: 'GET' }); response.end(); return; }
    if (request.url === '/' || request.url === '/viewer.js') {
      response.writeHead(200, { 'Content-Type': request.url === '/' ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' });
      response.end(request.url === '/' ? page : initializer); return;
    }
    const file = files[request.url ?? ''];
    if (!file) { response.writeHead(404); response.end(); return; }
    try { const content = await readFile(resolve(root, file.path)); response.writeHead(200, { 'Content-Type': file.type }); response.end(content); }
    catch { response.writeHead(500); response.end(); }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  createViewerServer().listen(4178, '127.0.0.1', () => { console.log('API reference: http://127.0.0.1:4178'); });
}
