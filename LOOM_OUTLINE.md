# Loom Walkthrough Script

Target length: 5 minutes.

## 0:00-0:35 - Framing

I treated this as a reliability problem for an autonomous audit agent, not as a report-generation task. Qosmic's real workflow is URL to audit, audit to experiment, experiment to safe rollout, and rollout to measured lift. So the question I optimized for was: how do we let coding agents produce CRO audits quickly without losing evidence discipline, quality control, or the ability to improve over time?

Screen: `README.md`, top section.

What to notice: this is framed around agent reliability and founding-engineer tradeoffs, not only implementation volume.

## 0:35-1:35 - Runtime Harness

The runtime is intentionally thin. `crawl.mjs` takes one Shopify URL and writes an artifact bundle: `manifest.json`, screenshots, page text, `technical_checks.json`, and `surface_insights.json`.

The key design is a lightweight System 1 / System 2 split. System 1 is deterministic code that captures evidence and checks objective storefront facts. System 2 is the LLM or coding agent that reasons over those facts to produce the CRO audit.

I added `surface_insights.json` as a WALT-lite Shopify tool layer. Instead of forcing the model to infer everything from raw text, the harness exposes product-page, cart, navigation, trust, AOV, subscription, bundle, and image signals as structured evidence.

Screen: `artifacts/gingerpeople/` and `artifacts/zenrojas/`.

What to notice: the model is not asked to guess SSL, cart reachability, blocked pages, or basic storefront signals.

Production anti-bot note: in this prototype I intentionally record Cloudflare/HTTP 403 as evidence and do not brute-force protected paths. In production I would separate public catalog/high-intent capture from sensitive checkout or account flows. Public, non-transactional PDPs and collections can use managed proxy rotation or crawl reliability vendors such as Bright Data or Crawlbase to improve capture rate, while transactional flows stay guest-only, read-only, approval-gated, and never receive personal data.

## 1:35-2:30 - Audit Output

The report output follows the Qosmic contract: executive summary, exactly 10 experiments, all five pillars, competitor analysis, and technical checks. Each experiment has an affected surface, URL, evidence, hypothesis, primary change, KPI, decision rule, expected lift, and confidence.

The important part is that these are experiment-ready recommendations, not generic CRO advice. The report is designed to be a handoff toward a controlled test: what changes, where it changes, why it should work, what metric decides success, and when to kill it.

Screen: `sample_output/gingerpeople_audit.md` or `sample_output/zenrojas_audit.md`.

What to notice: the output shape maps to Qosmic's audit to experiment to measurement product loop.

## 2:30-3:35 - Eval Loop

The eval system has two layers. First, deterministic hard gates reject reports that violate the contract: missing sections, wrong experiment count, missing fields, missing evidence, missing pillar coverage, weak competitor table, or missing technical checks.

Only after that should a rubric or LLM judge run. I included `evals/rubric.md` as the optional production judge contract, but kept the take-home implementation local and deterministic.

Failures are appended to `evals/history/failures.jsonl`. The next prompt generation keeps only the latest sample per failure code inside a small prompt window, then injects those failures as negative examples: do not make uncited claims, do not fabricate speed scores, do not omit decision rules, and do not treat blocked pages as if they loaded cleanly.

Screen: `scripts/eval_lib.mjs`, `evals/rubric.md`, `evals/history/failures.jsonl`, `artifacts/<slug>/audit_prompt.txt`.

What to notice: this is the self-improvement loop. The agent does not just generate; it gets constrained by prior failure modes.

## 3:35-4:25 - Production Path

In month one, I would keep humans in the loop only for narrow labels: incorrect evidence, weak hypothesis, wrong KPI, competitor mismatch, risky implementation, or missing measurement plan. Each label becomes either a regression fixture, a hard-gate rule, a rubric update, or a negative few-shot.

In months two and three, the system should learn from actual merchant traces: crawl artifacts, generated report, human edits, shipped experiment, guardrail result, and measured lift. At that point the eval loop can start prioritizing recommendations that are not only well-formed, but historically likely to win.

Screen: `EVAL_LOOP.md`.

What to notice: the long-term target is smaller human review surface and stronger outcome feedback, not just prettier reports.

## 4:25-5:00 - Reflection

One decision I would reverse: I would add a normalized `findings.json` evidence graph between crawl and report generation. That would give generation, eval, and future experiment launch a shared source of truth.

One dimension I did not measure: actual merchant outcome lift after experiments ship. This harness evaluates audit quality and evidence discipline; production Qosmic should eventually evaluate whether the recommended experiments win under controlled traffic and guardrails.

Anti-bot reflection to say if asked: I would not treat anti-bot handling as a generic bypass problem. For Qosmic, the right boundary is business-safe capture: improve coverage for public revenue surfaces, but keep checkout, account, and form flows conservative and explicitly permissioned.

Screen: `LOOM_OUTLINE.md` or return to architecture diagram in `README.md`.

Closing line: the core idea is simple - keep the runtime thin, make evidence explicit, make eval strict, and let failure history improve the next agent run.
