# India Pulse study guide
## Demo: explain the missing day

Start with October and November. Monthly payments fell 2.95%, yet daily payments rose 0.28%. Holding October’s pace constant, one fewer day accounts for -821.51 million payments. November’s higher pace adds 69.81 million back. Their sum is -751.70 million. Try July and August: both have 31 days, so the calendar term is zero. These are accounting comparisons; monthly data alone cannot tell you why people paid more often. The current interface exposes the figures in a table and recalculates the comparison when either month changes.


## Explain it in 30 seconds

“India Pulse is a static data dashboard built from NPCI's published UPI monthly table. It makes the latest volume, value and bank count visible, draws a proportional bar chart, and labels exactly what the data cannot prove.”

## Explain it technically

“The page keeps a small source-attributed array in JavaScript. The latest row drives the summary cards. The browser calculates daily rates for two selected months and splits the observed change into calendar and pace components. HTML provides semantic sections and an accessible chart label. CSS keeps the page responsive without a framework.”

## Learn before claiming

- What NPCI means by volume, value and banks live on UPI.
- Why a transaction total is not the same thing as active users or revenue.
- Why a static snapshot is different from a live data pipeline.
- How to update the dataset while preserving the source date.

## Interview questions

**Why static data?** It keeps the first version reproducible and free while the source contract and data limitations remain visible.

**What would you improve?** Add a tested collector, historical snapshots, validation for units and source changes, and a comparison view.

**What can go wrong?** The upstream table can change format, a copied value can be mistyped, or a reader can infer causality from descriptive totals.

## Exercises

1. Change the latest month and predict the insight sentence before refreshing.
2. Compare two 30-day months and verify that the calendar component is zero.
3. Replace a value with an invalid string and design a validation check.

AI assistance was used for implementation and documentation. Personal understanding still requires Amal to complete the exercises and explain the limits in his own words.