import { readFile } from 'node:fs/promises';
import { parse } from 'yaml';
import { validateDocument, validateExamples } from './openapi-checks.js';
for (const path of ['docs/api/openapi.yaml', 'docs/api/google-setup.openapi.yaml']) {
  try {
    const document: unknown = parse(await readFile(path, 'utf8'));
    if (!document || typeof document !== 'object' || Array.isArray(document)) throw new Error('Document must be an object');
    const failures = [...await validateDocument(document), ...validateExamples(document)];
    if (failures.length) throw new Error(failures.join('\n'));
    console.log(`${path}: valid`);
  } catch (error) { console.error(`${path}: ${String(error)}`); process.exitCode = 1; }
}
