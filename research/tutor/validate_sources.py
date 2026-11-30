"""Validate proposed tutor content provenance; does not certify linguistic truth."""
import json
import sys
from pathlib import Path

def validate(registry, items):
    sources = {s["id"]: s for s in registry["sources"]}
    errors = []
    for i, item in enumerate(items):
        prefix = f"item {i + 1}"
        source = sources.get(item.get("source"))
        action = item.get("action")
        if source is None:
            errors.append(f"{prefix}: unknown source")
            continue
        if action not in ("reference", "import", "collect"):
            errors.append(f"{prefix}: unknown action")
        elif action == "import" and source.get("allowImport") is not True:
            errors.append(f"{prefix}: import prohibited")
        elif action == "collect" and source.get("allowAutomatedCollection") is not True:
            errors.append(f"{prefix}: collection prohibited")
        if action in ("import", "collect") and not source.get("permissionEvidence"):
            errors.append(f"{prefix}: permission evidence missing")
        region = item.get("region")
        if region and region not in source.get("regionalEvidence", []):
            errors.append(f"{prefix}: unsupported regional attribution")
        if not item.get("evidence"):
            errors.append(f"{prefix}: evidence missing")
    return errors

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python validate_sources.py proposed_items.json")
    registry = json.loads(Path(__file__).with_name("source_registry.json").read_text())
    items = json.loads(Path(sys.argv[1]).read_text())
    errors = validate(registry, items)
    if errors:
        sys.exit("\n".join(errors))
    print("Source policy checks passed; linguistic review still required.")
