# API Tests — Restful-Booker

Two complementary suites for the public practice API
[Restful-Booker](https://restful-booker.herokuapp.com) (a hotel-booking REST service with token auth):

| Suite | Tool | Purpose |
|---|---|---|
| [`pytest/`](pytest) | Python, pytest, requests, jsonschema | Code-first regression suite: contract, functional, negative and SLA checks, run in CI |
| [`bruno/`](bruno) | [Bruno](https://www.usebruno.com) collection | End-to-end request chain that doubles as living API docs; open it in the Bruno app for exploratory testing, or run it headless in CI |

## What is covered

| Area | pytest | Bruno |
|---|---|---|
| Health check (`GET /ping`) | ✓ | ✓ |
| Auth: valid credentials → token; bad credentials → no token | ✓ (3 data-driven cases) | ✓ |
| Create booking + JSON Schema contract | ✓ | ✓ (field asserts) |
| Data variants (no deposit, zero/large price, empty field, Unicode names) | ✓ parametrized | |
| Get by id | ✓ | ✓ |
| Filter by name, by date range | ✓ | |
| Full update (`PUT`) and partial update (`PATCH`) | ✓ | ✓ |
| Delete, then `404` | ✓ | ✓ |
| Writes with missing / empty / forged token → `403`, data unchanged | ✓ (3 × 3 matrix) | ✓ |
| Unknown id → `404` | ✓ | |
| Response-time SLA | ✓ (`perf` marker) | ✓ |
| Known defects pinned as strict `xfail` | ✓ (4) | |

Last local run: **pytest 30 passed, 4 xfailed (~7 s); Bruno 9 requests, 8 tests, 20 assertions, all passed (~2 s).**

## Design notes

- **Every test owns its data.** A `booking_factory` fixture creates bookings with unique names and deletes all of them at teardown. No test depends on pre-existing ids, so the suite is safe on a shared public server that is reset regularly, and tests can run in any order.
- **Contract tests.** Responses are validated against JSON Schemas in [`pytest/schemas/`](pytest/schemas) (`additionalProperties: false`, date formats), so a silently added, renamed or retyped field fails the build.
- **Known defects are pinned, not ignored.** Two real API bugs are marked `xfail(strict=True)` with the reason:
  - invalid payloads return `500` instead of a `400` validation error;
  - the `checkin` filter is exclusive (`>`), not inclusive.

  `strict=True` makes the test fail once the bug is fixed, so the marker never goes stale.
- **Assert the behaviour clients rely on.** Some API quirks are asserted as-is and commented: `/ping` and `DELETE` return `201`, and bad login returns `200` with a reason. Changing them would break existing clients, so a change should fail loudly.
- **Debuggable failures.** The client wrapper keeps the last 10 HTTP exchanges. On failure they are attached to the test report (method, URL, body, status, timing, response).
- **Robust against a slow free host.** There is a request timeout (default 30 s, `API_TIMEOUT`), and the SLA threshold is lenient (5 s, `API_SLA_SECONDS`). A session-level health check stops the run early with a clear message if the service is down, instead of producing dozens of confusing failures.
- **Why both pytest and Bruno?** pytest is the place for logic: fixtures, parametrization, schema validation, xfail bookkeeping. Bruno collections are plain-text files in git: reviewable in PRs, runnable by anyone in a GUI without writing code, and the same files run headless in CI. They suit manual and exploratory work, and onboarding.

## How to run

### pytest

```bash
cd api-tests/pytest
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt

.venv/bin/python -m pytest                 # everything
.venv/bin/python -m pytest -m smoke        # quick health + core flow
.venv/bin/python -m pytest -m "not perf"   # skip timing checks
```

Reports go to `pytest/reports/report.html` (self-contained HTML) and `pytest/reports/junit.xml` (for CI).

Environment variables (all optional):

| Variable | Default |
|---|---|
| `BASE_URL` | `https://restful-booker.herokuapp.com` |
| `BOOKER_USER` / `BOOKER_PASSWORD` | `admin` / `password123` (public demo credentials) |
| `API_TIMEOUT` | `30` seconds |
| `API_SLA_SECONDS` | `5` seconds |

### Bruno

Needs the Bruno CLI: `npm i -g @usebruno/cli`.

```bash
cd api-tests/bruno
bru run --env public
bru run --env public --reporter-junit reports/junit.xml --reporter-html reports/report.html
```

Requests run in sequence. `02` stores the auth token and `03` stores the new `bookingid` as runtime variables with post-response scripts. Later requests reuse them, and `08`/`09` clean up and verify the deletion. To explore manually, open the folder in the Bruno desktop app and select the `public` environment.

## Layout

```
api-tests/
├── pytest/
│   ├── api/            client.py (HTTP wrapper + history), data.py (builders), schema.py (validator)
│   ├── schemas/        JSON Schemas (booking, create response, id list)
│   ├── tests/          conftest.py + health/auth, CRUD, negative, performance
│   ├── pytest.ini      markers, strict xfail, report options
│   └── requirements.txt
└── bruno/
    ├── bruno.json, collection.bru (shared headers)
    ├── environments/public.bru
    └── booking/01-ping … 09-get-deleted-booking
```
