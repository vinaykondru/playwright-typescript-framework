// Turns Playwright's JSON report into a Markdown summary for the CI run page.
// Usage: node scripts/summary.js results.json
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const projects = new Map();
const failures = [];

function visit(suite) {
  for (const spec of suite.specs ?? []) {
    for (const { projectName, status } of spec.tests) {
      const counts = projects.get(projectName) ?? {
        expected: 0,
        unexpected: 0,
        flaky: 0,
        skipped: 0,
      };
      counts[status] += 1;
      projects.set(projectName, counts);
      if (status === 'unexpected') {
        failures.push(`- \`${projectName}\` ${spec.file}:${spec.line} ${spec.title}`);
      }
    }
  }
  suite.suites?.forEach(visit);
}
report.suites.forEach(visit);

console.log('## E2E results\n');
console.log('| Browser | Passed | Failed | Flaky | Skipped |');
console.log('| --- | --- | --- | --- | --- |');
for (const [name, c] of [...projects].sort(([a], [b]) => a.localeCompare(b))) {
  console.log(`| ${name} | ${c.expected} | ${c.unexpected} | ${c.flaky} | ${c.skipped} |`);
}
if (failures.length > 0) console.log(`\n### Failed tests\n\n${failures.join('\n')}`);
