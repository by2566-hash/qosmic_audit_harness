#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { buildNegativeExamples } from './eval_lib.mjs';

const [, , slugArg] = process.argv;
if (!slugArg) {
  console.error('Usage: npm run prompt -- <slug>');
  process.exit(1);
}
const root = process.cwd();
const slug = slugArg;
const artifactDir = path.join(root, 'artifacts', slug);
const manifestPath = path.join(artifactDir, 'manifest.json');
const checksPath = path.join(artifactDir, 'technical_checks.json');
const surfaceInsightsPath = path.join(artifactDir, 'surface_insights.json');
if (!fs.existsSync(manifestPath)) throw new Error(`Missing manifest: ${manifestPath}`);
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const checks = fs.existsSync(checksPath) ? JSON.parse(fs.readFileSync(checksPath, 'utf8')) : [];
const surfaceInsights = fs.existsSync(surfaceInsightsPath) ? JSON.parse(fs.readFileSync(surfaceInsightsPath, 'utf8')) : null;
const historyPath = path.join(root, 'evals', 'history', 'failures.jsonl');
const historyText = fs.existsSync(historyPath) ? fs.readFileSync(historyPath, 'utf8') : '';
const negativeExamples = buildNegativeExamples(historyText);

const pageSummaries = manifest.pages.map((page, index) => `### Artifact ${index + 1}: ${page.surface} / ${page.viewport}
URL: ${page.url}
Final URL: ${page.finalUrl}
Status: ${page.status || 'unknown'}${page.blocked ? ' (blocked/challenged)' : ''}
Screenshot: ${page.screenshotPath}
Text: ${page.textPath}
Title: ${page.title || 'n/a'}
Meta: ${page.metaDescription || 'n/a'}
Visible text summary: ${page.textSummary || 'n/a'}
`).join('\n');

const technicalTable = checks.map(c => `- ${c.check}: ${c.status} — ${c.detail}`).join('\n');
const surfaceInsightText = surfaceInsights
  ? JSON.stringify({ summary: surfaceInsights.summary, pages: surfaceInsights.pages }, null, 2).slice(0, 14000)
  : 'No surface_insights.json available.';

const prompt = `You are the Qosmic runtime audit agent for Shopify/eCommerce storefront CRO.

Input store: ${manifest.normalizedUrl}
Artifact root: artifacts/${slug}

Mission:
Write one Markdown audit report at the quality bar of target_report.md. Use ONLY the captured artifacts, surface insights, technical checks, and inspected URLs below. Do not invent facts, screenshot paths, speed scores, checkout behavior, reviews, prices, or competitor claims.

Required output sections exactly:
1. ## Executive summary — 2-3 paragraphs of prose.
2. ## Proposed experiments — exactly 10 experiments. Each experiment must be formatted as:
   ### exp-<12 lowercase hex chars> — <title>
   **Pillar:** Conversion / AOV / Retention / Acquisition / Performance
   **Affected surface:** <surface>
   **URL:** <affected URL>
   **Evidence:** <screenshot path or URL>
   **Hypothesis:** <evidence-grounded hypothesis>
   **Primary change:** <control-to-variant change>
   **Primary KPI:** <metric>
   **Decision rule:** <ship/kill rule with guardrail>
   **Expected lift:** <range>
   **Confidence:** <percentage>
3. ## Competitor analysis — Markdown table comparing 3-4 competitors on positioning, what they make easier, and patterns to adapt.
4. ## Technical checks — Markdown table of roughly 15 checks with Pass/Warn/Fail and one-line details. Use the provided technical_checks.json evidence; mark unmeasured checks as Warn.

Coverage constraints:
- The 10 experiments must cover all five pillars: Conversion, AOV, Retention, Acquisition, Performance.
- Every experiment must cite a captured screenshot path or inspected URL.
- Prefer specific, shippable changes over generic advice.
- Treat structured surface insights as System 1 evidence; use LLM reasoning only for CRO interpretation and experiment design.
- Do not copy Ginger People-specific assumptions to other stores.

${negativeExamples}

Captured artifacts:
${pageSummaries}

Structured Shopify surface insights:
${surfaceInsightText}

Automated technical checks:
${technicalTable}

Now write the final audit report only. No preamble.`;

const outPath = path.join(artifactDir, 'audit_prompt.txt');
fs.writeFileSync(outPath, prompt);
console.log(`Wrote ${path.relative(root, outPath)}`);
