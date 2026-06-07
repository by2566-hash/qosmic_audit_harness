# Agent Log

## Time Report

- Goal/acceptance criteria and architecture: 0.5h
- Runtime harness, surface insights, compliance checks, and technical checks: 1.7h
- Prompt/generate path and audit skill: 0.5h
- Eval hard gate, failure memory, optional judge rubric, and tests: 1.1h
- Sample reports, docs, and verification: 1.0h
- Total: 4.8h

## Prompts / Instructions Used

Primary implementation prompt:

> Build a timeboxed Shopify CRO audit-agent harness with browser-like artifact capture, automated technical checks, structured report prompting, and a two-stage eval loop. Prioritize Qosmic-native output quality and self-improvement architecture over heavy infrastructure.

Report-generation prompt shape:

> Given a single Shopify storefront artifact bundle, write one audit report with exactly: 2-3 paragraph executive summary, 10 proposed experiments across Conversion/AOV/Retention/Acquisition/Performance, competitor table, and technical checks table. Cite screenshot paths or URLs for every claim. Use `technical_checks.json` as the only source for technical statuses.

Eval prompt / contract:

> Reject reports before rubric scoring if they miss schema, section, experiment-count, pillar coverage, field, evidence, competitor, or technical-check requirements. Persist failures and inject recent failure patterns into the next generation prompt as negative examples.

## Where The Agent Drove

- Scaffolding Node scripts and tests.
- Implementing bounded Playwright crawl, artifact writes, manifest, surface-insight, and technical-check JSON.
- Drafting prompt assembly and optional Gemini generation path.
- Building deterministic eval checks and eval-result files.
- Drafting sample markdown reports from captured artifacts.

## Where I Took The Wheel

- Chose a thin runtime plus strong eval loop because the brief weights self-improving evals most heavily.
- Kept anti-bot behavior transparent: normal browser settings, retry/timeout, no Cloudflare circumvention.
- Required technical checks to be code-generated before model writing to reduce hallucinated SSL/speed/cart claims.
- Added WALT-lite Shopify primitives so PDP/cart/navigation/trust/AOV evidence is structured before LLM reasoning.
- Tuned the sample reports to avoid Ginger People-specific shortcuts and keep Zen Rojas generalization separate.
- Final reviewed hard-gate results, artifact citations, pillar coverage, and residual risks.

## Residual Risk

- The crawler is intentionally bounded and may miss deeper pages or dynamic content.
- Page speed is marked `Warn` because this timebox does not run Lighthouse.
- Competitor selection is still model/human-assisted and should later be grounded through search or merchant/category metadata.
- The rubric scorer is lightweight; a production version should use calibrated examples and merchant outcome feedback.
