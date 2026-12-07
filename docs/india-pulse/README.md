# India Pulse

India Pulse is a static observatory for monthly UPI activity. It reproduces eight rows from NPCI's FY 2026–27 monthly statistics table, then calculates the latest-month summary and month-over-month volume change in the browser.

## Run

Serve the repository's `docs` directory with `python -m http.server 8000 --directory docs`, then open `/india-pulse/`.

## Evidence and limits

Source checked 7 December 2026: [NPCI UPI monthly statistics](https://www.npci.org.in/product/upi/product-statistics?financialYear=2026-27). November 2026 reports 24,715.00 million transactions, ₹31,12,916.56 crore and 762 banks live on UPI. These are reported system totals. They do not measure individual users, profitability, market share or causal impact. The table is copied into a small static dataset so the demo remains free and reproducible.

AI-assisted implementation. The data, source date and limitations are visible for review. A future collector should fetch the official table and preserve dated snapshots before claiming continuous updates.