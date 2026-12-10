"""Build dist/hirefeed-opportunities.zip from plugin/ for the ChatGPT plugin upload.

The ZIP holds only the manifest, MCP URL declaration, and assets. The server
itself stays hosted at the URL in plugin/mcp.json, so never add server code or
node_modules here. Built with zipfile so entry paths use forward slashes
(Windows Compress-Archive writes backslashes, which the validator rejects).
"""
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "plugin"
OUT = ROOT / "dist" / "hirefeed-opportunities.zip"
MAX_ENTRIES = 5000  # archive_too_many_entries; keep far below it
SKIP_NAMES = {".DS_Store", "Thumbs.db"}


def main() -> int:
    for required in ("plugin.json", "mcp.json"):
        path = SRC / required
        if not path.is_file():
            print(f"missing {path}", file=sys.stderr)
            return 1
        json.loads(path.read_text(encoding="utf-8"))  # fail fast on bad JSON

    files = sorted(p for p in SRC.rglob("*") if p.is_file() and p.name not in SKIP_NAMES)
    if len(files) > MAX_ENTRIES:
        print(f"{len(files)} files exceeds the {MAX_ENTRIES}-entry limit", file=sys.stderr)
        return 1

    OUT.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in files:
            zf.write(path, path.relative_to(SRC).as_posix())

    print(f"wrote {OUT} ({OUT.stat().st_size} bytes, {len(files)} files)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
