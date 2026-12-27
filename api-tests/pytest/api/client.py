"""Thin HTTP client for the Restful-Booker API.

Keeps tests readable (``client.create_booking(payload)``) and records every
request/response so a failing test can print exactly what went over the wire.
"""
from __future__ import annotations

import logging
import os
from collections import deque

import requests

log = logging.getLogger("api")

DEFAULT_BASE_URL = "https://restful-booker.herokuapp.com"
DEFAULT_TIMEOUT = float(os.getenv("API_TIMEOUT", "30"))


class BookerClient:
    def __init__(self, base_url: str | None = None, timeout: float = DEFAULT_TIMEOUT):
        self.base_url = (base_url or os.getenv("BASE_URL") or DEFAULT_BASE_URL).rstrip("/")
        self.timeout = timeout
        self.session = requests.Session()
        self.session.headers.update({"Accept": "application/json", "Content-Type": "application/json"})
        self.history: deque[str] = deque(maxlen=10)

    # --- low level -------------------------------------------------------
    def request(self, method: str, path: str, *, token: str | None = None, **kwargs) -> requests.Response:
        headers = kwargs.pop("headers", {})
        if token is not None:
            headers["Cookie"] = f"token={token}"
        url = f"{self.base_url}{path}"
        resp = self.session.request(method, url, headers=headers, timeout=self.timeout, **kwargs)
        entry = (
            f"{method} {url} body={kwargs.get('json')!r} params={kwargs.get('params')!r}\n"
            f"  -> {resp.status_code} in {resp.elapsed.total_seconds():.2f}s: {resp.text[:500]}"
        )
        self.history.append(entry)
        log.info(entry)
        return resp

    # --- endpoints -------------------------------------------------------
    def ping(self):
        return self.request("GET", "/ping")

    def auth(self, username: str, password: str):
        return self.request("POST", "/auth", json={"username": username, "password": password})

    def create_booking(self, payload: dict):
        return self.request("POST", "/booking", json=payload)

    def get_booking(self, booking_id: int):
        return self.request("GET", f"/booking/{booking_id}")

    def list_bookings(self, **filters):
        return self.request("GET", "/booking", params=filters or None)

    def update_booking(self, booking_id: int, payload: dict, token: str | None):
        return self.request("PUT", f"/booking/{booking_id}", json=payload, token=token)

    def patch_booking(self, booking_id: int, payload: dict, token: str | None):
        return self.request("PATCH", f"/booking/{booking_id}", json=payload, token=token)

    def delete_booking(self, booking_id: int, token: str | None):
        return self.request("DELETE", f"/booking/{booking_id}", token=token)
