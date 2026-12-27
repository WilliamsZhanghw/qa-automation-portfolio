# QA Automation Portfolio: Williams Zhang

[![Web E2E](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/web-e2e.yml/badge.svg)](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/web-e2e.yml)
[![API Tests](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/api-tests.yml/badge.svg)](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/api-tests.yml)
[![Mobile](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/mobile-maestro.yml/badge.svg)](https://github.com/WilliamsZhanghw/qa-automation-portfolio/actions/workflows/mobile-maestro.yml)

QA Lead / SDET with 12+ years in testing, at Alibaba.com, Huawei and a SaaS company.
This repo shows how I build test automation, using the same stack I use at work, applied to **public practice apps** so every line can be shared and run.

| Layer | Tool | Target | Size | Highlights |
|---|---|---|---|---|
| [Web E2E](web-e2e) | Playwright + TypeScript | [Swag Labs](https://www.saucedemo.com) store | 27 tests × 4 browsers / devices | Page Objects + fixtures, login once via storageState, accessibility (axe) and visual checks, known defects pinned with `test.fail` |
| [API](api-tests) | pytest + requests + JSON Schema, and [Bruno](https://www.usebruno.com) | [Restful-Booker](https://restful-booker.herokuapp.com) | 34 pytest tests, 9-request Bruno chain | Factory fixtures create and clean up their own data, contract tests, 403 auth matrix, 2 real API defects pinned as 4 strict `xfail` cases |
| [Mobile](mobile-maestro) | Maestro | Sauce Labs My Demo App (Android) | 7 flows + 1 known-defect flow | Reusable subflows, `clearState` isolation, data-driven runs, **found a reproducible crash** in the app |
| CI | GitHub Actions | — | 3 workflows | Web and API run on every push that touches them, and daily; mobile runs on an emulator on demand; reports uploaded as artifacts |

## Bugs this suite found
Practice apps still have real bugs. The suites found these and wrote each one up as a reproducible report:
- **Mobile app crash.** Opening certain catalog products crashes the app (`ArrayIndexOutOfBoundsException` / `NullPointerException`). Isolated to grid position, not to the product. [Bug report](mobile-maestro/README.md#defects-found).
- **API returns 500 on invalid input** instead of 400 (3 cases), and the **check-in date filter skips bookings that start on the given date**. Pinned as strict `xfail`, so CI turns red when the API gets fixed. [Details](api-tests/README.md).
- **Web `problem_user` defects:** wrong product images and broken sorting, documented as expected failures. [Details](web-e2e/README.md).

## How I think about testing
- **Isolation first.** Every test creates its own data and leaves nothing behind; no test depends on another or on pre-existing IDs.
- **Fix flakiness, don't retry it away.** The web suite had a 1-in-16 race on the checkout page. It was fixed with a proper wait (40/40 passes after), not with blanket retries.
- **Known defects are tests too.** Pinning them as expected failures keeps CI green today and flags the fix tomorrow.
- **Evidence over opinion.** Every failure carries a trace, payload log or screenshot.

## More
- [Case studies](docs/case-studies.md): real problems from Alibaba.com, Huawei and my current role, such as a 70% cut in test time, zero financial loss on money flows, and proving an integration bug's root cause by differential testing.
- [AI-assisted testing](docs/ai-assisted-testing.md): how I run a Claude Code agent team (designer, executor, root-cause analyst, independent reviewer) with guardrails.

## Run it
Each folder has its own README. Quick start:
```bash
# Web
cd web-e2e && npm ci && npx playwright install && npm test
# API
cd api-tests/pytest && python3 -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && pytest
cd api-tests/bruno && bru run --env public
# Mobile (Android emulator running, Maestro installed)
cd mobile-maestro && scripts/get-app.sh && scripts/run.sh
```

---
[LinkedIn](https://www.linkedin.com/in/hongwei-zhang-bb77255b)
