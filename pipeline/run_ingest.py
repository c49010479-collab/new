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
    ingest_uscourts_pdf,
    ingest_verified_surveys,
)
from pipeline.compute import SNAPSHOT_PATH, SUMMARY_PATH, compute_all_metrics
from pipeline.schema import init_db


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--compute-only", action="store_true", help="Skip fetching; recompute metrics & snapshot from SQLite")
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
            ingest_verified_surveys,
            ingest_events,
        ]
        for fn in adapters:
            n = fn(conn)
            print(f"[OK] {fn.__name__}: {n} rows")

    snap = compute_all_metrics(conn)
    print(f"[OK] Snapshot written to {SNAPSHOT_PATH} ({snap['totals']})")
    print(f"[OK] Summary written to {SUMMARY_PATH}")


if __name__ == "__main__":
    main()
