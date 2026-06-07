# Project Instructions

## Project Purpose

This repository is a Qosmic founding engineer take-home. Its purpose is to build a thin runtime harness that lets a coding agent act as a Qosmic Shopify storefront audit agent, plus a stronger eval system that scores audit quality and can evolve toward autonomous self-improvement.

The strategic goal is not to build a full production crawler, SaaS app, Shopify app, trained model, or polished UI. The goal is to show good agent-harness taste under a 4-hour target / 5-hour hard ceiling: evidence-first crawl, useful CRO reasoning, structured report writing, and a generalizable eval loop.

## Current Stories / Issues

- Build a runtime harness that accepts one Shopify storefront URL and produces one audit report.
- Run the same harness on:
  - `gingerpeople.com` as the calibration target.
  - `zenrojas.com` as the generalization target.
- Produce sample reports under `sample_output/`.
- Build an eval system that scores reports for stores it has not seen before.
- Write `EVAL_LOOP.md` explaining how the eval system becomes autonomous and self-learning over 1-3 months.
- Write `AGENT_LOG.md` with time spent, prompts used, what agents drove, and where the human took the wheel.
- Write `WORKFLOWS.md` explaining day-to-day coding-agent workflow, delegation patterns, custom skills/commands/MCP use, and human review boundaries.
- Prepare a 3-5 minute Loom walkthrough covering the harness, eval loop, one decision to reverse, and one important unmeasured dimension.

## Acceptance Criteria

A submission is complete only if all P0 criteria are met:

- The runtime harness accepts a single Shopify storefront URL with no manual store-specific config.
- The same harness runs end-to-end for both `gingerpeople.com` and `zenrojas.com`.
- `sample_output/` contains one audit report for each test store.
- Each audit report contains exactly these sections:
  - Executive summary.
  - 10 proposed experiments.
  - Competitor analysis.
  - Technical checks.
- The executive summary is 2-3 paragraphs of prose identifying the highest-level revenue leaks.
- Each report has 10 proposed experiments spanning all five pillars:
  - Conversion.
  - AOV.
  - Retention.
  - Acquisition.
  - Performance.
- Every experiment includes:
  - Title and `exp-id`.
  - Pillar.
  - Affected surface and URL.
  - Evidence citation as a screenshot path or URL.
  - Hypothesis.
  - Primary change.
  - Primary KPI.
  - Decision rule.
  - Expected lift range.
  - Confidence percentage.
- Every material claim is grounded in a captured artifact, screenshot path, or inspected URL. Do not speculate without evidence.
- Competitor analysis compares 3-4 competitors on positioning, what they make easier, and patterns to adapt.
- Technical checks include roughly 15 storefront checks with `Pass`, `Warn`, or `Fail` and a one-line detail.
- The eval system can score unknown-store audit reports, not only the calibration target.
- `EVAL_LOOP.md` is no more than one page and explains the path to autonomous, self-learning evals.
- `WORKFLOWS.md` is no more than one page.
- Total self-reported time in `AGENT_LOG.md` must remain under the 5-hour hard ceiling.

Strong submissions also show:

- A thin runtime harness with a clear `Crawl -> Reason -> Write -> Eval` boundary.
- Deterministic eval gates plus rubric scoring and failure taxonomy.
- No Ginger People-specific shortcuts.
- Clear artifact paths and reproducible evidence references.
- Specific CRO experiments tied to actual surfaces, not generic advice.
- Explicit tradeoffs in the docs and Loom.

## Tech Stack

No fixed tech stack exists yet. Prefer a lightweight implementation that can be completed inside the timebox.

Recommended direction unless the repo later establishes another pattern:

- Markdown for generated audit reports.
- Local files for artifacts and screenshots.
- Python for small crawl/eval scripts if implementation code is needed.
- Playwright or browser automation for page capture if available.
- Deterministic checks for report structure, pillar coverage, required fields, evidence presence, and technical-check completeness.
- Optional LLM/coding-agent judgment for specificity, evidence quality, CRO usefulness, and self-critique.

Do not train a model for this take-home. Any "learning" should be expressed as eval-loop improvement: failure mining, rubric updates, regression cases, prompt/skill refinement, and later merchant-outcome calibration.

## Environment Policy

There is no canonical environment yet. Keep setup minimal and document any required command.

Network access is expected for storefront crawling and competitor inspection. If network access, browser automation, or a site blocks crawling, record the limitation in `AGENT_LOG.md`, cite the inspected URL, and degrade gracefully rather than fabricating evidence.

Do not enter real checkout personal information, do not submit forms, and do not make changes to any merchant storefront.

## Key Paths

- `README.md` - assignment brief and source of truth for deliverables.
- `target_report.md` - calibration anchor for report quality and structure.
- `AGENTS.md` - project operating instructions for coding agents.
- `artifacts/` - captured screenshots, page text, crawl metadata, and technical-check evidence.
- `sample_output/` - final audit reports for required test stores.
- `evals/` - eval rubric, deterministic validators, score outputs, and failure taxonomy.
- `scripts/` - optional lightweight crawl, report, and eval commands.
- `AGENT_LOG.md` - self-reported time, prompts, agent delegation, and human interventions.
- `EVAL_LOOP.md` - autonomous/self-learning eval plan.
- `WORKFLOWS.md` - general coding-agent workflow outside this take-home.

## Commands

No commands are verified yet in this workspace.

If implementation adds commands, prefer this simple command shape and update this section with verified status:

- `python -m scripts.audit <store_url> --out sample_output/<store_slug>_audit.md`
  - Status: inferred target contract, unverified.
  - Purpose: crawl a Shopify storefront and produce an audit report.
- `python -m evals.score_report sample_output/<store_slug>_audit.md`
  - Status: inferred target contract, unverified.
  - Purpose: score one generated audit report.
- `python -m evals.score_all`
  - Status: inferred target contract, unverified.
  - Purpose: score all reports in `sample_output/`.

Do not claim a command is verified until it has run successfully in the current environment.

## Command Status

- No build, lint, test, crawl, or eval command has been verified yet.
- Any newly added command must be documented with its status: `verified`, `user-provided`, or `inferred/unverified`.
- Prefer exact commands over prose when updating `README.md`, `AGENT_LOG.md`, or Loom notes.

## Test / Lint / Build Policy

Before submission, run the strongest available local verification:

- Generate both required sample reports with the same harness.
- Run deterministic report validation on both reports.
- Run any rubric or judge-based eval on both reports if available.
- Manually inspect at least:
  - Evidence citations exist and point to real artifacts or URLs.
  - All five pillars are represented.
  - Technical checks are not silently skipped.
  - The `zenrojas.com` report is not copied from Ginger People assumptions.
- Record failed or skipped checks honestly in `AGENT_LOG.md`.

If full crawling is blocked, preserve partial artifacts and mark affected technical checks as `Warn`, not `Pass`.

## Commit / PR Checklist

Before creating the public repo or final zip, confirm:

- `sample_output/` includes reports for `gingerpeople.com` and `zenrojas.com`.
- Required docs exist: `AGENT_LOG.md`, `EVAL_LOOP.md`, `WORKFLOWS.md`.
- Eval files exist and explain both deterministic and rubric-based scoring.
- The runtime harness is documented well enough for a reviewer to run or understand.
- No screenshots, paths, or claims are fabricated.
- No secrets, API keys, browser profiles, cookies, or private data are committed.
- Time reported in `AGENT_LOG.md` is under 5 hours.
- The final submission includes a GitHub repo URL and Loom link.

## Dependency Policy

Keep dependencies minimal. Ask before adding heavy frameworks, paid APIs, hosted services, database services, or large browser/tooling dependencies.

Acceptable lightweight dependencies are those that directly serve crawling, markdown/report validation, or eval scoring and can be explained in the timebox.

Do not add training frameworks, model fine-tuning infrastructure, vector databases, hosted Supabase projects, or Shopify app infrastructure unless explicitly approved.

## Do Not Touch

- Do not modify real Shopify storefronts.
- Do not submit forms, enter checkout details, create accounts, or trigger purchases.
- Do not scrape private user data.
- Do not use credentials, cookies, browser profiles, or secrets.
- Do not hardcode Ginger People findings into the harness.
- Do not copy `target_report.md` as a generated output.
- Do not fabricate screenshot paths, speed scores, competitor facts, or technical checks.
- Do not spend the timebox building polished UI at the expense of eval quality.

## Project Conventions

Use the following architecture unless there is a strong reason to deviate:

1. Crawl
   - Inspect representative storefront surfaces.
   - Capture screenshot paths, page URLs, page text snippets, and lightweight metadata.
   - Prefer homepage, product page, collection page, cart, FAQ/Where To Buy/blog or similar content surfaces.

2. Reason
   - Identify revenue leaks across Conversion, AOV, Retention, Acquisition, and Performance.
   - Construct experiments only from captured artifacts.
   - Prefer specific, shippable changes over generic CRO advice.
   - Include explicit KPI and decision rule for every experiment.

3. Write
   - Produce the canonical report structure from the assignment.
   - Keep styling irrelevant; prioritize clarity, specificity, and evidence.

4. Eval
   - Apply deterministic validators first.
   - Apply rubric/judge scoring second if available.
   - Emit actionable failure reasons, not just a score.
   - Track failure categories that could become future regression tests.

Evidence rules:

- Every experiment needs a screenshot path or URL.
- Use `Warn` for checks that were not measured.
- Use `Fail` only for observed breakage.
- Do not infer lift precision beyond a reasonable range.
- Confidence should reflect evidence strength, not enthusiasm.

## Sensitive Data / Secrets

This project should not require secrets. If a tool requests an API key or login, stop and ask before proceeding.

Do not commit:

- API keys.
- Cookies.
- Browser profiles.
- Private screenshots.
- Customer data.
- Personal checkout data.
- Credentials.

## Codex Working Rules

- Treat the 4-hour target / 5-hour hard ceiling as a product constraint.
- Optimize for a thin runtime and strong eval loop.
- Keep artifacts and outputs easy to inspect.
- Log meaningful agent prompts and delegation decisions in `AGENT_LOG.md`.
- Be explicit about where the coding agent drove and where the human reviewed or corrected.
- Prefer small, understandable files over one large script.
- If scope pressure appears, cut runtime polish before cutting eval quality.
- If a claim cannot be cited, remove it or mark the underlying check as unmeasured.
- If implementation choices change, update the relevant docs rather than leaving stale instructions.
- Preserve the calibration report as a bar for quality, not as source text to copy.

## Current Unknowns

- Final implementation language and command names are not yet established.
- Browser automation availability has not been verified.
- Network access and storefront anti-bot behavior are unknown.
- The final artifact retention policy for screenshots is not yet decided.
- Whether the public repo should include all raw screenshots or only selected evidence screenshots is undecided.
- Loom recording and submission links are outside the repo and must be added at submission time.
