# ADR 0003: Self-built metrics dashboard on GitHub Pages

- Status: accepted
- Date: 2026-12-14

## Context

Suite health and coverage should be visible without running anything, and should stay current. Options considered: Allure with history, a hosted service, or a small script over Playwright's JSON report.

## Decision

A dependency-free Node script (`scripts/build-metrics.mjs`) reads the JSON report and the coverage catalogs and generates `metrics.json`, `history.json`, shields.io badges and a static dashboard. The `quality-dashboard.yml` workflow runs every project in parallel jobs, merges their blob reports with `playwright merge-reports`, runs the script on `main` (push and a daily schedule) and deploys the result to GitHub Pages together with the Playwright HTML report. The previous `history.json` is downloaded from the published site and extended.

## Consequences

- No Java runtime or external service; the logic is small and reviewable.
- Requirement and endpoint coverage are first-class metrics, which generic reporters do not provide.
- History lives in the published site; if Pages is reset, history restarts from zero.
- Requires GitHub Pages to be enabled with "GitHub Actions" as the source.
