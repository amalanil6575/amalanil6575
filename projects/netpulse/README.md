# NetPulse — HTTP availability observatory

A dependency-free Python tool that samples a web endpoint and reports request success rate, median response-header latency and nearest-rank p95 latency.

## Run

Python 3.10+.

```sh
python netpulse.py https://example.com --count 5 --interval 2 --timeout 5
python -m unittest -v
```

For a reproducible local experiment, open a second terminal in an empty directory and run `python -m http.server 8000 --bind 127.0.0.1`, then probe `http://127.0.0.1:8000`.

Redirect output into a JSON file for later analysis. Exit code 0 means all probes succeeded; 1 indicates at least one failed probe.

## Interpreting results

Availability is the fraction of successful HTTP requests during this small sample. Latency measures time to response headers, including DNS, connection, TLS and any redirects; it is not ICMP ping, full-page load time, Wi-Fi throughput or packet loss. Median and p95 include successful probes only. Small samples are not reliable long-term availability estimates.

Requests are sequential, limited to 60 per run and spaced by at least one second. Use endpoints you own or are authorized to monitor. No scanning, concurrency, or load testing.

## Next steps

- Collect controlled measurements on local services.
- Add a CSV export and visualize the results.
- Compare median latency against tail latency with larger permitted samples.

AI-assisted learning project; the tests exercise statistics and a local HTTP server without external dependencies.
