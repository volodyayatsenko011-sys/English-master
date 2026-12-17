// CLI: prints the content quality report. The same check runs automatically at build start (vite.config.ts).
import { validateVocab, validateGrammar } from '../src/content/validate';
import { GRAMMAR } from '../src/data/grammar';
const r = validateVocab();
r.issues.push(...validateGrammar());
const errors = r.issues.filter(i => i.level === 'error'), warnings = r.issues.filter(i => i.level === 'warning');
for (const i of r.issues) console.log(`${i.level.toUpperCase()} ${i.where}: ${i.msg}`);
console.log(`vocabulary entries: ${r.count} · by level ${JSON.stringify(r.byLevel)} · categories ${Object.keys(r.byCat).length}`);
console.log(`grammar topics: ${GRAMMAR.length}`);
console.log(`${errors.length} errors, ${warnings.length} warnings`);
if (errors.length) (globalThis as unknown as { process: { exit(n: number): void } }).process.exit(1);
