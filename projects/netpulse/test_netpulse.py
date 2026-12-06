import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from netpulse import probe, summarize


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(503 if self.path == "/fail" else 200)
        self.end_headers()

    def log_message(self, *args):
        pass


class NetworkTests(unittest.TestCase):
    def test_statistics(self):
        rows = [{"ok": True, "latency_ms": x} for x in (10, 20, 30)]
        rows.append({"ok": False, "latency_ms": 999})
        self.assertEqual(summarize(rows), {"requests": 4, "successful": 3,
                         "availability_pct": 75.0, "median_ms": 20, "p95_ms": 30})

    def test_empty(self):
        self.assertIsNone(summarize([])["p95_ms"])

    def test_local_http(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}"
            self.assertTrue(probe(base, 2)["ok"])
            failure = probe(base + "/fail", 2)
            self.assertFalse(failure["ok"])
            self.assertEqual(failure["status"], 503)
        finally:
            server.shutdown()
            thread.join()
            server.server_close()


if __name__ == "__main__":
    unittest.main()
