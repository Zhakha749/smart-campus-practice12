// CLI: node tests/run-tests.mjs   (exit code 1 if any required test fails)
import { BOOKINGS } from '../src/data.js';
import { runSuite } from './runner.js';
import { writeFileSync, mkdirSync } from 'node:fs';

const r = runSuite(BOOKINGS);
const fmt = (x) => `${x.pass ? 'PASS' : 'FAIL'}  ${x.id.padEnd(4)} ${x.name.padEnd(40)} -> ${x.observed.reasonCode ?? x.observed.message}`;
console.log(`Smart Campus checker — test clock ${r.now} (TZ=${process.env.TZ ?? 'system'})`);
console.log('--- Required cases (T1–T8) ---');
r.required.forEach((x) => console.log(fmt(x)));
console.log('--- Extra boundary cases ---');
r.extra.forEach((x) => console.log(fmt(x)));
console.log(`\nRequired: ${r.passed}/${r.total} passed   Extra: ${r.extraPassed}/${r.extraTotal} passed`);
mkdirSync('evidence', { recursive: true });
writeFileSync('evidence/test-results.json', JSON.stringify(r, null, 2));
process.exit(r.passed === r.total && r.extraPassed === r.extraTotal ? 0 : 1);
