/** Valida data/tags/prophecies/*.json. Uso: tsx src/build/check-prophecies.ts [OSIS...] */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadProphecies, validateProphecyFile, STATUSES, type ProphecyStatus } from '../prophecies.js';

const ROOT = process.cwd();
const canon = JSON.parse(await readFile(join(ROOT, 'data', 'generated', 'canon.json'), 'utf8')) as { verseCounts: number[][] };
const only = new Set(process.argv.slice(2));
const files = (await loadProphecies(join(ROOT, 'data', 'tags', 'prophecies'))).filter((f) => only.size === 0 || only.has(f.book));

let failed = 0;
let total = 0;
const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0])) as Record<ProphecyStatus, number>;
for (const file of files) {
  const errors = validateProphecyFile(file, canon.verseCounts);
  total += file.prophecies.length;
  for (const p of file.prophecies) byStatus[p.status] = (byStatus[p.status] ?? 0) + 1;
  if (errors.length > 0) {
    failed++;
    console.log(`✗ ${file.book}`);
    for (const e of errors) console.log(`   ${e}`);
  } else {
    console.log(`✓ ${file.book}: ${file.prophecies.length}`);
  }
}
console.log(`\n${files.length} libros, ${total} profecías`, byStatus);
if (failed > 0) process.exit(1);
