import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import type { FastifyInstance, HTTPMethods } from 'fastify';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { createApp } from '../../apps/api/src/bootstrap/create-app.js';
import { createConfiguredApp } from '../../apps/api/src/bootstrap/runtime.js';
import { createGoogleSetupRuntime } from '../../apps/api/src/bootstrap/google-setup.js';
import { authEnvironment } from '../../apps/api/test/support/config.js';
import { createGoogleSetupApp } from '../../apps/api/src/api/google-setup-server.js';
import { authFixture } from '../../apps/api/test/support/auth.js';
import { compareRoutes, validateDocument, validateExamples, validateResponse } from '../../scripts/openapi-checks.js';

const appDoc = parse(readFileSync('docs/api/openapi.yaml', 'utf8')) as object;
const setupDoc = parse(readFileSync('docs/api/google-setup.openapi.yaml', 'utf8')) as object;
const version = 'v'.repeat(43);
const target = { date: '2020-01-15', categoryId: 'groceries' };
const snapshot = { ...target, categoryLabel: 'Groceries', storageCurrency: 'KZT', currencies: ['KZT'], currentCell: { formula: '=5', scalarValue: null, calculatedTotal: 5, error: null }, editor: { mode: 'structured' as const, rows: [{ amount: '5', currency: 'KZT' }] }, comment: { state: 'none' as const, text: null }, expectedVersion: version, canEdit: true };
const entry = { ...target, amount: '5', currency: 'KZT' };
const edit = { ...target, expectedVersion: version, replacement: { mode: 'unchanged' }, comment: { mode: 'unchanged' } };
const headers = { host: 'localhost:5173', cookie: 'expences_session_dev=synthetic-session; expences_oauth_dev=flow', origin: 'http://localhost:5173', 'x-csrf-token': 'bound-csrf' };
const outcome = { expense: 'saved' as const, comment: 'not_requested' as const };
const expenseOps = { preview: vi.fn().mockResolvedValue({ ...target, storageCurrency: 'KZT', currentCell: { hasData: false, calculatedTotal: null, formula: null, scalarValue: null }, proposedFormula: '=5', expectedVersion: version, canSave: true, warnings: [] }), save: vi.fn().mockResolvedValue(outcome), comment: vi.fn().mockResolvedValue(outcome) };
const editOps = { snapshot: vi.fn().mockResolvedValue(snapshot), preview: vi.fn().mockResolvedValue({ snapshot, proposedFormula: '=5', proposedComment: null, commentAction: 'unchanged', hasChanges: false, canSave: false, proposalVersion: version }), save: vi.fn().mockResolvedValue(outcome) };
const context = { execute: vi.fn().mockResolvedValue({ ...target, baseCurrency: 'KZT', categories: [{ id: 'groceries', label: 'Groceries' }], currencies: [{ code: 'KZT' }] }) };
const stats = { execute: vi.fn().mockResolvedValue({ availableYears: [2020], year: 2020, period: '01', data: null }) };
const overview = { execute: vi.fn().mockResolvedValue({ month: '2020-01', categories: [], rows: [], totals: [] }) };
let app: FastifyInstance;
let setup: FastifyInstance;
beforeAll(async () => {
  const auth = authFixture();
  app = createApp({ logger: false }, { service: auth.service, appOrigin: headers.origin, secureCookies: false }, context, expenseOps, editOps, stats, overview);
  setup = createGoogleSetupApp({ begin: () => 'https://accounts.example.test/consent', complete: async () => ({ subject: 'synthetic' }) }).app;
  await app.ready(); await setup.ready();
});
afterAll(async () => { await app.close(); await setup.close(); });
test('both definitions and all embedded examples validate', async () => {
  for (const doc of [appDoc, setupDoc]) { expect(await validateDocument(doc)).toEqual([]); expect(validateExamples(doc)).toEqual([]); }
});
test('registered methods and paths match both contracts in both directions', () => {
  expect(compareRoutes(app.printRoutes({ commonPrefix: false }), appDoc)).toEqual([]);
  expect(compareRoutes(setup.printRoutes({ commonPrefix: false }), setupDoc)).toEqual([]);
});
async function check(server: FastifyInstance, doc: object, method: HTTPMethods, path: string, url: string, payload?: object, requestHeaders = headers) {
  const response = await server.inject({ method, url, headers: requestHeaders, ...(payload ? { payload } : {}) });
  const contentType = String(response.headers['content-type'] ?? '').split(';')[0]!;
  const body = response.body ? contentType === 'application/json' ? response.json() as unknown : response.body : undefined;
  expect(validateResponse(doc, path, method, response.statusCode, contentType, body), `${method} ${path} ${response.statusCode}`).toEqual([]);
  return response;
}
async function checkStatus(expectedStatus: number, ...args: Parameters<typeof check>) {
  const response = await check(...args);
  expect(response.statusCode, `${args[2]} ${args[3]} expected status`).toBe(expectedStatus);
  return response;
}
test('synthetic requests conform for every app operation', async () => {
  await checkStatus(200, app, appDoc, 'GET', '/api/health', '/api/health');
  await checkStatus(200, app, appDoc, 'HEAD', '/api/health', '/api/health');
  const login = await checkStatus(303, app, appDoc, 'GET', '/api/auth/login', '/api/auth/login');
  expect(login.headers.location).toBe('https://accounts.google.com/example-test-authorization');
  expect(String(login.headers['set-cookie'])).toContain('expences_oauth_dev=sealed-flow');
  const callback = await checkStatus(303, app, appDoc, 'GET', '/api/auth/callback', '/api/auth/callback?code=synthetic&state=bound-state');
  expect(callback.headers.location).toBe('http://localhost:5173/');
  expect(String(callback.headers['set-cookie'])).toContain('expences_session_dev=sealed-session');
  await checkStatus(200, app, appDoc, 'GET', '/api/auth/session', '/api/auth/session');
  const logout = await checkStatus(204, app, appDoc, 'POST', '/api/auth/logout', '/api/auth/logout');
  expect(String(logout.headers['set-cookie'])).toContain('expences_session_dev=;');
  await checkStatus(200, app, appDoc, 'GET', '/api/expense-context', '/api/expense-context?date=2020-01-15');
  await checkStatus(200, app, appDoc, 'GET', '/api/expense-overview', '/api/expense-overview?month=2020-01');
  await checkStatus(200, app, appDoc, 'GET', '/api/expense-statistics', '/api/expense-statistics?year=2020&period=01');
  await checkStatus(200, app, appDoc, 'POST', '/api/expenses/preview', '/api/expenses/preview', entry);
  await checkStatus(201, app, appDoc, 'POST', '/api/expenses', '/api/expenses', { ...entry, expectedVersion: version });
  await checkStatus(201, app, appDoc, 'POST', '/api/expenses/comments', '/api/expenses/comments', { ...entry, expectedVersion: version });
  await checkStatus(200, app, appDoc, 'POST', '/api/expenses/edit/snapshot', '/api/expenses/edit/snapshot', target);
  await checkStatus(200, app, appDoc, 'POST', '/api/expenses/edit/preview', '/api/expenses/edit/preview', edit);
  await checkStatus(201, app, appDoc, 'POST', '/api/expenses/edit', '/api/expenses/edit', { ...edit, proposalVersion: version });
});
test('local setup operations and unfinished, repeated callback and host failures conform', async () => {
  const h = { host: 'localhost:5173', cookie: '', origin: '', 'x-csrf-token': '' };
  await checkStatus(404, setup, setupDoc, 'GET', '/complete', '/complete', undefined, h);
  await checkStatus(400, setup, setupDoc, 'GET', '/', '/', undefined, { ...h, host: 'attacker.invalid' });
  const begin = await checkStatus(303, setup, setupDoc, 'GET', '/', '/', undefined, h);
  expect(begin.headers.location).toBe('https://accounts.example.test/consent');
  const callback = await checkStatus(303, setup, setupDoc, 'GET', '/api/auth/callback', '/api/auth/callback?code=synthetic&state=state', undefined, h);
  expect(callback.headers.location).toBe('/complete');
  expect(callback.headers['cache-control']).toBe('no-store');
  await checkStatus(409, setup, setupDoc, 'GET', '/api/auth/callback', '/api/auth/callback?code=synthetic&state=state', undefined, h);
  await checkStatus(200, setup, setupDoc, 'GET', '/complete', '/complete', undefined, h);
  expect((await setup.inject({ method: 'HEAD', url: '/', headers: h })).statusCode).toBe(404);
});
test('protected failures and uncertain save outcomes conform', async () => {
  await checkStatus(401, app, appDoc, 'POST', '/api/expenses/preview', '/api/expenses/preview', entry, { ...headers, cookie: '' });
  await checkStatus(403, app, appDoc, 'POST', '/api/expenses/preview', '/api/expenses/preview', entry, { ...headers, origin: 'https://attacker.invalid' });
  await checkStatus(400, app, appDoc, 'GET', '/api/expense-overview', '/api/expense-overview?month=bad');
  expenseOps.save.mockResolvedValueOnce({ expense: 'unknown', comment: 'unknown' });
  await checkStatus(202, app, appDoc, 'POST', '/api/expenses', '/api/expenses', { ...entry, expectedVersion: version });
  editOps.save.mockResolvedValueOnce({ expense: 'not_saved', comment: 'failed' });
  await checkStatus(503, app, appDoc, 'POST', '/api/expenses/edit', '/api/expenses/edit', { ...edit, proposalVersion: version });
});

test('success checks fail when the actual response status differs from the expected status', async () => {
  await expect(checkStatus(201, app, appDoc, 'GET', '/api/health', '/api/health')).rejects.toThrow();
});



test('configured composition roots register the documented default inventories', async () => {
  const configured = createConfiguredApp(authEnvironment, false);
  const operator = createGoogleSetupRuntime('owner', { clientId: 'synthetic-client', clientSecret: 'synthetic-secret', redirectUri: 'http://localhost:5173/api/auth/callback' }).app;
  try {
    await configured.ready(); await operator.ready();
    expect(compareRoutes(configured.printRoutes({ commonPrefix: false }), appDoc)).toEqual([]);
    expect(compareRoutes(operator.printRoutes({ commonPrefix: false }), setupDoc)).toEqual([]);
    expect((await configured.inject('/api/health')).statusCode).toBe(200);
    expect((await operator.inject({ method: 'HEAD', url: '/', headers: { host: 'localhost:5173' } })).statusCode).toBe(404);
  } finally { await configured.close(); await operator.close(); }
});
