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

## Compare your own offline copies

**30 seconds.** Two people can start with the same checklist and work separately. Field Accord checks the revision and starting values each copy claims, lines up items by ID and flags disagreements. A blank decision in the preview means someone must review the evidence.

**Two-minute demo.** Use Node 22 in docs/field-accord. In a fresh working directory within your local checkout, use new output names to avoid overwriting existing copies. From docs/field-accord run these commands in Bash.

```sh
node compare-copies.mjs example-base.json > A.json
cp A.json B.json
```

In A.json change A1 to Ready. In B.json change A1 to Blocked and B2 to Ready. Leave baseline alone. Run `node compare-copies.mjs example-base.json A.json B.json`. Read both observations for A1 and the null decision. B2 takes the one changed value. The preview is for review only. The browser handoff checker still expects its original fictional export.

**Data flow and tradeoffs.** For your own base use the example structure. Revision and unique, case-sensitive IDs take 1–48 ASCII letters, digits, underscores or hyphens. Use Pending, Ready or Blocked. Node reads at most 65,537 bytes per file to enforce the 64 KiB limit. JSON keeps the files editable. The SHA-256 input is the JSON encoding of a two-element array containing the revision and sorted ID/value pairs. Sorting makes order irrelevant and costs O(n log n). Map lookups then align copies in expected linear time. The existing three-way rule handles each row. Files stay local. Terminal output exposes IDs and statuses.

**Interview and debugging.** Can the fingerprint establish authorship? Anyone can copy the digest. It catches accidental baseline mix-ups when the copies retain their original digest. It cannot prove where an edit originated. On a mismatch, find the original revision and compare its rows before retrying. Never paste a different digest just to force acceptance. Missing or added rows need separate review. Keep local copies out of public commits.

**Practice.** Reverse the base rows and predict the outcome. Change only the revision and explain the rejection. Create a third item in the base, regenerate both copies, and produce two independent disagreements. AI assisted the implementation and regression tests. Tests cover reordering, conflicts, a one-sided edit and rejected files. Amal still needs to run the exercise independently and assess the text output with assistive technology.

## Browser comparison of custom copies

**30 seconds.** Start with a checklist, make two working copies and let each person edit the statuses independently. The browser checks both fingerprints, matches IDs and asks for a reason where edits disagree. A reviewed JSON file records both observations and each decision.

**Two-minute demo.** Expand Use your own checklist, download the example base and select it. Download a working copy and duplicate it before changing either file. Edit the JSON values for A1 to Ready in A and Blocked in B. Choose both files and compare. Tab from the result heading, choose a copy with arrow keys, enter a reason and download. Open the JSON in a text editor and locate revision, baseline and rows. The saved sample checker only handles fictional sample exports.

**Design and debugging.** Browser File reads stay local. The browser and Node call copies.mjs and use Web Crypto on the same sorted representation described above. Sorting dominates at O(n log n). Use HTTPS or localhost for Web Crypto. A mismatch leaves the previous review intact. Verify the starting revision and IDs. A successful new comparison replaces unsaved decisions. Plaintext exports include reasons. A fingerprint can be copied, so it cannot identify the editor.

**Interview exercise.** Why group form fields by purpose? An ID like A1-reason must never take the place of A1’s explanation. Try reversing B's rows, changing the base revision, then creating two separate conflicts and explaining the output without notes. AI-assisted checks covered browser and CLI agreement, keyboard resolution, JSON download, a failed import preserving the reason and a 360-pixel viewport. Amal still needs to assess spoken feedback and practice the walkthrough.

## Verify a custom export

**30 seconds.** A recipient can check whether a reviewed handoff agrees with the original base and two edited copies. The checker reconstructs the observations and compares each accepted value with the recorded choice. Someone can still change a reason or rewrite a choice and value together.

**Two-minute demo.** Open Use your own checklist. Select the base, A and B in their original order. Choose the reviewed file and press Verify against originals. Read the selected copy and reason aloud. In a disposable export change only the accepted value for a disputed row. Verify again and locate the reported ID. If the fingerprint fails first, confirm the base revision and the working copies. Reloading loses unsaved edits.

**Architecture and interview.** Why recompute? A handoff could contain a self-consistent account of different observations. The browser calls preview on the three inputs, then matches exported rows by ID and replays decision against those reconstructed values. Sorting takes O(n log n), followed by expected linear lookup work. A deep copy keeps edits separate from the starting rows. Each source is capped at 64 KiB and the reviewed JSON at 8 MiB to accommodate reasons. Files stay local. Treat the downloaded reasons as plaintext. A successful check establishes consistency only. It cannot establish authorship or physical accuracy.

**Three exercises.** Reverse the exported rows. Swap A and B where their values differ. Change a nonblank reason alone. Predict and explain each outcome. AI assisted development and tests. Automated checks accepted reordered rows and rejected eight invalid variants. Chromium verified a real export, a changed decision and draft preservation. Amal still needs to practice the demonstration and listen to the result with a screen reader.

## Four-file demo

**30 seconds.** Open Verify example handoff. A1 started pending and the volunteers disagreed. The coordinator selected B and recorded a fictional recount. B2 changed in only one copy, so its accepted value follows directly from the three observations.

**Two-minute walkthrough.** Predict the disputed shelf, activate the button and read the result. Expand the download list and inspect all four JSON files. Copy B lists the shelves in reverse order. The page fetches the bundled public fixtures only on demand, recomputes the baseline fingerprint, matches stable IDs and runs the same decision checker used for custom exports. The result appears in a text status region. The demo operates separately from your draft and files. A fetch or validation failure offers a retry.

**Interview question.** Could a made-up recount pass? Yes. The recorded reason and selected side must be internally consistent. The program cannot inspect the aisle or authenticate the volunteer.

**Three personal exercises.** Download and verify the files through the custom checklist controls. Change only A1’s accepted value in a disposable handoff and observe the rejection. Reverse copy B’s rows and explain why the original handoff still verifies. If verification fails unexpectedly, check the base revision, file roles and IDs. AI assisted the fictional fixture design and regression tests. Amal’s independent narration and screen-reader check remain pending.

## Present from the portfolio

Open Selected projects on the portfolio homepage and follow Verify a handoff. Before running the example, predict which shelf needs a human decision. Use the four-file walkthrough above to justify the answer, then name one change the checker would accept and explain why. The portfolio uses ordinary HTML links, so the project list works with JavaScript disabled. The interactive verification demo requires JavaScript.
