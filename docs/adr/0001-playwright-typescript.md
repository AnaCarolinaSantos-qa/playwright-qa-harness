# ADR 0001: Playwright with TypeScript

- Status: accepted
- Date: 2026-12-14

## Context

The harness must cover API, UI and accessibility in one codebase, run in parallel in CI and produce reports that help diagnose failures.

## Decision

Use Playwright Test with TypeScript in strict mode.

## Consequences

- One runner for API (`APIRequestContext`) and UI, sharing fixtures, data and reports.
- Built-in parallelism, retries, traces, video and HTML report; no extra plugins for the basics.
- Cross-browser runs (Chromium, Firefox; WebKit later) with the same tests.
- Strict typing catches broken page objects and clients at compile time.
