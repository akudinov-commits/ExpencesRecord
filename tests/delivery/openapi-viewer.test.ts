import { afterAll, beforeAll, expect, test } from 'vitest';
import type { AddressInfo } from 'node:net';
import { get } from 'node:http';
import { createViewerServer } from '../../scripts/openapi-viewer.js';

const server = createViewerServer();
let base: string;
beforeAll(async () => {
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => { await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())); });
test('serves the local read-only viewer and both named contracts', async () => {
  const page = await fetch(base + '/');
  expect(page.status).toBe(200);
  expect(await page.text()).toContain('swagger-ui');
  for (const path of ['/openapi.yaml', '/google-setup.openapi.yaml']) {
    const response = await fetch(base + path);
    expect(response.status).toBe(200);
    expect(await response.text()).toContain('openapi: 3.2.1');
  }
});
test('rejects unlisted paths and non-GET methods', async () => {
  for (const path of ['/package.json', '/.env', '/scripts/openapi-viewer.mjs', '/%2e%2e/package.json']) {
    expect((await fetch(base + path)).status).toBe(404);
  }
  expect((await fetch(base + '/', { method: 'POST' })).status).toBe(405);
});


test('serves only local assets with submissions and remote validation disabled', async () => {
  const init = await (await fetch(base + '/viewer.js')).text();
  expect(init).toContain('validatorUrl: null');
  expect(init).toContain('supportedSubmitMethods: []');
  expect(init).toContain("url: '/openapi.yaml'");
  expect(init).toContain("url: '/google-setup.openapi.yaml'");
  const badHost = await new Promise<number | undefined>((resolve, reject) => { get(base + '/', { headers: { host: 'attacker.invalid' } }, response => { response.resume(); resolve(response.statusCode); }).on('error', reject); });
  expect(badHost).toBe(400);
  expect((await fetch(base + '/openapi.yaml?url=https://attacker.invalid')).status).toBe(404);
  for (const path of ['/swagger-ui.css', '/swagger-ui-bundle.js', '/swagger-ui-standalone-preset.js']) {
    expect((await fetch(base + path)).status).toBe(200);
  }
  expect((await fetch(base + '/')).headers.get('content-security-policy')).toContain("connect-src 'self'");
});
