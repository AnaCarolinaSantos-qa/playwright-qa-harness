# Test plans

Markdown test plans written by the `playwright-test-planner` agent (or by hand) live here.
The `playwright-test-generator` agent turns each scenario into a spec under `tests/`.

Conventions for a plan:

- Use `tests/ui/seed.spec.ts` as the seed: it starts signed in as a fresh synthetic user.
- Name the requirement each scenario covers (an id from `coverage/requirements.json`) so the generated test can declare it with `covers()`.
- Keep scenarios independent: each one creates its own data.
