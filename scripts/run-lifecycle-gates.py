#!/usr/bin/env python3
"""Run product-local gates declared in lifecycle-stage.yaml."""

from __future__ import annotations

import argparse
import subprocess
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parents[1]
CONFIG = REPO_ROOT / "lifecycle-stage.yaml"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage", default="", help="Stage override; defaults to current_stage")
    parser.add_argument("--list", action="store_true", help="Print the stage/gate matrix and exit")
    parser.add_argument("--skip", action="append", default=[], metavar="GATE",
                        help="Skip a gate that another job enforces (repeatable); the gate must exist")
    args = parser.parse_args()

    config = yaml.safe_load(CONFIG.read_text(encoding="utf-8"))
    stages, gates = config["stages"], config["gates"]
    stage = args.stage or config["current_stage"]
    if stage not in stages:
        print(f"[ERROR] unknown lifecycle stage {stage!r}")
        return 2
    if args.list:
        for name, spec in stages.items():
            print(f"{name}: {spec.get('description', '').strip()}")
            for gate in spec.get("required_gates", []) or ["(none)"]:
                print(f"  - {gate}")
        print(f"Current stage: {config['current_stage']}")
        return 0

    required = stages[stage].get("required_gates", [])
    unknown = sorted(set(args.skip) - set(required))
    if unknown:
        print(f"[ERROR] --skip names gate(s) not required at stage {stage!r}: {', '.join(unknown)}")
        return 2

    failures: list[str] = []
    print(f"Running lifecycle gates for stage: {stage}")
    for name in required:
        if name in args.skip:
            print(f"[SKIP] {name} (enforced elsewhere; requested with --skip)\n")
            continue
        gate = gates.get(name)
        if not isinstance(gate, dict) or not isinstance(gate.get("command"), list):
            print(f"[ERROR] gate {name!r} has no valid command")
            failures.append(name)
            continue
        command = gate["command"]
        print(f"[GATE] {name}\n  {gate.get('description', '').strip()}\n  command: {' '.join(command)}")
        result = subprocess.run(command, cwd=REPO_ROOT)
        print(f"[{'PASS' if result.returncode == 0 else 'FAIL'}] {name}\n")
        if result.returncode != 0:
            failures.append(name)
    if failures:
        print(f"[SUMMARY] FAILED ({len(failures)}): {', '.join(failures)}")
        return 1
    skipped = f", {len(args.skip)} skipped" if args.skip else ""
    print(f"[SUMMARY] PASSED ({len(required) - len(set(args.skip))} gate(s){skipped})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
