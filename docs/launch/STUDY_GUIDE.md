# Explain Launch Ledger at a whiteboard

Start with one question. How do you show a reliable page when an external API sometimes fails?

1. Run the local server from the README. Read one row, then open its source. Find its ID in data/snapshot.json. Compare the post time with the collection time.
2. Read collect.py from collect() down. The first request returns IDs only. To get titles and counts, the collector must make a second kind of request for each ID. For N distinct selected IDs, this costs 1 + N requests before retries.
3. dict.fromkeys preserves insertion order and collapses duplicate IDs. The thread pool overlaps network waits. Its map method returns results in input order, even if later requests finish first.
4. normalize() handles deleted entries and missing fields. An absent descendants count becomes zero. A transport error is different. After retries the collector abandons that run and keeps the previous snapshot.
5. save() writes a temporary file next to the target, then replaces the target. A reader sees a complete old or new file on a filesystem supporting atomic replacement.
6. Read render() in app.js. Search is a case-insensitive substring comparison. Sort acts on the filtered array, preserving the stored source order. Story titles enter the page through textContent, which treats them as text.
7. In browser developer tools, inspect the snapshot request. Rename the file in a temporary copy and reload to exercise the outage message. Run python -m unittest -v and read the fixture that simulates a failed write.

## No-notes interview check

- Why cache the sample? One refresh serves many readers. Readers avoid repeated requests and can inspect the collection timestamp.
- What does a high comment count measure? Replies in the HN discussion at observation time. Inspect the thread before interpreting their meaning.
- Where is the bottleneck? Item hydration requires a separate request per item. A larger sample increases dependency on upstream availability.
- How would daily growth work? Store dated observations keyed by stable story ID. Compare matched IDs across observation times. Treat absent observations as missing.

## Modify it yourself

Add a minimum-comments filter. With limit zero it should return every row. With a threshold above the observed maximum it should return none. Verify the same behavior after switching sort orders. Then change the collection limit in a temporary copy and check the request count and snapshot length.

## Show the first real comparison

**30 seconds.** Two dated samples each contain 30 launches. Only seven IDs occur in both. We can measure how their discussion counts changed. For the other 23 in the later sample, the earlier count is unknown.

**Two-minute demo.** Open the December 6 archive in data/history and the December 7 snapshot at commit 48ceb33. Find story 50734761 in both. Subtract 27 from 29 comments and 171 from 180 points. Then trace the files through the refresh workflow. Python writes them locally, Git stages both paths, and one commit publishes them together. If the dashboard updates but the archive is missing, inspect the commit's changed paths before debugging the API. Reading the archive adds no requests to the dashboard.

**Try it yourself.** Recalculate the two deltas for that ID. Find another matched story whose score stayed constant. Pick one newly observed story and explain why its prior score is unknown. AI-assisted analysis; Amal's independent walkthrough is pending.

## Since your last visit

**30 seconds.** A returning reader can see which launches entered the sampled feed and how discussion changed on stories they saw before. The first visit saves a baseline in that browser. Reloading the same observation reports that it has already been seen.

**Two-minute walkthrough.** Follow one story ID from the Python collector into a dated JSON file. The browser loads the latest available observation. Plain JavaScript keeps only the observation time, IDs, point totals and comment totals in local storage. A Map indexes the older rows. Matching by ID survives feed reordering. Each displayed delta is current minus previous, including negative changes. A new ID has no earlier measured count. A missing ID may simply have fallen outside the sample. The comparison takes linear time in the two sample sizes. The status region and row text communicate changes without color. Search and sort keep labels attached to their story IDs.

**Interview and debugging.** Why use browser storage? It supports a personal baseline without a server account. Clearing site data starts over. Shared browsers share a baseline. No visit history is uploaded by the comparison code. Blocked storage disables persistence. If a reload shows no change, inspect the collection timestamps. If an older fallback loads, the browser retains the newer baseline. The summary counts all rows even when a search narrows the list.

**Demo and three personal exercises.** In a disposable local checkout serve docs/launch over localhost and open a fresh browser profile. (1) Serve the archived December 6 JSON as data/snapshot.json, load once, then restore the December 7 sample and reload. Read the timestamps and explain 23 new, seven shared and 23 absent. (2) Search for the title belonging to ID 50734761 and check +9 points and +2 comments by hand. (3) Reload again, then clear site data and explain the different messages. Use a temporary serving directory to avoid modifying tracked samples.

AI assisted the implementation, tests and this guide. Automated checks cover ID matching, signed changes, baseline preservation and unavailable storage. Amal's keyboard, screen-reader and no-notes walkthroughs remain personal checks.

### Replay the evidence
Run `node docs/launch/replay.cjs` from a checkout containing commit 96245cf. [Read the captured terminal output](demo.txt) or play [the terminal recording](demo.cast) with an existing asciinema player. The script reads two immutable Git objects and calls the production comparison function three times. An in-memory value stands in for browser storage. No network or visitor data is used. If Git reports a missing object, check that your checkout includes that revision. The short pitch, two-minute walkthrough, interview questions and three exercises above apply to this recording. AI captured the session. Amal should identify the shared story, reproduce its two differences and explain the third load aloud.

### Presenting the profile example

Start with the linked transcript, then run the replay. Why are only seven deltas measurable? Both observations must contain the same ID. Try counting shared IDs yourself, checking a negative or zero change, and explaining what the other 23 tell a reader. Only claim the exercises you have personally completed.

### Keyboard walkthrough

[View the three captured browser frames](browser-demo.gif) or follow this text equivalent. The first observation establishes the baseline. After the second loads, the summary shows 23 newly observed, seven shared and 23 absent. Tab to Search titles and enter Scene.p10node. Tab through Order by to the remaining story link. Its row shows +9 points and +2 comments. If the delta disappears, a reload may already have advanced the baseline. Repeat the two-sample exercise above in a fresh browser profile.

AI automated the keystrokes in local Chromium using real archived samples. The checks verified focus on the input and result, one matching row, and its exact delta. The GIF is optional and loads only when opened. No account, recording service or visitor data was used. Three personal checks remain: repeat the path with a keyboard, listen to the status region with a screen reader, then explain why closing a private window can erase the baseline.
