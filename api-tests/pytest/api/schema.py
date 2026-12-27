"""JSON Schema contract checks. Schemas live in ../schemas and may $ref each other."""
from __future__ import annotations

import json
from pathlib import Path

from jsonschema import Draft202012Validator, FormatChecker
from referencing import Registry, Resource

SCHEMA_DIR = Path(__file__).resolve().parent.parent / "schemas"


def _load(name: str) -> dict:
    return json.loads((SCHEMA_DIR / name).read_text())


_registry = Registry().with_resources(
    (p.name, Resource.from_contents(_load(p.name))) for p in SCHEMA_DIR.glob("*.json")
)


def assert_matches_schema(instance, schema_name: str) -> None:
    validator = Draft202012Validator(_load(schema_name), registry=_registry, format_checker=FormatChecker())
    errors = sorted(validator.iter_errors(instance), key=lambda e: list(e.path))
    assert not errors, f"{schema_name} violations:\n" + "\n".join(
        f"  at {'/'.join(map(str, e.path)) or '<root>'}: {e.message}" for e in errors
    )
