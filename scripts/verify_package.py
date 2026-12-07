#!/usr/bin/env python3
"""Reject bad Foundry root folders and malformed manifest/release links."""
import json
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
module_id = "tah-black-flag-next"
dist = ROOT / "dist" / f"{module_id}.zip"
expected_manifest = json.loads((ROOT / "module.json").read_text(encoding="utf-8"))

with ZipFile(dist) as archive:
    names = archive.namelist()
    if not names or len(names) != len(set(names)):
        raise SystemExit("Empty ZIP or duplicate paths")
    if any(not path.startswith(module_id + "/") or ".." in Path(path).parts for path in names):
        raise SystemExit("Incorrect ZIP root or unsafe path")
    inside = json.loads(archive.read(f"{module_id}/module.json"))
    if inside != expected_manifest:
        raise SystemExit("Embedded manifest does not match public manifest")
    for path in ("src/main.mjs", "languages/en.json", "README.md", "LICENSE"):
        if f"{module_id}/{path}" not in names:
            raise SystemExit(f"Required runtime path is missing: {path}")
    if any(f"/{folder}/" in path for path in names for folder in (".git", "test", "docs", ".github")):
        raise SystemExit("Development file leaked into distribution")
    manifest_url = (
        "https://raw.githubusercontent.com/"
        "ghost00-Ricgames/tah-black-flag-next-release/main/module.json"
    )
    expected_download = (
        "https://github.com/ghost00-Ricgames/tah-black-flag-next-release"
        f"/releases/download/v{inside['version']}/{module_id}.zip"
    )
    if inside.get("manifest") != manifest_url or inside.get("download") != expected_download:
        raise SystemExit("Manifest URLs do not match public distribution")
    if inside.get("url") != "https://github.com/ghost00-Ricgames/tah-black-flag-next-release":
        raise SystemExit("Public source URL points elsewhere")

print("PASS: ZIP root, manifest, runtime contents and stable GitHub installer URL")
