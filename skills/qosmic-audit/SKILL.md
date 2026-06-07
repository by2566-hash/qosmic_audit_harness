---
name: qosmic-audit
summary: Evidence-bound Shopify CRO audit agent for Qosmic take-home reports.
---

# Qosmic Audit Skill

Use this when generating an audit report from `artifacts/<slug>/audit_prompt.txt`.

Rules:

- Read the full prompt and artifact summaries before writing.
- Every claim must cite a screenshot path or inspected URL.
- Write exactly the four required report sections.
- Produce exactly 10 experiments and cover all five pillars.
- Use `surface_insights.json` as structured storefront evidence for PDP/cart/nav/trust/AOV signals.
- Use `technical_checks.json` as the source of truth for technical statuses.
- Mark unmeasured items as `Warn`; do not fabricate speed scores or checkout behavior.
- Prefer specific experiments with KPI, decision rule, expected lift range, and confidence.
- Avoid copying store-specific assumptions from `target_report.md`; use it as quality calibration only.
