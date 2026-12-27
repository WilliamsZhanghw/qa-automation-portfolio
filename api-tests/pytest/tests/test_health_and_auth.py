import pytest


@pytest.mark.smoke
def test_ping_returns_201(client):
    # Restful-Booker answers health checks with 201 Created (documented quirk).
    assert client.ping().status_code == 201


@pytest.mark.smoke
def test_auth_with_valid_credentials_returns_token(token):
    assert isinstance(token, str) and len(token) >= 10


@pytest.mark.negative
@pytest.mark.parametrize(
    "username,password",
    [("admin", "wrong"), ("nobody", "password123"), ("", "")],
    ids=["wrong-password", "unknown-user", "empty"],
)
def test_auth_with_bad_credentials_gives_no_token(client, username, password):
    resp = client.auth(username, password)
    # The API returns 200 with a reason instead of 401. We assert the behaviour
    # clients rely on: no token, clear reason.
    assert resp.status_code == 200
    body = resp.json()
    assert "token" not in body
    assert body == {"reason": "Bad credentials"}
