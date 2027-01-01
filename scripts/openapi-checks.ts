import { validate } from '@hyperjump/json-schema/openapi-3-2';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

type ObjectValue = Record<string, unknown>;
type Json = null | string | number | boolean | Json[] | { [key: string]: Json };
const record = (value: unknown): ObjectValue => value && typeof value === 'object' && !Array.isArray(value) ? value as ObjectValue : {};
const methods = new Set(['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'trace']);
function resolveRef(document: object, value: unknown): unknown {
  const ref = record(value).$ref;
  if (typeof ref !== 'string') return value;
  if (!ref.startsWith('#/')) throw new Error(`External reference is not allowed: ${ref}`);
  let target: unknown = document;
  for (const token of ref.slice(2).split('/')) {
    const key = token.replaceAll('~1', '/').replaceAll('~0', '~');
    if (!Object.hasOwn(record(target), key)) throw new Error(`Unresolved reference: ${ref}`);
    target = record(target)[key];
  }
  return target;
}
function references(document: object): string[] {
  const failures: string[] = [];
  const visit = (value: unknown) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach(visit); return; }
    if (typeof record(value).$ref === 'string') try { resolveRef(document, value); } catch (error) { failures.push(String(error)); }
    Object.values(value).forEach(visit);
  };
  visit(document); return failures;
}
export function compareRoutes(routeOutput: string, document: object): string[] {
  const actual = new Set<string>();
  const parents: string[] = [];
  for (const line of routeOutput.split('\n')) {
    if (!line.trim()) continue;
    const match = line.match(/^((?:│ {3}| {4})*)[├└]── (.*?)(?: \(([^)]+)\))?$/);
    if (!match) throw new Error(`Unrecognized Fastify route output: ${line}`);
    const depth = match[1]!.length / 4;
    const path = (depth ? parents[depth - 1] : '') + match[2]!;
    parents[depth] = path;
    parents.length = depth + 1;
    if (match[3]) for (const method of match[3].split(', ')) actual.add(`${method} ${path}`);
  }
  const expected = new Set<string>();
  for (const [path, item] of Object.entries(record(record(document).paths))) for (const method of Object.keys(record(item))) if (methods.has(method)) expected.add(`${method.toUpperCase()} ${path}`);
  return [...[...actual].filter(route => !expected.has(route)).map(route => `undocumented ${route}`), ...[...expected].filter(route => !actual.has(route)).map(route => `unregistered ${route}`)];
}
export async function validateDocument(document: object): Promise<string[]> {
  const result = await validate('https://spec.openapis.org/oas/3.2/schema-base', document as Json);
  return [...(result.valid ? [] : ['Invalid OpenAPI document']), ...(record(document).openapi === '3.2.1' ? [] : ['OpenAPI version must be 3.2.1']), ...references(document)];
}
function schemaErrors(document: object, schema: unknown, value: unknown): string[] {
  try {
    const ajv = new Ajv2020({ strict: false, allErrors: true });
    addFormats(ajv);
    ajv.addSchema({ ...document, $id: 'https://example.invalid/openapi' });
    const absolute = JSON.parse(JSON.stringify(schema).replaceAll('#/components/', 'https://example.invalid/openapi#/components/')) as object;
    const check = ajv.compile(absolute);
    return check(value) ? [] : [`Schema mismatch: ${ajv.errorsText(check.errors)}`];
  } catch (error) { return [`Schema error: ${String(error)}`]; }
}
export function validateResponse(document: object, path: string, method: string, status: number, mediaType: string, body: unknown): string[] {
  try {
    const operation = record(record(record(document).paths)[path]);
    const response = resolveRef(document, record(record(operation[method.toLowerCase()]).responses)[String(status)]);
    if (!response) return [`Undocumented status ${status}`];
    const content = record(record(response).content);
    if (!Object.keys(content).length) return body === undefined ? [] : ['Unexpected response body'];
    const media = content[mediaType.split(';')[0]!.trim()];
    if (!media) return [`Undocumented media type ${mediaType}`];
    return schemaErrors(document, record(media).schema, body);
  } catch (error) { return [String(error)]; }
}
export function validateExamples(document: object): string[] {
  const failures: string[] = [];
  function visit(value: unknown, path: string) {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) { value.forEach((item, index) => visit(item, `${path}/${index}`)); return; }
    const item = record(value);
    if (item.schema && Object.hasOwn(item, 'example')) failures.push(...schemaErrors(document, item.schema, item.example).map(error => `${path}: ${error}`));
    for (const [key, child] of Object.entries(item)) visit(child, `${path}/${key}`);
  }
  visit(record(document).paths, 'paths'); visit(record(document).components, 'components'); return failures;
}
