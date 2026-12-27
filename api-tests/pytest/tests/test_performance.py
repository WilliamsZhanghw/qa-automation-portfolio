import os

import pytest

SLA_SECONDS = float(os.getenv("API_SLA_SECONDS", "5"))  # lenient: free Heroku dyno


@pytest.mark.perf
@pytest.mark.parametrize("endpoint", ["ping", "list", "get"])
def test_response_time_within_sla(client, request, endpoint):
    if endpoint == "get":
        booking_id, _ = request.getfixturevalue("booking")  # only this case needs test data
        resp = client.get_booking(booking_id)
    elif endpoint == "ping":
        resp = client.ping()
    else:
        resp = client.list_bookings(firstname="nobody-zz")
    elapsed = resp.elapsed.total_seconds()
    assert elapsed < SLA_SECONDS, f"{endpoint} took {elapsed:.2f}s (SLA {SLA_SECONDS}s)"
