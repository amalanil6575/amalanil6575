# PhotoVault — backup integrity toolkit

A small, offline command-line tool for checking whether a folder's files match a previously recorded SHA-256 manifest. It never deletes, moves or modifies scanned files.

## Quick start

Requires Python 3.10 or newer. No dependencies.

```sh
python photovault.py scan "/path/to/source" manifest.json
python photovault.py verify "/path/to/backup" manifest.json
python -m unittest -v
```

Keep the manifest outside both scanned directories. The manifest is created exclusively, so an existing manifest is not overwritten. Paths are relative to the scanned folder.

## What gets checked

- Missing files: present in the manifest, absent from the backup.
- Extra files: present in the backup, absent from the manifest.
- Changed files: size or SHA-256 differs.
- Identical files: same relative path, size and SHA-256.

Exit codes: 0 = scan created or verification matched; 1 = differences; 2 = error.

## Design

```mermaid
flowchart LR
    A[Source folder] --> B[Stream file bytes]
    B --> C[SHA-256 manifest]
    D[Backup folder] --> E[Build second inventory]
    C --> F[Compare relative paths and digests]
    E --> F
    F --> G[JSON difference report]
```

Files are read in 1 MiB chunks, so large videos do not need to fit into RAM. The tool rejects symbolic links and checks for changes to size or modification time during each read. A manifest should be stored separately and protected from tampering.

## Limitations and safety

This checks files visible to the operating system, not whether an iPhone export contained every photo in its library. It does not test image/video decodability, authenticate the manifest, preserve metadata separately, or repair corruption. It compares directory structure, not identical content under different filenames. Scan stable, accessible directories; do not use on a folder that is actively changing. Keep multiple independent backups; never delete the originals solely because one check passes.

AI-assisted learning project. Test on disposable sample files before using important data.

An unreadable directory or a special file aborts the inventory. Check the error before retrying, since a partial scan could hide missing files.
