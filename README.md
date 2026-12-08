# LaunchLoop · Campaign Decision Intelligence

**Plan → simulate → execute → measure → decide.**

LaunchLoop is an AI-assisted marketing campaign engine originally developed as a university team prototype in 2026. This recovery and enhancement preserves the original React campaign workflow while introducing a deterministic, evidence-aware Decision Lab. It is a portfolio prototype, not a production advertising platform.

## What you can do

- Create a company profile, campaign brief, strategy draft, calendar, tasks and notes; revisit saved campaigns, team workspace and knowledge center.
- Run the optional AI strategy/evaluation service or use built-in local draft templates without credentials.
- Import or edit assumptions for each channel × market, then optimize a fixed budget with minimum/maximum spend constraints, saturation and configurable downside preference.
- Compare feasible equal-spend and optimized plans across downside, central and upside scenarios. Save and export decision snapshots containing provenance, rationale and approval status.
- Link an A/B experiment to a saved decision, freeze a sample-size plan, enter aggregate conversion counts, calculate a Newcombe 95% score interval, and require design and evidence checks before a human scale review. Export the evidence record.

## Run locally (Windows / macOS / Linux)

Requires Node.js 22+ and npm. Unzip, open a terminal in the folder containing `package.json`, then:

```sh
npm install
npm test
npm run dev
```

Open the URL printed by Vite (normally `http://127.0.0.1:5173`). Complete onboarding and select **Decision Lab** in the top navigation. Everything except external AI works without a key. The app stores campaign and decision data in the browser's localStorage; use exports for decision backup. Use localhost or HTTPS for browser cryptographic IDs.

Optional AI: copy `.env.example` to `.env`, enter your own Anthropic API key and a model ID supported by your account. Run `npm run api` in a second terminal. The local server sends the supplied campaign prompt to Anthropic; do not include sensitive or proprietary data unless authorized. The key never goes in frontend code. With no configured server, the app falls back to templates. The optional API is local-only and must not be exposed as a public service without authentication, quotas and monitoring.

```sh
npm run build
npm run preview
```

The static build can be deployed to GitHub Pages (using `dist/`) in template-only mode. The optional API requires a separately configured server and is not hosted by GitHub Pages. CI runs unit tests and build on pushes/PRs.

## Reproducible walkthrough

1. Open Decision Lab. Load `examples/assumptions.csv` or use the built-in synthetic assumptions; budget $10,000, risk weight 50%.
2. The deterministic example produces 538.47 central modeled conversions at equal spend and 548.63 optimized (+1.89%); downside moves from 377.09 to 379.77 (+0.71%). This is a **modeled illustration only**, not realized marketing uplift.
3. Change risk preference, market assumptions and limits. An infeasible budget is rejected. Save a decision with a rationale and export it.
4. Freeze a test plan with expected conversion 5% and minimum meaningful absolute lift 1 percentage point. Approximate sample size is 8,158 per arm. Enter actual aggregate test results when available, confirm design checks only if true, and export the evidence record.

## Architecture

```mermaid
flowchart LR
 A[Campaign brief] --> B[Legacy planning workflow]
 B --> C[Calendar and execution]
 A --> D[Decision Lab]
 E[Explicit channel / market assumptions] --> D
 D --> F[Constrained scenario optimizer]
 F --> G[Human decision snapshot]
 G --> H[Fixed-horizon experiment]
 H --> I[Evidence gate and export]
 B -. optional draft requests .-> J[Local API proxy]
 J -.-> K[Anthropic API]
```

| Path | Purpose |
|---|---|
| `src/LaunchLoop.jsx` | Restored, adapted original campaign application |
| `src/DecisionLab.jsx` | New interactive decision and experiment workspace |
| `src/decision-engine.mjs` | Pure optimization and statistical functions |
| `server/index.mjs` | Optional local AI proxy |
| `tests/` | Dependency-free Node unit tests |
| `examples/` | Synthetic input and deterministic output |
| `docs/` | Methodology, recovery provenance, roadmap, validation |

## Model and evidence boundaries

The original embedded aggregate values were recovered, but the source records and provenance were not available. Legacy forecast ranges, historical claims, notifications, team items and evaluator scores are demo artifacts, not validated observations. New assumptions are explicitly synthetic by default. The optimizer solves a separable concave response model in whole dollars; it does not fit MMM, infer causal incrementality, deduplicate audiences, forecast FX, or model interactions/carryover. Scenario bounds are sensitivity cases, not calibrated prediction intervals. Experiment evidence depends on independent randomized assignment, consistent definitions, predeclared horizon and truthful user inputs; the application does not verify these conditions. No live ad connectors, automatic ad publishing, remote multi-user sync, production RBAC or tamper-proof audit trail are implemented.

## Original work and recovery

Original course team project, 2026. The recovered source is the June 4 version (two byte-identical uploaded copies). This edition is a post-project enhancement; distinguish original team contributions from later enhancements when presenting it. See `docs/RECOVERY.md` for provenance and `docs/METHODOLOGY.md` for technical details. No new license is asserted for the original team source; confirm publication rights with collaborators before public redistribution.
