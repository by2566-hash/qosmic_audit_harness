#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { evaluateReportMarkdown, appendFailures } from './eval_lib.mjs';

const [, , reportArg, slugArg] = process.argv;
if (!reportArg) {
  console.error('Usage: npm run eval -- <report_path> <slug>');
  process.exit(1);
}
const root = process.cwd();
const reportPath = path.resolve(root, reportArg);
const slug = slugArg || path.basename(reportPath).replace(/_audit\.md$/, '');
if (!fs.existsSync(reportPath)) throw new Error(`Missing report: ${reportArg}`);
const markdown = fs.readFileSync(reportPath, 'utf8');
const result = evaluateReportMarkdown(markdown, { slug, artifactRoot: path.join('artifacts', slug), cwd: root, checkArtifactExists: true });
const outDir = path.join(root, 'evals', 'results');
fs.mkdirSync(outDir, { recursive: true });
const jsonPath = path.join(outDir, `${slug}_eval.json`);
const mdPath = path.join(outDir, `${slug}_eval.md`);
fs.writeFileSync(jsonPath, JSON.stringify(result, null, 2));
const failureRows = result.failures.length ? result.failures.map(f => `| ${f.code} | ${f.detail.replace(/\|/g, '/')} |`).join('\n') : '| none | none |';
fs.writeFileSync(mdPath, `# Eval result — ${slug}\n\nHard gate passed: **${result.hardGatePassed ? 'yes' : 'no'}**\n\nScore: **${result.score}**\n\n## Summary\n\n\`\`\`json\n${JSON.stringify(result.summary, null, 2)}\n\`\`\`\n\n## Failures\n\n| Code | Detail |\n|---|---|\n${failureRows}\n`);
appendFailures(path.join(root, 'evals', 'history', 'failures.jsonl'), result.failures, path.relative(root, reportPath));
console.log(`Hard gate: ${result.hardGatePassed ? 'PASS' : 'FAIL'} | Score: ${result.score}`);
console.log(`Wrote ${path.relative(root, jsonPath)} and ${path.relative(root, mdPath)}`);
process.exit(result.hardGatePassed ? 0 : 2);
