#!/usr/bin/env python3
"""Run Step 2 ingestion pipeline, compute metrics, and export snapshot."""

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from pipeline.adapters.events import ingest_events
from pipeline.adapters.live_quant import (
    ingest_bls,
    ingest_fbi_cde,
    ingest_fdic,
    ingest_fred,
    ingest_nyfed,
    ingest_treasury,
)
from pipeline.adapters.periodic import (
    ingest_census,
    ingest_gss,
    ingest_ic3_pdf,
    ingest_irs_revocations,
    ingest_uscourts_pdf,
    ingest_verified_surveys,
)
from pipeline.compute import SNAPSHOT_PATH, SUMMARY_PATH, compute_all_metrics
from pipeline.schema import init_db


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--compute-only", action="store_true", help="Skip fetching; recompute metrics & snapshot from SQLite")
    ap.add_argument("--only", type=str, default="", help="Comma-separated adapter function suffixes to run (e.g. fred,ic3_pdf,irs_revocations,verified_surveys)")
    args = ap.parse_args()

    conn = init_db()
    if not args.compute_only:
        adapters = [
            ingest_bls,
            ingest_fred,
            ingest_fdic,
            ingest_treasury,
            ingest_nyfed,
            ingest_fbi_cde,
            ingest_gss,
            ingest_uscourts_pdf,
            ingest_census,
            ingest_ic3_pdf,
            ingest_irs_revocations,
            ingest_verified_surveys,
            ingest_events,
        ]
        wanted = {x.strip() for x in args.only.split(",") if x.strip()}
        for fn in adapters:
            if wanted and fn.__name__.replace("ingest_", "") not in wanted:
                continue
            n = fn(conn)
            print(f"[OK] {fn.__name__}: {n} rows")

    snap = compute_all_metrics(conn)
    print(f"[OK] Snapshot written to {SNAPSHOT_PATH} ({snap['totals']})")
    print(f"[OK] Summary written to {SUMMARY_PATH}")


if __name__ == "__main__":
    main()
