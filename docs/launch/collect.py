"""Collect a bounded sample of Show HN metadata. Python 3.10+, standard library."""
import argparse
import concurrent.futures
import datetime as dt
import json
import os
from pathlib import Path
import shutil
import tempfile
import time
import urllib.request

API = "https://hacker-news.firebaseio.com/v0"
TARGET = Path(__file__).parent / "data" / "snapshot.json"


def fetch(endpoint):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(f"{API}/{endpoint}.json", timeout=12) as response:
                return json.load(response)
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def normalize(record, ident):
    if not isinstance(record, dict) or record.get("dead") or record.get("deleted"):
        return None
    if record.get("type") != "story" or record.get("id") != ident:
        return None
    title = record.get("title")
    metrics = [record.get("time"), record.get("score"), record.get("descendants", 0)]
    if not isinstance(title, str) or not title.strip() or any(type(x) is not int or x < 0 for x in metrics):
        return None
    return dict(id=ident, title=title.strip(), published=metrics[0], points=metrics[1], comments=metrics[2])


def collect(limit, fetcher=fetch):
    feed = fetcher("showstories")
    if not isinstance(feed, list):
        raise ValueError("Malformed feed")
    ids = list(dict.fromkeys(i for i in feed if type(i) is int and i > 0))[:limit]
    if not ids:
        raise ValueError("Empty feed")
    def load(ident):
        return normalize(fetcher(f"item/{ident}"), ident)
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        rows = [r for r in pool.map(load, ids) if r]
    if not rows:
        raise ValueError("No valid stories")
    observed = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    return dict(observed=observed, requested=len(ids), stories=rows)


def save(snapshot, path=TARGET):
    path.parent.mkdir(parents=True, exist_ok=True)
    archive = None
    if path.exists():
        try:
            previous = json.loads(path.read_text(encoding="utf-8"))
            observed = previous.get("observed")
            if isinstance(observed, str):
                history = path.parent / "history"
                history.mkdir(exist_ok=True)
                archive = history / (observed.replace(":", "").replace("+", "_") + ".json")
        except (OSError, ValueError, TypeError):
            raise ValueError("Existing snapshot is unreadable; refusing to archive or replace it")
    with tempfile.NamedTemporaryFile(dir=path.parent, mode="w", delete=False, encoding="utf-8") as file:
        name = file.name
        try:
            json.dump(snapshot, file, indent=2, ensure_ascii=False)
            file.write("\n")
        except BaseException:
            os.unlink(name)
            raise
        if archive is not None and not archive.exists():
            shutil.copy2(path, archive)
        os.replace(name, path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--limit", type=int, choices=range(1, 101), default=30, metavar="1..100")
    args = parser.parse_args()
    snapshot = collect(args.limit)
    save(snapshot)
    print(f"Stored {len(snapshot['stories'])} stories observed {snapshot['observed']}")
