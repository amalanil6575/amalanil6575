# Amal Nedumbilikudi Anilkumar

**AMAL.OS · Computer Science Engineering student · Kerala, India**

One question behind PhotoVault is simple: if two folders both contain 8,184 files, how would you know the backup worked? A photo can change by one byte and the count stays the same. That’s why the tool reads the files and compares their fingerprints. The catch is that it can only check the files that made it into the source folder in the first place.

| Project | A question you can investigate | Engineering to inspect |
| --- | --- | --- |
| [Margin Bench](docs/cost/) | How sensitive is an AI product’s cost to its usage assumptions? | Pricing inputs, reproducible calculations and scenario modeling |
| [Launch Ledger](docs/launch/) | Which projects appeared in a collected sample of Show HN submissions? | Public API ingestion, source attribution and freshness |
| [India Pulse](docs/india-pulse/) | What does official UPI data say about monthly payment activity? | Source attribution, units and honest interpretation |
| [PhotoVault](projects/photovault/) | Which files changed between a source folder and its backup? | Streaming SHA-256, relative paths and JSON manifests |
| [NetPulse](projects/netpulse/) | How consistently does an HTTP service return response headers? | Sequential sampling, median and p95 latency |

[![AMAL.OS portfolio and interactive cost experiment](assets/portfolio-preview.webp)](https://amal-os-engineering.robustpiano16.chatgpt.site/)

## A question from India Pulse

UPI volume fell from 25,466.70 million transactions in October 2026 to 24,715 million in November. Did activity slow down? October had 31 days and November had 30. Divide by the days in each month and the average actually rises from about 821.5 million to 823.8 million per day. Both readings are useful. The monthly total answers how many payments went through. The daily average helps compare months of different lengths. [Explore India Pulse](https://amal-os-engineering.robustpiano16.chatgpt.site/india-pulse/) · [Check the NPCI figures](https://www.npci.org.in/product/upi/product-statistics?financialYear=2026-27)

## Explore the workspace

[Open the interactive portfolio](https://amal-os-engineering.robustpiano16.chatgpt.site/) · [Margin Bench demo](https://amal-os-engineering.robustpiano16.chatgpt.site/cost/) · [Launch Ledger demo](https://amal-os-engineering.robustpiano16.chatgpt.site/launch/) · [India Pulse source](docs/india-pulse/)

Browse the [portfolio source](docs/) or serve the checkout locally with `python -m http.server 8000 --directory docs` and visit `http://localhost:8000`. Both flagship directories include a study guide, implementation and project documentation. The [project status](PROJECT_STATUS.md) records verification and remaining work.

The implementations and learning materials are AI-assisted. My interests include startup products, AI costs, public data and practical systems. The project documentation separates tool-assisted checks from my own hands-on exercises.

[GitHub repositories](https://github.com/amalanil6575?tab=repositories) · [Email me](mailto:amalanil6575@gmail.com)
