# Present Field Accord

**30 seconds.** Two volunteers start with the same stockroom checklist. Both mark shelf C3 ready, so it can pass straight through. At A1 one says ready and the other says blocked. A coordinator must choose a value and explain why. The downloaded handoff retains both original observations.

**Two-minute demo.** Start at A1 and read all three values. Tab to the radio group and use an arrow key to choose a copy. Explain what evidence you would need from a volunteer before accepting it. Enter a fictional reason and download. Open the JSON and trace A1 from starting value through both observations to the chosen value and reason. Compare B2, where only one copy changed. Ask what would happen if someone refreshed before exporting.

**Architecture.** The built-in fixture gives each shelf a stable ID and three scalar values from a known common baseline. Plain JavaScript classifies each row. Identical edits agree. If one copy equals the baseline, take the other. Two different departures require review. Native HTML groups, radio buttons and a labelled text area carry choices into FormData. The model checks the decision and a Blob produces plain JSON. One pass over n rows takes O(n) comparisons and the exported rows take O(n) space.

**Recruiter questions.** Why ignore timestamps? A later edit cannot establish which shelf observation was accurate. What does the export prove? It records inputs and the decision, with no authenticated author or tamper-proof signature. Can this sync devices? This prototype starts from bundled, aligned copies. Real imports would require schema checks, unique IDs and verified common ancestry. Reloading discards unsaved decisions. The app sends no form data to a server. A downloaded file contains the reason in plain text.

**Run and debug.** From the repo root run `python -m http.server 8000 --directory docs` and open /field-accord/ on localhost:8000. Serve over HTTP so the browser loads the JavaScript modules. If export stalls, check the radio group and nonblank reason. Run `node --test docs/field-accord/model.test.mjs` after modifying the fixture in model.mjs.

**Practice before claiming.** Predict B2 after swapping the two copies. Change C3 so both volunteers disagree with the baseline and each other, then resolve both conflicts. Finally explain a missing-baseline case without notes. AI assisted implementation, tests and this guide. The model tests exercise every combination of three statuses. Amal's usability assessment and independent explanation remain open.

**Product decision.** Test whether a coordinator can identify the disagreement and reconstruct a decision from the export. Real users and willingness to pay remain unverified. See the [candidate scores and competing approaches](../../RESEARCH.md#december-8-shortlist-decision).
