"""Read-only file integrity verification using SHA-256 manifests."""
import argparse
import hashlib
import json
import sys
from pathlib import Path


def digest(path):
    hasher = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            hasher.update(chunk)
    return hasher.hexdigest()


def inventory(root):
    root = Path(root).resolve(strict=True)
    if not root.is_dir():
        raise ValueError("Expected a directory")
    files = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Symlinks are not supported: {path}")
        if path.is_file():
            before = path.stat()
            checksum = digest(path)
            after = path.stat()
            if (before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns):
                raise ValueError(f"File changed during scan: {path}")
            files[path.relative_to(root).as_posix()] = {
                "bytes": after.st_size, "sha256": checksum
            }
    return files


def compare(expected, actual):
    return {
        "missing": sorted(expected.keys() - actual.keys()),
        "extra": sorted(actual.keys() - expected.keys()),
        "changed": sorted(k for k in expected.keys() & actual.keys()
                          if expected[k] != actual[k]),
    }


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    for command in ("scan", "verify"):
        p = sub.add_parser(command)
        p.add_argument("directory", type=Path)
        p.add_argument("manifest", type=Path)
    args = parser.parse_args(argv)
    try:
        root = args.directory.resolve(strict=True)
        manifest = args.manifest.resolve()
        if manifest == root or root in manifest.parents:
            raise ValueError("Keep the manifest outside the scanned directory")
        if args.command == "scan":
            data = {"version": 1, "algorithm": "sha256", "files": inventory(root)}
            with manifest.open("x", encoding="utf-8") as stream:
                json.dump(data, stream, indent=2, sort_keys=True)
            print(f"Manifest created: {len(data['files'])} files")
            return 0
        data = json.loads(manifest.read_text(encoding="utf-8"))
        if data.get("version") != 1 or data.get("algorithm") != "sha256" or not isinstance(data.get("files"), dict):
            raise ValueError("Unsupported manifest format")
        result = compare(data["files"], inventory(root))
        print(json.dumps(result, indent=2))
        return 1 if any(result.values()) else 0
    except (OSError, ValueError, TypeError, AttributeError) as exc:
        print(f"PhotoVault: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
