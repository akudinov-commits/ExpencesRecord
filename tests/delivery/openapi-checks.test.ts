import { expect, test } from 'vitest';
import { compareRoutes, validateDocument, validateResponse } from '../../scripts/openapi-checks.js';
const document = { openapi: '3.2.1', info: { title: 'Synthetic', version: '1' }, paths: { '/known': { get: { responses: { 200: { description: 'ok', content: { 'application/json': { schema: { type: 'object', required: ['ok'], properties: { ok: { const: true } } } } } } } } } } };
test('route comparison detects missing documentation and missing implementation', () => {
  expect(compareRoutes('├── /known (GET)\n└── /extra (POST)', document)).toContain('undocumented POST /extra');
  expect(compareRoutes('└── /other (GET)', document)).toContain('unregistered GET /known');
  expect(compareRoutes('└── /known (GET)', document)).toEqual([]);
});
test('schema gate detects malformed definitions and broken local references', async () => {
  expect(await validateDocument({ ...document, openapi: 'bad' })).not.toEqual([]);
  const broken = structuredClone(document);
  broken.paths['/known'].get.responses[200].content['application/json'].schema = { $ref: '#/components/schemas/missing' } as never;
  expect(await validateDocument(broken)).not.toEqual([]);
  expect(await validateDocument(document)).toEqual([]);
});
test('response gate rejects incorrect status, media type and payload', () => {
  expect(validateResponse(document, '/known', 'get', 500, 'application/json', { ok: true })).not.toEqual([]);
  expect(validateResponse(document, '/known', 'get', 200, 'text/plain', { ok: true })).not.toEqual([]);
  expect(validateResponse(document, '/known', 'get', 200, 'application/json', { ok: false })).not.toEqual([]);
  expect(validateResponse(document, '/known', 'get', 200, 'application/json', { ok: true })).toEqual([]);
});

test('example validator rejects incompatible examples', async () => {
  const { validateExamples } = await import('../../scripts/openapi-checks.js');
  const invalid = structuredClone(document);
  Object.assign(invalid.paths['/known'].get.responses[200].content['application/json'], { example: { ok: false } });
  expect(validateExamples(invalid)).not.toEqual([]);
});
