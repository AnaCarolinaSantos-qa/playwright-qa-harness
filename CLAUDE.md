# playwright-qa-harness

Playwright + TypeScript test harness for OWASP Juice Shop (v20.5.0, Docker). API, UI and accessibility suites, requirement/endpoint coverage and a metrics dashboard. Human docs: `README.md` (PT), `README.en.md` (EN), `docs/strategy.en.md`.

## Commands

```bash
npm run app:up            # start Juice Shop on http://localhost:3000 (waits until healthy)
npm test                  # all projects: api, ui-chromium, ui-firefox, a11y
npm run test:api          # API only (fast, no browser)
npm run test:ui           # UI on Chromium
npm run test:a11y         # accessibility (axe-core)
npx playwright test path/to/file.spec.ts --project=ui-chromium
npx playwright test -g "test title" --repeat-each=10   # stability check
npm run lint && npm run typecheck && npm run format:check
npm run metrics           # dashboard at site/index.html from reports/results.json
npm run app:down
```

The app must be running before any test. If `curl -sf localhost:3000/rest/admin/application-version` fails, run `npm run app:up`.

## Layout

- `src/api/clients/` one client per resource, extends `BaseClient`; every call passes a catalog id like `'POST /api/Users'` that must exist in `coverage/endpoints.json`.
- `src/api/schemas/` zod contracts; parse responses with `parse(response, schema)`.
- `src/ui/pages/`, `src/ui/components/` page objects; locators by role and accessible name.
- `src/fixtures/index.ts` fixtures: `session` (new user via API), `authenticatedPage`, page objects, API clients, and `covers()`.
- `src/data/` `buildUser()` factory and catalog reference data.
- `coverage/requirements.json` requirement and risk catalog; `coverage/a11y-baseline.json` known accessibility issues.
- `tests/api`, `tests/ui`, `tests/a11y` specs. `tests/ui/seed.spec.ts` is the seed for the Playwright agents.
- `specs/` markdown test plans for the planner/generator agents.

## Rules for tests

- Import `test`, `expect`, `covers` from `@src/fixtures`, never from `@playwright/test`.
- Every test declares what it covers: `{ tag: ['@smoke'], annotation: covers('BSK-02') }`. New requirement → add it to `coverage/requirements.json` first. Use `@smoke` only for high-risk happy paths.
- Arrange through the API (`session`, `basketApi`), act and assert through the layer under test.
- Each test creates its own data; no shared users, no test order.
- No `waitForTimeout`, no `force: true`, no CSS/XPath when a role or label exists. Wait for the network response or a visible state instead (see `RegisterPage.goto`).
- Selectors and flows that more than one test needs go into a page object or client, not into the spec.
- Juice Shop is intentionally vulnerable. Test functional behaviour; do not write tests that depend on or exploit its security challenges.

## Definition of done

1. `npm run lint && npm run typecheck && npm run format:check` pass.
2. New or changed tests pass with `--repeat-each=5`.
3. If a test is flaky, find the root cause (trace: `npx playwright show-trace`); never add retries, sleeps or `test.skip` to hide it.
4. Commit messages: Conventional Commits, in English, describing the change technically.
