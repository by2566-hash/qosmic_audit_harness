#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const outputDir = path.join(root, 'sample_output');
const reports = fs.existsSync(outputDir) ? fs.readdirSync(outputDir).filter(name => name.endsWith('_audit.md')) : [];
if (!reports.length) {
  console.error('No sample_output/*_audit.md reports found.');
  process.exit(1);
}
let failed = 0;
for (const report of reports) {
  const slug = report.replace(/_audit\.md$/, '');
  const result = spawnSync(process.execPath, ['scripts/eval.mjs', path.join('sample_output', report), slug], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) failed += 1;
}
process.exit(failed ? 2 : 0);
