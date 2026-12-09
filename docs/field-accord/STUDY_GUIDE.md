# Present Field Accord

**30 seconds.** Two volunteers start with the same stockroom checklist. Both mark shelf C3 ready, so it can pass straight through. At A1 one says ready and the other says blocked. A coordinator must choose a value and explain why. The downloaded handoff retains both original observations.

**Two-minute demo.** Start at A1 and read all three values. Tab to the radio group and use an arrow key to choose a copy. Explain what evidence you would need from a volunteer before accepting it. Enter a fictional reason and download. Open the JSON and trace A1 from starting value through both observations to the chosen value and reason. Compare B2, where only one copy changed. Ask what would happen if someone refreshed before exporting.

**Architecture.** The built-in fixture gives each shelf a stable ID and three scalar values from a known common baseline. Plain JavaScript classifies each row. Identical edits agree. If one copy equals the baseline, take the other. Two different departures require review. Native HTML groups, radio buttons and a labelled text area carry choices into FormData. The model checks the decision and a Blob produces plain JSON. One pass over n rows takes O(n) comparisons and the exported rows take O(n) space.

**Recruiter questions.** Why ignore timestamps? A later edit cannot establish which shelf observation was accurate. What does the export prove? It records inputs and the decision, with no authenticated author or tamper-proof signature. Can this sync devices? This prototype starts from bundled, aligned copies. Real imports would require schema checks, unique IDs and verified common ancestry. Reloading discards unsaved decisions. The app sends no form data to a server. A downloaded file contains the reason in plain text.

**Run and debug.** From the repo root run `python -m http.server 8000 --directory docs` and open /field-accord/ on localhost:8000. Serve over HTTP so the browser loads the JavaScript modules. If export stalls, check the radio group and nonblank reason. Run `node --test docs/field-accord/model.test.mjs` after modifying the fixture in model.mjs.

**Practice before claiming.** Predict B2 after swapping the two copies. Change C3 so both volunteers disagree with the baseline and each other, then resolve both conflicts. Finally explain a missing-baseline case without notes. AI assisted implementation, tests and this guide. The model tests exercise every combination of three statuses. Amal's usability assessment and independent explanation remain open.

**Product decision.** Test whether a coordinator can identify the disagreement and reconstruct a decision from the export. Real users and willingness to pay remain unverified. See the [candidate scores and competing approaches](../../RESEARCH.md#december-8-shortlist-decision).

## Read a handoff after closing the app

**30 seconds.** A recipient can check a saved example with Node and read which shelf required judgment, what each volunteer recorded and why the coordinator chose a copy. A consistent record can still describe a mistaken decision.

**Two-minute demo.** From docs/field-accord run `node check-handoff.mjs example-handoff.json`. Read A1 aloud. Compare its explanation with the automatic outcome at B2. Repeat with a fresh browser download. Edit only A1's accepted value in a disposable copy and run the command again. An inconsistent file exits with code 1 before printing a partial report.

**How it works.** Node reads local JSON. A Map indexes rows by shelf ID, so reordering preserves meaning. The checker compares each starting observation with the bundled fixture, then reuses decision() to recompute the expected record. One pass indexes the file and one visits the shelves. The CLI holds the file in memory and is intended for small local exports. The text report works without a graphical interface. Reasons remain visible to anyone with the file.

**Interview question.** Could someone change a reason and still pass? Yes. A plausible replacement reason or consistently changed choice can pass. Checking internal consistency cannot establish identity or truth. This version is tied to the current fictional fixture. If a legitimate older file fails after a fixture change, use the corresponding project revision.

**Personal exercises.** Reorder the rows and predict the result. Remove one shelf and explain the failure. Replace a reason with another nonblank reason and explain why the checker accepts it. AI assisted the implementation and tests. The command-line regression checks exercise a valid handoff and six inconsistent variants. Human comprehension and screen-reader speech still need personal verification.

## Browser recipient demo

**30 seconds.** A recipient opens Check a saved handoff and selects an existing stockroom export. The page reconstructs the choice, the rejected observation and the reason locally. A consistent explanation can still be false.

**Two minutes.** Download a review, reload, then expand the checker and select the file. Read A1 aloud. Compare it to B2. Change only A1’s value in a copy and reopen it. The old report should disappear. Both the terminal and browser use report.mjs. File.text reads asynchronously, so each selection gets a number. Only the latest number may update the status region. A Map matches IDs regardless of order. The browser caps files at 64 KiB before parsing, renders text literally and keeps the current form separate.

**Interview and debugging.** Why cap input? Parsing holds the document in memory. If a file fails, check size, JSON syntax and the bundled shelf values in that order. The checker assumes the original stockroom fixture. Anyone who obtains a download can read its contents.

**Personal practice.** Use the keyboard to reopen a file. Compare a changed value with an edited reason. Listen to the report with a screen reader and note anything unclear. AI assisted the implementation and checks. Human comprehension and spoken output remain unverified.
