# Optional LLM Judge Rubric

Run this only after deterministic hard gates pass. The judge receives the report, `manifest.json`, `surface_insights.json`, and `technical_checks.json`; it must not reward claims unsupported by those artifacts.

Score each dimension from 1-5:

| Dimension | 1 | 3 | 5 |
|---|---|---|---|
| Evidence discipline | Claims are uncited or contradicted | Most claims cite artifacts | Every meaningful claim ties to screenshot, URL, surface insight, or technical check |
| CRO usefulness | Generic advice | Plausible but broad experiments | Specific, shippable experiments with clear control/variant and KPI |
| Pillar balance | One-pillar audit | Covers pillars but shallow | All five pillars have distinct, relevant revenue logic |
| Competitor relevance | Random competitors | Some category fit | Competitors reveal concrete patterns the merchant can adapt |
| Generalization risk | Store-specific assumptions copied | Mostly store-aware | Clearly grounded in this store's artifacts and category |
| Qosmic fit | Static consultant report | Partially experiment-oriented | Agent-ready audit with decision rules, confidence, expected lift, and safe execution boundaries |

Return JSON:

```json
{
  "score": 0,
  "dimension_scores": {
    "evidence_discipline": 0,
    "cro_usefulness": 0,
    "pillar_balance": 0,
    "competitor_relevance": 0,
    "generalization_risk": 0,
    "qosmic_fit": 0
  },
  "errors": ["uncited_claim", "generic_experiment"],
  "top_fix": "One concrete fix to improve the next generation."
}
```
