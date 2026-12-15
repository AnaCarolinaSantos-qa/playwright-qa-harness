# playwright-qa-harness

[![Static checks](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/static-checks.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/static-checks.yml)
[![API tests](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/api-tests.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/api-tests.yml)
[![UI tests](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/ui-tests.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/ui-tests.yml)
[![Accessibility](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/accessibility.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/accessibility.yml)
[![Quality dashboard](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/quality-dashboard.yml/badge.svg)](https://github.com/AnaCarolinaSantos-qa/playwright-qa-harness/actions/workflows/quality-dashboard.yml)
![Tests](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Ftests.json)
![Pass rate](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fpass-rate.json)
![Flaky](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fflaky.json)
![Requirement coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Frequirements.json)
![Endpoint coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fanacarolinasantos-qa.github.io%2Fplaywright-qa-harness%2Fbadges%2Fendpoints.json)

[Português](README.md) · **English**

Test automation harness built with **Playwright + TypeScript** that covers the **API, UI and accessibility** layers of a real web application, with quality metrics published and refreshed daily.

📊 **[Quality dashboard](https://anacarolinasantos-qa.github.io/playwright-qa-harness/)**: pass-rate and duration trends, requirement and endpoint coverage, flaky tests, run history and the full Playwright report of the latest run. It is published to GitHub Pages by the `quality-dashboard.yml` workflow, and the metric badges above read their data from that site.

## What is tested

| Suite         | Playwright project          | Tests         | Coverage                                                                                                                                                                                       |
| ------------- | --------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API           | `api`                       | 15            | Sign up, duplicate email, valid and invalid sign in, security questions, catalog and search with contracts (zod), reviews, basket (add, change quantity, remove) and blocking anonymous access |
| UI            | `ui-chromium`, `ui-firefox` | 9 per browser | Sign up, sign in, sign-in error, sign out, search with and without results, add to and remove from the basket, and the agents' _seed_ test                                                     |
| Accessibility | `a11y`                      | 3             | Sign-in, registration and catalog pages with axe-core (WCAG 2.1 A/AA) and a baseline of known issues                                                                                           |

Each full run executes 36 tests. The only catalog requirement without a test yet is checkout (`CHK-01`), which is on the roadmap.

## Application under test

[OWASP Juice Shop](https://github.com/juice-shop/juice-shop) `v20.5.0` (MIT license), an online shop with an Angular front end and a REST API. It runs in a Docker container pinned to a fixed version, both locally and in CI. Tests therefore do not depend on a third-party website, on other users' data or on rate limits, and results are reproducible.

> Juice Shop is intentionally insecure because it is a security training target. This harness tests the application's **functional behaviour**. Finding its deliberate vulnerabilities is out of scope.

## Stack

| Layer         | Tools                                                                     |
| ------------- | ------------------------------------------------------------------------- |
| Tests         | Playwright Test, TypeScript (strict)                                      |
| API contracts | zod                                                                       |
| Test data     | @faker-js/faker, factories                                                |
| Accessibility | axe-core (`@axe-core/playwright`), WCAG 2.1 A/AA                          |
| Code quality  | ESLint (`typescript-eslint`, `eslint-plugin-playwright`), Prettier, `tsc` |
| CI/CD         | GitHub Actions, GitHub Pages                                              |
| Application   | Docker / Docker Compose                                                   |

## Architecture

```mermaid
flowchart LR
  subgraph tests[Specs]
    A[tests/api]
    U[tests/ui]
    X[tests/a11y]
  end
  F[fixtures<br/>API session, pages, clients]
  C[API clients<br/>+ zod schemas]
  P[Page objects<br/>+ components]
  D[Data factories]
  APP[(Juice Shop<br/>Docker)]
  A --> F
  U --> F
  X --> F
  F --> C
  F --> P
  F --> D
  C --> APP
  P --> APP
```

```
├── .claude/agents/            # Playwright test agents (planner, generator, healer)
├── .github/workflows/
│   ├── _playwright.yml        # reusable job: app + one project + blob report
│   ├── static-checks.yml      # ESLint, tsc, Prettier
│   ├── api-tests.yml          # api project
│   ├── ui-tests.yml           # ui-chromium and ui-firefox projects
│   ├── accessibility.yml      # a11y project
│   └── quality-dashboard.yml  # every suite + GitHub Pages publishing
├── coverage/
│   ├── requirements.json      # requirement and risk catalog
│   ├── endpoints.json         # in-scope endpoint catalog
│   └── a11y-baseline.json     # accessibility issues that already exist in the app
├── docs/
│   ├── strategy.md            # test strategy (PT)
│   ├── strategy.en.md         # test strategy (EN)
│   └── adr/                   # architecture decision records
├── scripts/build-metrics.mjs  # builds metrics, history, badges and the dashboard
├── specs/                     # markdown test plans for the agents
├── src/
│   ├── a11y/                  # axe check with baseline
│   ├── api/clients/           # one client per resource, records called endpoints
│   ├── api/schemas/           # response contracts (zod)
│   ├── config/                # environment-driven configuration
│   ├── data/                  # factories and reference data
│   ├── fixtures/              # Playwright fixtures and the covers() helper
│   └── ui/                    # page objects (pages/) and components (components/)
├── tests/
│   ├── api/                   # authentication, catalog, basket, access control
│   ├── ui/                    # user journeys + agents' seed
│   └── a11y/                  # accessibility of the main pages
├── .mcp.json                  # Playwright test MCP server
├── CLAUDE.md                  # project guide for agents
├── docker-compose.yml         # Juice Shop v20.5.0 with healthcheck
└── playwright.config.ts       # api, ui-chromium, ui-firefox and a11y projects
```

## Strategy at a glance

The full strategy is in [docs/strategy.en.md](docs/strategy.en.md). Key points:

- **Test pyramid.** Most rules are verified through the API, which is fast and stable. The UI covers the journeys users actually take.
- **Set up through the API, verify through the UI.** Users are created and signed in through the API and the session is injected into the browser. A UI test spends time only on what it is testing.
- **Data isolation.** Every test creates its own synthetic user (reserved `.test` domain). Tests have no order and all run in parallel.
- **Contracts, not just status codes.** API responses are validated with zod schemas. A contract change fails the test with the exact list of mismatching fields.
- **Traceability.** Each test declares the requirements it covers with `covers('AUTH-01')`. The pipeline matches this against the catalog and shows what is covered, failing or missing.
- **Fighting flakiness.** Role-based locators, no fixed waits (`waitForTimeout` is banned by lint), retries only in CI, and a test that only passes on retry is reported as _flaky_ on the dashboard.

## Running locally

Prerequisites: Node.js 22+ and Docker.

```bash
npm ci
npx playwright install --with-deps chromium firefox
npm run app:up          # starts Juice Shop at http://localhost:3000
npm test                # every project: api, ui-chromium, ui-firefox, a11y
npm run app:down
```

| Script                                        | What it does                                      |
| --------------------------------------------- | ------------------------------------------------- |
| `npm run test:api`                            | API suite only                                    |
| `npm run test:ui`                             | UI on Chromium                                    |
| `npm run test:a11y`                           | accessibility (axe-core)                          |
| `npm run test:smoke`                          | tests tagged `@smoke`                             |
| `npm run report`                              | opens the Playwright HTML report                  |
| `npm run metrics`                             | builds the dashboard locally at `site/index.html` |
| `npm run lint` / `typecheck` / `format:check` | static checks                                     |

Optional environment variables: `BASE_URL` (default `http://localhost:3000`), `PW_CHROMIUM_EXECUTABLE` (preinstalled Chromium) and `PW_VIDEO=off` (no video recording).

## CI pipelines

Each concern has its own workflow, and jobs run in parallel:

| Workflow                | When it runs                     | What it does                                                                            |
| ----------------------- | -------------------------------- | --------------------------------------------------------------------------------------- |
| `static-checks.yml`     | Pull request                     | ESLint, `tsc` and Prettier                                                              |
| `api-tests.yml`         | Pull request that changes code   | `api` project, no browser install                                                       |
| `ui-tests.yml`          | Pull request that changes code   | `ui-chromium` and `ui-firefox` in parallel (matrix)                                     |
| `accessibility.yml`     | Pull request that changes code   | `a11y` project (axe-core on Chromium), separate from functional UI                      |
| `quality-dashboard.yml` | Push to `main`, daily and manual | Every suite in parallel, merges the reports and publishes the dashboard to GitHub Pages |
| `_playwright.yml`       | Reusable                         | Starts Juice Shop as a service, runs one project and uploads a blob report              |

Optimizations: npm and Playwright browser caches (keyed by Playwright version), only the needed browser is installed, documentation-only PRs skip the test runs, superseded runs of the same PR are cancelled, and reports from parallel jobs are merged with `playwright merge-reports`.

## Metrics and coverage

The **Quality dashboard** workflow runs on every push to `main` and **daily at 09:00 UTC**. On every run, `scripts/build-metrics.mjs` reads the Playwright JSON report and publishes to GitHub Pages:

- **Pass rate, duration and flaky tests**, with the history of the last 120 runs.
- **Requirement and risk coverage**: share of `coverage/requirements.json` covered by passing tests, with the list of gaps.
- **Endpoint coverage**: share of `coverage/endpoints.json` exercised by the API clients (each client records the endpoints it calls).
- **Badges** in shields.io format and a summary in the GitHub Actions job summary.

What is **not** measured: code coverage of Juice Shop. The application is third-party and is not instrumented here, so a line-coverage number would not be honest. Requirements, risks and endpoints say more about what users get.

Current gaps show up on the dashboard itself, such as the checkout flow (`CHK-01`), which is on the roadmap.

To see the dashboard locally without publishing anything, run the tests and then `npm run metrics`, which writes `site/index.html`.

## Working with AI agents

The repository ships Playwright's official [test agents](https://playwright.dev/docs/test-agents), generated with `npx playwright init-agents --loop=claude`:

- **planner** explores the application and writes test plans in `specs/`;
- **generator** turns a plan into runnable specs;
- **healer** runs failing tests and proposes fixes.

They use Playwright's test MCP server (`.mcp.json`) and start from `tests/ui/seed.spec.ts`, which opens the catalog signed in as a synthetic user. [CLAUDE.md](CLAUDE.md) summarizes the project's commands, layout and conventions for any agent. Start the application with `npm run app:up` before using the agents.

## Adding a test

1. Use the fixtures from `@src/fixtures` (`session`, `authenticatedPage`, page objects and clients).
2. Declare what the test covers: `{ tag: ['@smoke'], annotation: covers('BSK-02') }`. New requirements go in `coverage/requirements.json`.
3. Follow Arrange / Act / Assert, prepare data through the API and verify through the layer under test.
4. Before opening a PR, run `npm run lint && npm run typecheck && npm run format:check` and check stability with `npx playwright test <file> --repeat-each=5`.

## Roadmap

- [ ] Full checkout with address and payment (`CHK-01`)
- [ ] Visual regression tests
- [ ] k6 load tests on critical endpoints
- [ ] More browsers (WebKit) and a mobile viewport

## License

[MIT](LICENSE). OWASP Juice Shop is an independent project distributed under its own MIT license.
