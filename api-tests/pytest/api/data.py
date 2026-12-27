"""Test data builders. Unique names keep parallel runs and shared-server data apart."""
from __future__ import annotations

import uuid


def unique_suffix() -> str:
    return uuid.uuid4().hex[:8]


def booking_payload(**overrides) -> dict:
    sfx = unique_suffix()
    payload = {
        "firstname": f"Qa{sfx}",
        "lastname": f"Portfolio{sfx}",
        "totalprice": 150,
        "depositpaid": True,
        "bookingdates": {"checkin": "2031-03-10", "checkout": "2031-03-14"},
        "additionalneeds": "Breakfast",
    }
    payload.update(overrides)
    return payload
