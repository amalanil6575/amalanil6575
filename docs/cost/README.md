# Margin Bench

An interactive unit-economics workbench for founders pricing an AI subscription. Enter a workload, choose a historical rate card or supply your own, then inspect monthly balance, per-seat inference expense, break-even and three usage scenarios.

## Try it

Use Python 3 to serve this directory with `python -m http.server 8080`. Open [the workbench](http://localhost:8080). Deployment needs only static hosting with JavaScript modules served as JavaScript. The model runs entirely on the device. Inputs stay in memory and reset on reload.

**Guided demonstration.** Start at 100 seats paying $9, 800 calls per seat, 2,400 input tokens and 600 output tokens per call. At the mini launch rates and a 25% cache share, inference is $139.20 per month. After $250 fixed costs, $510.80 remains. Double usage in the sensitivity table and read $371.60. Change monthly price to $1 to see break-even become unreachable.

## Design

The HTML shell provides a labeled form. The browser controller validates numeric constraints, reads assumptions, calls a pure model and renders a ledger and sensitivity table. The pure model holds the rate presets and arithmetic. CSS supplies a single-column view on small screens. There are no dependencies, third-party scripts, stored credentials or paid calls.

| Component | Responsibility |
|---|---|
| index.html, style.css | Responsive inputs, outputs and source attribution |
| app.mjs | Input validation, preset switching, reset and rendering |
| model.mjs | Deterministic scenario calculation |
| model.test.mjs | Independent numerical and edge-case regression tests |

Run `node --test model.test.mjs` with Node 20+. The tests cover the worked example, full caching, unreachable break-even, zero seats and invalid values.

## Data and scope

The source published 14 April 2025 gives these historical USD launch rates per million tokens. The source table was checked on 6 December 2026. A preset does not establish current model availability or contract pricing. [OpenAI announcement](https://openai.com/index/gpt-4-1/)

| Model | Input | Cached input | Output |
|---|---:|---:|---:|
| GPT-4.1 mini | 0.40 | 0.10 | 1.60 |
| GPT-4.1 nano | 0.10 | 0.025 | 0.40 |
| GPT-4.1 | 2.00 | 0.50 | 8.00 |

The balance includes only the costs entered. No quality, latency, usage distribution, taxes, churn, resale or throughput assumptions are inferred. Computation uses JavaScript numbers with presentation rounded to cents. Scenario inputs and chart values are illustrative.

## Development

Start with the [study guide](STUDY_GUIDE.md) and [product strategy](PRODUCT_STRATEGY.md). To contribute a rate card, include the primary source date, units and exact price columns, and verify the worked example before submitting a change. Next experiment: compare customer-provided anonymized aggregate monthly token counts with the prediction, with their permission. This AI-assisted prototype has not been personally verified by Amal.

![Margin Bench showing its assumptions and monthly ledger](preview.webp)
