import json
from pathlib import Path
import tempfile
import unittest
from collect import collect, normalize, save

def story(i):
    return dict(id=i, type="story", title=f"Show HN: Demo {i}", time=100, score=2)

class CollectorTests(unittest.TestCase):
    def test_duplicates_missing_and_source_order(self):
        def fetch(path):
            return {"showstories": [3, 3, 1, 2, "x"], "item/3": story(3), "item/1": None, "item/2": story(2)}[path]
        result = collect(30, fetch)
        self.assertEqual(result["requested"], 3)
        self.assertEqual([r["id"] for r in result["stories"]], [3, 2])
        self.assertEqual(result["stories"][0]["comments"], 0)

    def test_invalid_records(self):
        for update in [dict(dead=True), dict(deleted=True), dict(score=-1), dict(score=True), dict(type="comment"), dict(id=4), dict(title=" ")]:
            self.assertIsNone(normalize(story(1) | update, 1))

    def test_empty_or_unavailable_feed(self):
        for feed in [[], {}, [False], [None]]:
            with self.assertRaises(ValueError):
                collect(2, lambda path: feed)
        with self.assertRaises(OSError):
            collect(2, lambda path: [1] if path == "showstories" else self.fail_request())

    def fail_request(self):
        raise OSError("Fixture simulates transport error")

    def test_successful_refresh_archives_previous_snapshot(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "snapshot.json"
            first = {"observed": "2026-12-07T01:02:03+00:00", "stories": []}
            second = {"observed": "2026-12-07T02:02:03+00:00", "stories": []}
            save(first, path)
            save(second, path)
            archived = path.parent / "history" / "2026-12-07T010203_0000.json"
            self.assertEqual(json.loads(archived.read_text()), first)
            self.assertEqual(json.loads(path.read_text()), second)

    def test_failed_serialization_preserves_good_snapshot(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "snapshot.json"
            save({"a": 1}, path)
            with self.assertRaises(TypeError):
                save({"a": object()}, path)
            self.assertEqual(json.loads(path.read_text()), {"a": 1})

if __name__ == "__main__":
    unittest.main()
