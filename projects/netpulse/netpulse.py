"""Measure HTTP response-header latency and report availability."""
import argparse
import json
import math
import statistics
import time
import urllib.error
import urllib.parse
import urllib.request


def probe(url, timeout):
    start = time.perf_counter()
    status = None
    error = None
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "NetPulse/0.1"})
        with urllib.request.urlopen(request, timeout=timeout) as response:
            status = response.status
    except urllib.error.HTTPError as exc:
        status = exc.code
        error = f"HTTP {status}"
        exc.close()
    except (OSError, ValueError) as exc:
        error = str(exc)
    return {"status": status, "ok": status is not None and 200 <= status < 400,
            "latency_ms": round((time.perf_counter() - start) * 1000, 2), "error": error}


def summarize(samples):
    latencies = sorted(s["latency_ms"] for s in samples if s["ok"])
    return {
        "requests": len(samples),
        "successful": len(latencies),
        "availability_pct": round(100 * len(latencies) / len(samples), 2) if samples else None,
        "median_ms": statistics.median(latencies) if latencies else None,
        "p95_ms": latencies[math.ceil(0.95 * len(latencies)) - 1] if latencies else None,
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url")
    parser.add_argument("--count", type=int, default=5)
    parser.add_argument("--interval", type=float, default=2)
    parser.add_argument("--timeout", type=float, default=5)
    args = parser.parse_args(argv)
    parsed = urllib.parse.urlsplit(args.url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname or parsed.username or parsed.password:
        parser.error("Enter an HTTP(S) URL without credentials")
    if not 1 <= args.count <= 60 or not 1 <= args.interval <= 3600 or not 0 < args.timeout <= 60:
        parser.error("Count 1–60, interval 1–3600 s, timeout >0–60 s")
    samples = []
    for i in range(args.count):
        samples.append(probe(args.url, args.timeout))
        if i + 1 < args.count:
            time.sleep(args.interval)
    print(json.dumps({"summary": summarize(samples), "samples": samples}, indent=2))
    return 0 if all(s["ok"] for s in samples) else 1


if __name__ == "__main__":
    raise SystemExit(main())
