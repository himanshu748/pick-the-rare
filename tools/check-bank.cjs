const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const cache = path.join('node_modules', '.cache', 'bank-check');
mkdirSync(cache, { recursive: true });
writeFileSync(path.join(cache, 'package.json'), '{"type":"commonjs"}\n');
for (const name of ['rules', 'bank']) {
  const source = readFileSync(path.join('src', 'shared', `${name}.ts`), 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    fileName: `${name}.ts`,
  }).outputText;
  writeFileSync(path.join(cache, `${name}.js`), output);
}
const { checkBank } = require(path.resolve(cache, 'bank.js'));
const { tier, utcDay } = require(path.resolve(cache, 'rules.js'));

const file = process.argv[2] ?? 'content/seed_questions.json';
let input;
try {
  input = JSON.parse(readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`Could not read ${file}: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
const report = checkBank(input);
console.log(`Playable: ${report.playable.length}`);
console.log(`Rejected: ${report.rejected.length}`);
for (const row of report.rejected) {
  console.log(`  #${row.index} ${row.id ?? 'no id'}: ${row.reasons.join(', ')}`);
}
console.log('Tier coverage:');
const missing = [];
for (const n of [1, 2, 3, 4, 5, 6, 7]) {
  console.log(`  tier ${n}: ${report.byTier[n]}`);
  if (!report.byTier[n]) missing.push(n);
}
const start = '2026-11-23';
let cover = 0;
const remaining = new Map();
for (const n of [1, 2, 3, 4, 5, 6, 7]) remaining.set(n, report.byTier[n]);
while (true) {
  const day = new Date(utcDay(start) + cover * 86400000).toISOString().slice(0, 10);
  const want = tier(day);
  const left = remaining.get(want) ?? 0;
  if (left <= 0) break;
  remaining.set(want, left - 1);
  cover++;
}
console.log(`Consecutive days covered from ${start}: ${cover}`);
if (report.rejected.length || missing.length) {
  console.error(missing.length ? `Tiers without playable questions: ${missing.join(', ')}` : 'Question bank has rejected records.');
  process.exit(1);
}
