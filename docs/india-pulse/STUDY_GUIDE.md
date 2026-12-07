# India Pulse study guide

## Explain it in 30 seconds

“India Pulse is a static data dashboard built from NPCI's published UPI monthly table. It makes the latest volume, value and bank count visible, draws a proportional bar chart, and labels exactly what the data cannot prove.”

## Explain it technically

“The page keeps a small source-attributed array in JavaScript. The latest row drives the summary cards. The chart scales each volume against the maximum row, and the browser calculates the month-over-month change. HTML provides semantic sections and an accessible chart label. CSS keeps the page responsive without a framework.”

## Learn before claiming

- What NPCI means by volume, value and banks live on UPI.
- Why a transaction total is not the same thing as active users or revenue.
- How the chart height is normalized by the maximum value.
- Why a static snapshot is different from a live data pipeline.
- How to update the dataset while preserving the source date.

## Interview questions

**Why static data?** It keeps the first version reproducible and free while the source contract and data limitations remain visible.

**What would you improve?** Add a tested collector, historical snapshots, validation for units and source changes, and a comparison view.

**What can go wrong?** The upstream table can change format, a copied value can be mistyped, or a reader can infer causality from descriptive totals.

## Exercises

1. Change the latest month and predict the insight sentence before refreshing.
2. Add a ninth month and verify the chart rescales.
3. Replace a value with an invalid string and design a validation check.

AI assistance was used for implementation and documentation. Personal understanding still requires Amal to complete the exercises and explain the limits in his own words.