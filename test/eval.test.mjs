import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateReportMarkdown, buildNegativeExamples } from '../scripts/eval_lib.mjs';

const experimentBlocks = Array.from({ length: 10 }, (_, i) => `### exp-${String(i).padStart(12, 'a')} — Experiment ${i}

**Pillar:** ${['Conversion','AOV','Retention','Acquisition','Performance'][i % 5]}
**Affected surface:** Surface ${i}
**URL:** https://example.com/page-${i}
**Evidence:** artifacts/demo/screenshots/page-${i}.png
**Hypothesis:** A specific observed issue will improve because the cited page shows the problem.
**Primary change:** Make a concrete storefront change.
**Primary KPI:** Conversion rate
**Decision rule:** Ship if KPI improves without hurting guardrails.
**Expected lift:** +3-6%
**Confidence:** 70%
`).join('\n');

const technicalRows = Array.from({ length: 15 }, (_, i) => `| Check ${i} | ${i % 3 === 0 ? 'Pass' : i % 3 === 1 ? 'Warn' : 'Fail'} | Evidence-backed detail. |`).join('\n');

const completeReport = `# Demo audit

## Executive summary

First paragraph.

Second paragraph.

## Proposed experiments

${experimentBlocks}

## Competitor analysis

| Competitor | Domain | Positioning | What they make easier | Pattern to adapt |
|---|---|---|---|---|
| A | a.com | X | Y | Z |
| B | b.com | X | Y | Z |
| C | c.com | X | Y | Z |

## Technical checks

| Check | Status | Detail |
|---|---|---|
${technicalRows}
`;

test('hard gate passes a complete report with ten experiments and all pillars', () => {
  const result = evaluateReportMarkdown(completeReport, { slug: 'demo', artifactRoot: 'artifacts/demo' });
  assert.equal(result.hardGatePassed, true);
  assert.equal(result.summary.experimentCount, 10);
  assert.deepEqual(result.summary.missingPillars, []);
});

test('hard gate fails when pillar coverage and evidence are missing', () => {
  const broken = completeReport
    .replaceAll('**Pillar:** AOV', '**Pillar:** Conversion')
    .replaceAll('**Pillar:** Retention', '**Pillar:** Conversion')
    .replaceAll('**Pillar:** Acquisition', '**Pillar:** Conversion')
    .replaceAll('**Pillar:** Performance', '**Pillar:** Conversion')
    .replace('**Evidence:** artifacts/demo/screenshots/page-0.png', '**Evidence:** ');
  const result = evaluateReportMarkdown(broken, { slug: 'demo', artifactRoot: 'artifacts/demo' });
  assert.equal(result.hardGatePassed, false);
  assert.match(result.failures.map(f => f.code).join(','), /pillar_gap/);
  assert.match(result.failures.map(f => f.code).join(','), /missing_field/);
});

test('negative examples are built from recent eval history', () => {
  const lines = [
    JSON.stringify({ code: 'uncited_claim', detail: 'Experiment 2 has no evidence.' }),
    JSON.stringify({ code: 'generic_experiment', detail: 'Improve CTA is too generic.' })
  ];
  const text = buildNegativeExamples(lines.join('\n'));
  assert.match(text, /Do Not Do/);
  assert.match(text, /uncited_claim/);
  assert.match(text, /Improve CTA/);
});


test('negative examples keep the latest failure per code within the prompt window', () => {
  const lines = [
    JSON.stringify({ code: 'uncited_claim', detail: 'Old uncited evidence.' }),
    JSON.stringify({ code: 'pillar_gap', detail: 'Missing Acquisition.' }),
    JSON.stringify({ code: 'uncited_claim', detail: 'Newest uncited evidence.' }),
    JSON.stringify({ code: 'technical_checks_count', detail: 'Only 8 checks.' }),
    JSON.stringify({ code: 'pillar_gap', detail: 'Missing Performance.' })
  ];
  const text = buildNegativeExamples(lines.join('\n'), 5);
  assert.match(text, /Newest uncited evidence/);
  assert.doesNotMatch(text, /Old uncited evidence/);
  assert.match(text, /Missing Performance/);
  assert.doesNotMatch(text, /Missing Acquisition/);
  assert.match(text, /Only 8 checks/);
});
