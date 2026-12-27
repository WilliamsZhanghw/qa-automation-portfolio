from __future__ import annotations

import os

import pytest

from api.client import BookerClient
from api.data import booking_payload

ADMIN_USER = os.getenv("BOOKER_USER", "admin")
ADMIN_PASSWORD = os.getenv("BOOKER_PASSWORD", "password123")


@pytest.fixture(scope="session")
def client() -> BookerClient:
    c = BookerClient()
    resp = c.ping()
    if resp.status_code != 201:
        pytest.exit(f"Service not healthy: GET /ping -> {resp.status_code}", returncode=3)
    return c


@pytest.fixture(scope="session")
def token(client) -> str:
    resp = client.auth(ADMIN_USER, ADMIN_PASSWORD)
    assert resp.status_code == 200, resp.text
    return resp.json()["token"]


@pytest.fixture
def booking_factory(client, token):
    """Create bookings on demand and delete every one of them after the test."""
    created: list[int] = []

    def _create(**overrides) -> tuple[int, dict]:
        payload = booking_payload(**overrides)
        resp = client.create_booking(payload)
        assert resp.status_code == 200, resp.text
        booking_id = resp.json()["bookingid"]
        created.append(booking_id)
        return booking_id, payload

    yield _create

    for booking_id in created:
        client.delete_booking(booking_id, token)  # best effort; 405 if already gone


@pytest.fixture
def booking(booking_factory):
    return booking_factory()


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """On failure, attach the last HTTP exchanges to the report."""
    outcome = yield
    rep = outcome.get_result()
    if rep.when == "call" and rep.failed and "client" in item.funcargs:
        history = "\n".join(item.funcargs["client"].history)
        rep.sections.append(("HTTP history (last 10)", history))
