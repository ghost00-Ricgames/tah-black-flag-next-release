#!/usr/bin/env python3
"""Build a Foundry-installable ZIP without leaking private development files."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "module.json").read_text(encoding="utf-8"))
module_id = manifest["id"]
if module_id != "tah-black-flag-next":
    raise SystemExit("Unexpected module ID")

required = [ROOT / "module.json", ROOT / "LICENSE", ROOT / "README.md"]
for section in ("src", "languages"):
    required += sorted(path for path in (ROOT / section).rglob("*") if path.is_file())

if not all(path.is_file() for path in required):
    raise SystemExit("Required module file is missing")

output = ROOT / "dist" / f"{module_id}.zip"
output.parent.mkdir(exist_ok=True)
with ZipFile(output, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for path in required:
        archive.write(path, f"{module_id}/{path.relative_to(ROOT).as_posix()}")

print(f"Built {output} with {len(required)} runtime files under {module_id}/")
