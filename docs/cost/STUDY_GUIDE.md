# Understand Margin Bench

A token is the unit an AI provider counts when charging for text. Input tokens are the prompt and context. Output tokens are the generated reply. Some providers discount repeated input that meets their cache requirements. The cache slider represents the **share of billable input tokens** receiving a discount.

## Reconstruct the default example

1. One seat sends 800 requests per month. Each uses 2,400 input tokens. Total input is 1.92 million tokens.
2. At 25% cached, 1.44 million are regular and 0.48 million are cached. Cost is 1.44 × $0.40 + 0.48 × $0.10 = $0.624.
3. Outputs total 0.48 million tokens at $1.60 per million = $0.768. Inference per seat is $1.392.
4. Selling a seat for $9 leaves $7.608 to cover fixed costs. At 100 seats with $250 fixed costs, balance is $510.80.
5. The smallest viable whole subscriber count is ceiling(250 / 7.608) = 33. If contribution is zero or negative and fixed costs are positive, the model returns null. The interface translates this into “Unreachable.”

## Trace an edit

Serve the folder as described in the README. Open browser developer tools. Put a breakpoint at the start of render in app.mjs, then edit the monthly price. Inspect the raw DOM input, the numeric value and the object returned by calculate in model.mjs. The model never reads the page. Clearing a required input clears the results so an earlier scenario cannot masquerade as the current one.

## Interview practice

- **Why separate model and controller?** The model accepts ordinary numbers, so tests can exercise pricing rules without a browser. The controller deals with incomplete input while someone types.
- **Why does doubling requests leave revenue unchanged?** The current subscription charges per seat. A usage-priced business would require a separate revenue function.
- **Why do two rounded ledger lines sometimes disagree by a cent?** The model computes from unrounded values and rounds each displayed result. Reconciliation-grade billing requires provider rounding rules and exact decimal arithmetic.
- **What does this omit?** Demand changes, output-quality tradeoffs and the distribution of customer usage. Two customers can have the same mean and very different peak capacity needs.

## No-notes exercises

1. Predict the operating balance if every input token were cached. Check by moving the cache share to 100%. Expected: $554.
2. Explain a business reason why the cheapest model could cost more per completed task. Which new input would measure this?
3. In a local branch add a 3× sensitivity row. Calculate the expected monthly balance ($232.40), then check it in the browser.
4. Add a per-seat payment fee. Decide which figures change before touching the code, and add a model test with a hand-derived answer.
