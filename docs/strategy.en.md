# Test strategy

[Português](strategy.md)

## Goal

Give fast, reliable feedback on the journeys that matter most to shoppers: creating an account, signing in, finding products and building a basket. Every failure should make it clear what broke and in which layer.

## Scope

| In                                                               | Out                                              |
| ---------------------------------------------------------------- | ------------------------------------------------ |
| Authentication (sign up, sign in, sign out, invalid credentials) | Juice Shop's deliberate vulnerabilities          |
| Catalog and search                                               | Admin area and score-board challenges            |
| Basket (add, change, remove)                                     | External integrations (Google sign-in, passkeys) |
| Basic access control                                             | Code coverage of the application                 |
| Accessibility of the main pages                                  | Performance (on the roadmap)                     |

## Risk analysis

Requirements live in `coverage/requirements.json`, each with an area and a risk level. Risk sets the depth:

- **High** (authentication, catalog, add to basket, access control, checkout): covered in both API and UI, with at least one `@smoke` test.
- **Medium**: covered in the cheapest layer that proves the behaviour, usually the API.
- **Low**: one API test for the main path.

## Layers

| Layer         | What it checks                                                    | Why                                  |
| ------------- | ----------------------------------------------------------------- | ------------------------------------ |
| API           | Business rules, contracts (zod), status codes, negative scenarios | Fast, stable and precise to diagnose |
| UI            | End-to-end journeys, front-end and API integration                | Proves users can finish the task     |
| Accessibility | Serious or critical WCAG 2.1 A/AA violations                      | Access barriers are defects too      |

Rule of thumb: **each rule is checked once, in the cheapest layer that proves it**. The UI does not repeat validations the API already covers; it confirms the journey works.

## Test data

- Every test creates its own user with `buildUser()`. Emails use the reserved `.test` domain (RFC 2606) and never belong to a real person.
- Catalog reference data lives in `src/data/catalog.ts`, in one place, to ease upgrades of the application.
- The application runs in a disposable container, so there is no manual clean-up between runs.

## Preventing flakiness

- Locators by role and accessible name, matching what users see.
- Playwright's auto-waiting assertions; `waitForTimeout` is banned by ESLint.
- Welcome banners and cookie notices are dismissed with cookies, not clicks.
- CI allows 1 retry and keeps a trace of the first failure. A test that only passes on retry is counted as _flaky_ and shows up on the dashboard for investigation. Retries do not hide the problem.

## Accessibility with a baseline

Juice Shop already has some known violations. They are recorded in `coverage/a11y-baseline.json`, and a test fails only when a **new** serious or critical violation appears. The check runs in the pipeline without staying red forever, and the list of debts stays visible on the dashboard.

## Pipeline quality gates

A PR is ready only when:

1. Lint, type checking and formatting pass.
2. The API suite, the UI on Chromium and Firefox, and accessibility pass, each in its own workflow.
3. No covered requirement moves to "failing".

## Tracked metrics

| Metric               | Source                           | Purpose               |
| -------------------- | -------------------------------- | --------------------- |
| Pass rate            | Playwright JSON report           | Overall suite health  |
| Flaky tests          | Tests that passed only on retry  | Test reliability      |
| Duration             | JSON report                      | Cost of feedback      |
| Requirement coverage | `covers()` annotations × catalog | Traceability and gaps |
| Endpoint coverage    | API client calls × catalog       | API surface exercised |

Everything is published to the GitHub Pages dashboard with history, and the daily run keeps the numbers current even without commits.
