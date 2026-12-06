# AMAL.OS baseline audit

Reviewed 6 December 2026. This audit describes the project before the portfolio changes. The authenticated GitHub integration listed two public repositories for the owner. The profile repository uses main and granted push and administration permissions. The other repository, test, reported zero kilobytes. Its contents and history were outside this review.

| Surface | Verified baseline | Opportunity |
| --- | --- | --- |
| Profile | The README identified Amal as a computer science student in Kerala, linked his existing public contact, featured three projects and already disclosed AI assistance. The portfolio link opened HTML source. | Preserve the identity and disclosure. Lead with demonstrable products and link to a verified public demo when available. |
| Website | A responsive single HTML file in docs included links to the two command-line projects. Its README described optional Pages deployment. | Add an interactive demonstration, technical case studies and reproducible evidence. Verify the deployed page separately. |
| PhotoVault | Python CLI streams 1 MiB chunks into SHA-256, records relative paths and sizes, and reports missing, extra and changed files. The manifest must be outside the scanned directory. | Demonstrate the three differences on disposable data. A matching directory verifies bytes against that manifest. It cannot establish whether a phone transfer included everything before the manifest was created. |
| NetPulse | Python CLI probes one HTTP endpoint for a bounded number of samples and summarizes successful requests using the median and nearest-rank p95. Errors count against observed availability. | Expose sample count and observation window in demos. With five successes, the nearest-rank p95 equals the largest successful observation. |
| History and CI | The ten latest commits returned by GitHub included eight July README edits, the December AMAL.OS banner, and the December portfolio/CLI launch. GitHub returned zero push-triggered workflow runs for the launch SHA. | Add repeatable test automation and use product-relevant commit descriptions. |

## Reproduction

The baseline head was 220c1c1b761470732fe23542d86169410415cb2d. The implementation and test files were downloaded at that exact revision. Both projects ran with Python's standard unittest runner from their respective directories.

| Command, relative to the repository root | Result |
| --- | --- |
| cd projects/photovault && python -m unittest -v | 3 passed. Covered changed content, missing and extra files, nested paths, CLI exit codes and manifest overwrite protection. |
| cd projects/netpulse && python -m unittest -v | 3 passed. Covered aggregation, empty results and a loopback HTTP server returning 200 and 503. |

These checks used temporary files and a local HTTP server. No private photo collection or external service was involved. The baseline site’s deployment and profile pin settings were unverified.

[Profile repository](https://github.com/amalanil6575/amalanil6575) · [Baseline launch commit](https://github.com/amalanil6575/amalanil6575/commit/220c1c1b761470732fe23542d86169410415cb2d) · [Portfolio source at review](https://github.com/amalanil6575/amalanil6575/blob/220c1c1b761470732fe23542d86169410415cb2d/docs/index.html)
