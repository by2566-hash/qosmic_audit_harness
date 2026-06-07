# Qosmic Shopify CRO Audit Harness

I treated this take-home as a reliability problem for an autonomous audit agent, not as a report-generation demo. Qosmic's product promise is: paste a Shopify URL, find revenue leaks, turn them into experiment-ready fixes, launch safely, and measure lift. This repo focuses on the harness that keeps that agent grounded, reviewable, and capable of improving over time.

The core tradeoff is intentional: a thin runtime, strict evidence discipline, and a stronger eval/self-improvement loop. In a four-hour build, that is the highest-signal slice of the founding-engineer problem.

## What This Shows

- Agent harness design: a coding agent can use the artifacts and prompt contract to behave like Qosmic's runtime audit agent.
- Evidence-first engineering: model reasoning is grounded in screenshots, captured page text, structured storefront signals, and code-generated technical checks.
- CRO experiment thinking: outputs are not generic recommendations; they are experiment-ready with affected surface, hypothesis, KPI, decision rule, expected lift, and confidence.
- Eval-first judgment: hard gates reject broken reports before any subjective rubric or LLM judge runs.
- Self-improvement architecture: eval failures become future prompt constraints through negative few-shot injection.
- Safety boundaries: the crawler is public, guest-only, read-only, and does not attempt checkout submission, form submission, account login, personal data entry, or anti-bot circumvention.

## How To Review

1. Read the two sample audits:
   - `sample_output/gingerpeople_audit.md`
   - `sample_output/zenrojas_audit.md`
2. Inspect the evidence bundles:
   - `artifacts/gingerpeople/manifest.json`
   - `artifacts/gingerpeople/technical_checks.json`
   - `artifacts/gingerpeople/surface_insights.json`
   - same structure under `artifacts/zenrojas/`
3. Read the eval loop:
   - `EVAL_LOOP.md`
   - `scripts/eval_lib.mjs`
   - `evals/rubric.md`
4. Check how I used agents and scoped the work:
   - `AGENT_LOG.md`
   - `WORKFLOWS.md`
   - `LOOM_OUTLINE.md`

## Architecture

```mermaid
flowchart TD
  URL["Shopify storefront URL"] --> CRAWL["scripts/crawl.mjs<br/>System 1 evidence capture"]

  CRAWL --> MANIFEST["manifest.json<br/>crawl policy + page inventory"]
  CRAWL --> TECH["technical_checks.json<br/>deterministic storefront checks"]
  CRAWL --> SURFACE["surface_insights.json<br/>Shopify audit primitives"]
  CRAWL --> SHOTS["screenshots + page text<br/>visual and textual evidence"]

  MANIFEST --> PROMPT["scripts/prompt.mjs<br/>agent runtime contract"]
  TECH --> PROMPT
  SURFACE --> PROMPT
  SHOTS --> PROMPT

  PROMPT --> GEN["scripts/generate.mjs<br/>optional GEMINI_API_KEY"]
  GEN --> REPORT["sample_output/*_audit.md<br/>Qosmic-style audit report"]
  PROMPT --> MANUAL["manual agent path<br/>Codex / Claude / Gemini"]
  MANUAL --> REPORT

  REPORT --> EVAL["scripts/eval.mjs<br/>hard gate then rubric"]
  EVAL --> RESULTS["evals/results/*<br/>score + failure summary"]
  EVAL --> FAILURES["evals/history/failures.jsonl<br/>latest sample per failure code"]
  FAILURES --> PROMPT
```

The harness follows a lightweight System 1 / System 2 split:

- System 1: deterministic code collects truth - page artifacts, screenshots, `technical_checks.json`, and `surface_insights.json`.
- System 2: the LLM/coding agent reasons over that truth - executive summary, CRO hypotheses, experiments, competitor interpretation, and final writing.

`surface_insights.json` is a WALT-lite Shopify tool layer. Instead of forcing the model to infer everything from raw page text, the crawler exposes reusable audit primitives: PDP signals, cart reachability, navigation, trust signals, AOV signals, subscription/bundle signals, and image evidence.

## Setup

```bash
npm install
npx playwright install chromium
```

`GEMINI_API_KEY` is optional. Without it, `npm run generate` prints a manual generation path and points to `artifacts/<slug>/audit_prompt.txt`.

## Commands

```bash
npm run crawl -- https://gingerpeople.com gingerpeople
npm run crawl -- https://zenrojas.com zenrojas

npm run prompt -- gingerpeople
npm run prompt -- zenrojas

npm run generate -- gingerpeople   # optional if GEMINI_API_KEY exists
npm run generate -- zenrojas       # optional if GEMINI_API_KEY exists

npm run eval -- sample_output/gingerpeople_audit.md gingerpeople
npm run eval -- sample_output/zenrojas_audit.md zenrojas
npm run eval:all
npm test
```

## Runtime Notes

The crawler uses Playwright with a normal browser user-agent, desktop/mobile viewports, bounded timeouts, and graceful blocked-page handling. It does not attempt Cloudflare or anti-bot circumvention. If a page is blocked, the blocked URL, status, screenshot if available, and downstream `Warn` checks become evidence instead of being hidden.

Technical checks are code-generated first and then consumed by the writer. This keeps SSL, redirect, robots, sitemap, agent permission manifests, crawl safety policy, cart, meta, structured data, favicon, mobile capture, broken-link sample, image signals, privacy/cookie link, and checkout/cart reachability grounded in observed data.

## Eval Notes

Stage 1 is a hard gate. It checks required sections, executive-summary length, exactly 10 experiments, all required experiment fields, evidence citations, five-pillar coverage, competitor rows, technical-check rows, and Pass/Warn/Fail statuses. If hard gates fail, the evaluator exits before expensive rubric judgment.

Stage 2 is a lightweight rubric score for specificity, evidence quality, and Qosmic fit. `evals/rubric.md` documents the optional LLM-as-judge version of this rubric for a production path.

Failures are appended to `evals/history/failures.jsonl`. The next `npm run prompt -- <slug>` reads recent failures, keeps only the latest example per failure code within a small prompt window, and injects them into the audit prompt as a `Do Not Do` block. This keeps the prompt compact while reducing repeated errors without model training.

## Design Tradeoffs

I did not build a SaaS UI, train a model, install a Shopify app, mutate a storefront, or add a heavy crawler framework. Those are production concerns, but they are not the highest-signal slice of this brief. The useful founding-engineer signal here is whether the agent workflow is grounded, inspectable, safe, and able to improve.

The next production step would be to add a normalized `findings.json` evidence graph between crawl and report generation. That would let generation, eval, and experiment launch all consume the same structured representation.

## Submission Docs

- `AGENT_LOG.md` - time, prompts, and where the agent drove vs. where I took the wheel.
- `EVAL_LOOP.md` - autonomous/self-learning eval loop plan.
- `WORKFLOWS.md` - my day-to-day coding-agent workflow.
- `LOOM_OUTLINE.md` - 5-minute walkthrough script.
