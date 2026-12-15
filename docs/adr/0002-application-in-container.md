# ADR 0002: Application under test in a pinned container

- Status: accepted
- Date: 2026-12-14

## Context

Public demo websites change without notice, share data between visitors and apply rate limits. That makes tests flaky for reasons unrelated to the code under test.

## Decision

Run OWASP Juice Shop from the official Docker image pinned to `v20.5.0`, locally (`docker compose`) and in CI (service container).

## Consequences

- Deterministic runs: same version, fresh data on every CI run.
- No dependency on third-party uptime.
- Upgrading the application is an explicit change (image tag + `src/data/catalog.ts` + accessibility baseline), reviewed in a PR.
