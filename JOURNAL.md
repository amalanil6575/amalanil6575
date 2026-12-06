# Engineering journal

## 6 December 2026 · First portfolio release

**Question.** Can someone visiting Amal’s profile inspect a product decision and trace it to either a formula or an original source?

**What was tried.** The AI-assisted build began with the six original PhotoVault and NetPulse tests. The new work uses two different evidence trails. Margin Bench starts with an explicit workload and separates input, cached input and output charges. Launch Ledger starts with a bounded list of Show HN IDs and links a reader back to each discussion. A dated cache lets the demo work when its upstream source is unavailable.

**A failure worth reproducing.** Python’s recursive path enumeration can skip directories it cannot read. That matters for a backup verifier because two incomplete inventories can agree. PhotoVault now raises the directory traversal error. Its regression test simulates a permission failure without reading anyone’s real files.

**Trade-off.** A static portfolio makes the applications easy to run and inspect. The snapshot therefore needs a collector outside the browser. The scheduled job has one output, a reviewable JSON file. Git history retains prior published snapshots.

**What Amal can verify personally.** Start with a disposable three-file folder. Scan it, copy it, then change a single byte in the copy. Record the verify exit code and name of the changed file. Next, predict the effect of doubling only output tokens in Margin Bench before touching the control. Record the prediction, observed balance and explanation in a dated entry. These exercises are pending personal verification.

**Attribution.** Code changes, research synthesis and automated checks in this release were prepared with AI assistance. This journal records engineering activity performed for the portfolio. Personal interviews, user counts, revenue, proficiency and independent demonstrations have yet to be established.
