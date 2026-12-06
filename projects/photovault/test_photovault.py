import contextlib
import io
import tempfile
import unittest
from unittest.mock import patch
from pathlib import Path
from photovault import compare, inventory, main


class IntegrityTests(unittest.TestCase):
    def test_identical_and_modified(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "a.jpg").write_bytes(b"abc")
            expected = inventory(root)
            self.assertEqual(compare(expected, inventory(root)),
                             {"missing": [], "extra": [], "changed": []})
            (root / "a.jpg").write_bytes(b"xyz")
            self.assertEqual(compare(expected, inventory(root))["changed"], ["a.jpg"])

    def test_missing_extra_and_nested(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "nested").mkdir()
            (root / "nested" / "a.jpg").write_bytes(b"a")
            expected = inventory(root)
            (root / "nested" / "a.jpg").unlink()
            (root / "b.jpg").write_bytes(b"b")
            self.assertEqual(compare(expected, inventory(root)),
                             {"missing": ["nested/a.jpg"], "extra": ["b.jpg"], "changed": []})

    def test_unreadable_directory_aborts_inventory(self):
        with tempfile.TemporaryDirectory() as tmp:
            with patch("os.scandir", side_effect=PermissionError("denied")):
                with self.assertRaises(PermissionError):
                    inventory(tmp)

    def test_cli_exit_codes_and_no_overwrite(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp) / "source"
            root.mkdir()
            (root / "a").write_bytes(b"a")
            manifest = Path(tmp) / "manifest.json"
            with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
                self.assertEqual(main(["scan", str(root), str(manifest)]), 0)
                self.assertEqual(main(["verify", str(root), str(manifest)]), 0)
                self.assertEqual(main(["scan", str(root), str(manifest)]), 2)
                (root / "a").write_bytes(b"b")
                self.assertEqual(main(["verify", str(root), str(manifest)]), 1)
                self.assertEqual(main(["scan", str(root), str(root / "manifest.json")]), 2)


if __name__ == "__main__":
    unittest.main()
