#!/usr/bin/env python3
"""Bundle Layer 1/2 snapshot + Layer 3 forecast into dashboard/data/latest.json and latest.js."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
OUT_DIR = ROOT / "dashboard" / "data"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def pick_snapshot() -> Path:
    for name in ("scored_snapshot_v1.json", "snapshot_v1.json"):
        p = DATA_DIR / name
        if p.exists():
            return p
    raise FileNotFoundError(f"No snapshot JSON found in {DATA_DIR}/")


def pick_forecast() -> Path | None:
    for name in ("forecast_v1.json", "forecast_output_v1.json"):
        p = DATA_DIR / name
        if p.exists():
            return p
    return None


def main() -> None:
    snap_path = pick_snapshot()
    fc_path = pick_forecast()

    snapshot = json.loads(snap_path.read_text(encoding="utf-8"))
    forecast = json.loads(fc_path.read_text(encoding="utf-8")) if fc_path else None

    bundle = {"snapshot": snapshot, "forecast": forecast}
    json_str = json.dumps(bundle, ensure_ascii=False, separators=(",", ":"))

    (OUT_DIR / "latest.json").write_text(json_str, encoding="utf-8")
    (OUT_DIR / "latest.js").write_text(f"window.__DASHBOARD_DATA__={json_str};\n", encoding="utf-8")

    print(f"Bundled snapshot={snap_path.name}, forecast={fc_path.name if fc_path else 'none'} -> {OUT_DIR}/latest.{{json,js}} ({len(json_str):,} bytes)")


if __name__ == "__main__":
    main()
