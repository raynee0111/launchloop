# Technical methodology and differentiation

## Optimization

For row i, spend x, half-saturation h and ceiling C: f(x)=Cx/(h+x). Downside and upside scenarios multiply this response by user-specified factors. Maximize sum_i [(1-r)+r*d_i] f_i(x_i), with risk preference r ∈ [0,1], downside multiplier d_i, integer USD spend, row bounds and exact total budget. Each weighted curve is increasing and concave (or identically zero), so allocating each successive dollar to the highest feasible marginal gain is globally optimal for the stated separable discrete model. Equal-spend baseline starts at minimums then adds each dollar to the least-funded feasible row. This is not necessarily a real historical allocation. Ties use input row order. Runtime O(rows × budget), with 30 rows and $100k limit.

The assumptions CSV is deliberately simple: comma-separated unquoted fields, exactly eight columns, no commas within labels. Currency is normalized to USD externally. A channel/market combination must be unique. No customer identifiers are needed. The output is modeled conversions, which are additive by assumption; this may fail for overlapping attribution or correlated channels. Downside/central/upside are not quantiles. Do not call modeled lift causal, measured, or validated. In actual practice, fit and calibrate curves with experiments and real spend/KPI histories, evaluate holdouts, and model shared attribution effects.

## Experiment statistics

A normal approximation provides equal-arm sample size for two independent proportions (two-sided alpha=.05, 80% power to detect a specified absolute difference against zero). The plan records expected baseline, minimum lift, sample requirement and linked decision ID. Observed rate difference is treatment minus control; its 95% interval uses Newcombe's method based on separate Wilson score intervals (no continuity correction). Eligible for human scale review requires a registered plan, sufficient sample per arm, self-attested randomization and completed fixed horizon, and lower bound at or above the prespecified meaningful lift. The sample-size approximation is powered for detection versus zero, not for clearing the stricter scale gate; power for that gate depends on the true lift above the threshold. The plan is session-local; export the record to preserve it. No real traffic routing, fraud detection, cluster correction, SRM testing, sequential methods, or multiplicity correction is included. Use a real experimental platform for assignment and measurement.

## Differentiation hypothesis (not a superiority claim)

Google Meridian and Meta Robyn already implement mature marketing mix modeling and budget optimization; Adobe already offers planning, forecasting and marketing analytics. LaunchLoop's prototype focuses instead on an approachable campaign workspace that connects assumptions, constraint-based scenarios, human decisions, and statistical evidence in a single local workflow. It does not outperform those platforms on accuracy or breadth by any validated benchmark.

References:
- Google Meridian, budget optimization scenarios: https://developers.google.com/meridian/docs/user-guide/budget-optimization-scenarios
- Meta Robyn, key features: https://facebookexperimental.github.io/Robyn/docs/features/
- Adobe Marketing Campaign Analytics: https://business.adobe.com/products/adobe-analytics/marketing-campaign-analytics/planning-and-forecasting.html
- Newcombe RG (1998), Interval estimation for the difference between independent proportions: comparison of eleven methods. Stat Med 17:873–890.

## Next research milestones (not implemented)

1. Consent-based ad API ingestion, normalized event schema, connector contract tests and data quality checks.
2. Fit hierarchical response curves with seasonality, adstock, geo-level variation, experiment calibration, cross-validation and uncertainty intervals; benchmark against equal spend and established MMM tools on identical data.
3. Pre-registered experiments with independent assignment, sample ratio mismatch detection, multiple testing adjustment and power for a meaningful-effect gate.
4. Authenticated RBAC, append-only server-side decisions, secure remote synchronization and data retention controls.
5. Measure cost per incremental conversion, decision cycle time, forecast error, confidence calibration, and experiment win rate before making any superiority claims.
