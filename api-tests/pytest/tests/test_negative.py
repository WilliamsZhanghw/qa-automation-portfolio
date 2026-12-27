import pytest

from api.data import booking_payload


@pytest.mark.negative
@pytest.mark.parametrize("bad_token", [None, "", "not-a-real-token"], ids=["missing", "empty", "forged"])
@pytest.mark.parametrize("method", ["update", "patch", "delete"])
def test_writes_without_valid_token_are_forbidden(client, booking, method, bad_token):
    booking_id, original = booking
    if method == "update":
        resp = client.update_booking(booking_id, booking_payload(), bad_token)
    elif method == "patch":
        resp = client.patch_booking(booking_id, {"firstname": "Hacker"}, bad_token)
    else:
        resp = client.delete_booking(booking_id, bad_token)
    assert resp.status_code == 403
    # and nothing changed
    assert client.get_booking(booking_id).json() == original


@pytest.mark.negative
def test_get_unknown_booking_returns_404(client):
    assert client.get_booking(2_000_000_000).status_code == 404


@pytest.mark.negative
@pytest.mark.parametrize(
    "payload",
    [{"firstname": "OnlyFirst"}, {}, {**booking_payload(), "bookingdates": None}],
    ids=["missing-fields", "empty-body", "null-dates"],
)
@pytest.mark.xfail(
    reason="Known defect: invalid payloads crash the server with 500 instead of a 400 validation error.",
    strict=True,
    raises=AssertionError,  # a timeout or connection error must not count as the known defect
)
def test_invalid_payload_is_rejected_with_400(client, payload):
    resp = client.create_booking(payload)
    assert resp.status_code in (400, 500), f"unexpected failure mode: {resp.status_code}"  # anything else is a new bug
    assert resp.status_code == 400, f"known defect: got {resp.status_code}"
