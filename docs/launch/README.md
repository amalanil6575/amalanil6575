# Launch Ledger

A searchable, dated index of projects shared on Show HN. Use it to find a relevant launch, compare the discussion it attracted to others in the same sample, and open the original thread to investigate.

## Run locally

Use Python 3.10 or later. From this directory run `python -m http.server 8000` and open http://localhost:8000. The checked-in snapshot works without API access. Open the site through HTTP so the browser can fetch the JSON file.

Run `python -m unittest -v` to check the collector. Run `python collect.py` to refresh the snapshot. Use `--limit 10` for a smaller sample.

## Architecture and source

The collector fetches a bounded prefix of the official Show HN feed, removes duplicate IDs while retaining their order, then fetches each item's metadata with six workers. It skips deleted, missing and invalid records. Transport failures trigger bounded retries, then abort the run before publication. A completed collection first archives the previous good JSON under `data/history/` using its observation timestamp, then replaces the current snapshot atomically. A failed or unreadable existing snapshot aborts the refresh. The hosted browser requests the repository snapshot first with a 6.5-second timeout, then falls back to its bundled copy. Localhost uses the bundled file directly. Search and sorting run locally. The displayed time always comes from the selected snapshot. Opening a title navigates to its public HN thread.

Source review on 6 December 2026: the official API documents public read endpoints and currently lists no rate limit. Each normal 30-story refresh makes at most 31 requests before retries. The API documentation does not specify a blanket license for third-party submissions. This collection retains minimal discovery metadata and links to the thread. It excludes author handles, post bodies and comment text. The feed has no uptime guarantee here. [Official API](https://github.com/HackerNews/API) · [Show HN guidelines](https://news.ycombinator.com/showhn.html) · [Feed](https://hacker-news.firebaseio.com/v0/showstories.json)

## Deployment and maintenance

Publish index.html, style.css, app.js and data/snapshot.json together on static hosting. To enable daily collection, place refresh-workflow.yml.example at .github/workflows/refresh-launch-ledger.yml in a GitHub repo. Change PROJECT_DIR to this directory's repository-relative path, or a single dot for a standalone repo. Use a public repo with Actions available and allow the workflow to write contents. Run the workflow manually once, then check its log and inspect the snapshot timestamp on the served page. When Pages uses branch-based publishing, an Actions token commit may not trigger a Pages rebuild. Use an explicit Pages deployment job after refresh or deploy manually. The included example only updates repository data.

## Interpretation and roadmap

Source rank is transient. The sample omits launches outside the bounded feed, and a single snapshot cannot establish comment growth or product demand. The timestamp records collection, not guaranteed upstream recency. Historic commits of a scheduled snapshot can support later comparisons. A useful next experiment would compare repeated observations of the same IDs while handling entries that fall out of the sample.

AI-assisted implementation and testing. Amal's personal walkthrough and independent product validation are pending. See STUDY_GUIDE.md and PRODUCT.md.

![Launch Ledger showing its dated collection and original thread links](preview.png)
The MIT license covers the project software. Third-party submission titles and source metadata remain subject to their respective rights.
