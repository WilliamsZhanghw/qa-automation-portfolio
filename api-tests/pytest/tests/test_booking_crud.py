import pytest

from api.data import booking_payload
from api.schema import assert_matches_schema


@pytest.mark.smoke
def test_create_booking_matches_contract(client, token):
    payload = booking_payload()
    resp = client.create_booking(payload)
    assert resp.status_code == 200
    body = resp.json()
    try:
        assert_matches_schema(body, "create_booking_response.json")
        assert body["booking"] == payload
    finally:
        client.delete_booking(body["bookingid"], token)


@pytest.mark.regression
@pytest.mark.parametrize(
    "overrides",
    [
        {"depositpaid": False},
        {"totalprice": 0},
        {"totalprice": 99999},
        {"additionalneeds": ""},
        {"firstname": "José", "lastname": "Müller-李"},
    ],
    ids=["no-deposit", "zero-price", "large-price", "empty-needs", "unicode-names"],
)
def test_create_booking_data_variants_round_trip(client, booking_factory, overrides):
    booking_id, payload = booking_factory(**overrides)
    resp = client.get_booking(booking_id)
    assert resp.status_code == 200
    assert resp.json() == payload


@pytest.mark.regression
def test_get_booking_by_id(client, booking):
    booking_id, payload = booking
    resp = client.get_booking(booking_id)
    assert resp.status_code == 200
    assert_matches_schema(resp.json(), "booking.json")
    assert resp.json() == payload


@pytest.mark.regression
def test_filter_by_name_finds_only_our_booking(client, booking):
    booking_id, payload = booking
    resp = client.list_bookings(firstname=payload["firstname"], lastname=payload["lastname"])
    assert resp.status_code == 200
    assert_matches_schema(resp.json(), "booking_id_list.json")
    assert [b["bookingid"] for b in resp.json()] == [booking_id]


@pytest.mark.regression
def test_filter_by_date_range_includes_booking(client, booking):
    booking_id, _ = booking  # checkin 2031-03-10, checkout 2031-03-14
    resp = client.list_bookings(checkin="2031-03-09", checkout="2031-03-15")
    assert resp.status_code == 200
    assert booking_id in {b["bookingid"] for b in resp.json()}


@pytest.mark.regression
@pytest.mark.xfail(
    reason="Known defect: checkin filter is exclusive (checkin > date) though docs imply >=. "
    "strict=True makes this test fail loudly once the API is fixed.",
    strict=True,
    raises=AssertionError,  # a timeout or connection error must not count as the known defect
)
def test_filter_by_exact_checkin_date_is_inclusive(client, booking):
    booking_id, _ = booking
    resp = client.list_bookings(checkin="2031-03-10")
    assert booking_id in {b["bookingid"] for b in resp.json()}


@pytest.mark.regression
def test_full_update_replaces_booking(client, token, booking):
    booking_id, _ = booking
    new = booking_payload(totalprice=420, depositpaid=False, additionalneeds="Late checkout")
    resp = client.update_booking(booking_id, new, token)
    assert resp.status_code == 200
    assert resp.json() == new
    assert client.get_booking(booking_id).json() == new


@pytest.mark.regression
def test_partial_update_changes_only_given_fields(client, token, booking):
    booking_id, original = booking
    resp = client.patch_booking(booking_id, {"firstname": "Patched", "totalprice": 77}, token)
    assert resp.status_code == 200
    expected = {**original, "firstname": "Patched", "totalprice": 77}
    assert resp.json() == expected
    assert client.get_booking(booking_id).json() == expected


@pytest.mark.regression
def test_delete_then_get_returns_404(client, token, booking_factory):
    booking_id, _ = booking_factory()
    resp = client.delete_booking(booking_id, token)
    assert resp.status_code == 201  # API quirk: 201 Created on delete
    assert client.get_booking(booking_id).status_code == 404
