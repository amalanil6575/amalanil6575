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
