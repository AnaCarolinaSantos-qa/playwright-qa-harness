#!/usr/bin/env node
/**
 * Builds the quality dashboard from a Playwright JSON report.
 *
 * Usage:
 *   node scripts/build-metrics.mjs [--results reports/results.json]
 *                                  [--history path/to/previous/history.json]
 *                                  [--out site]
 *
 * Outputs (in --out):
 *   metrics.json   metrics of this run
 *   history.json   rolling history of runs (previous history + this run)
 *   badges/*.json  shields.io endpoint badges
 *   summary.md     markdown summary (used for the GitHub Actions job summary)
 *   index.html     static dashboard
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const HISTORY_LIMIT = 120;

const args = parseArgs(process.argv.slice(2));
const resultsPath = args.results ?? 'reports/results.json';
const outDir = args.out ?? 'site';
const historyPath = args.history;

const report = readJson(resultsPath);
const requirementsCatalog = readJson('coverage/requirements.json').requirements;
const endpointCatalog = readJson('coverage/endpoints.json').endpoints;
const previousHistory = historyPath && existsSync(historyPath) ? safeHistory(historyPath) : [];

const tests = collectTests(report);
const metrics = buildMetrics(tests, report);
const history = [...previousHistory, historyEntry(metrics)].slice(-HISTORY_LIMIT);

mkdirSync(join(outDir, 'badges'), { recursive: true });
writeJson(join(outDir, 'metrics.json'), metrics);
writeJson(join(outDir, 'history.json'), history);
for (const [name, badge] of Object.entries(buildBadges(metrics))) {
  writeJson(join(outDir, 'badges', `${name}.json`), badge);
}
writeFileSync(join(outDir, 'summary.md'), renderSummary(metrics));
writeFileSync(join(outDir, 'index.html'), renderDashboard(metrics, history));

console.log(
  `Dashboard written to ${outDir}/ — ${metrics.totals.total} tests, ` +
    `${metrics.passRate}% passed, requirements ${metrics.requirements.percent}%, ` +
    `endpoints ${metrics.endpoints.percent}%`,
);

// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i += 2) out[argv[i].replace(/^--/, '')] = argv[i + 1];
  return out;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeJson(path, data) {
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
}

function safeHistory(path) {
  try {
    const data = readJson(path);
    return Array.isArray(data) ? data : [];
  } catch {
    console.warn(`Ignoring unreadable history at ${path}`);
    return [];
  }
}

/** Flattens the nested suites of the JSON reporter into one entry per test x project. */
function collectTests(rep) {
  const found = [];
  const walk = (suite, titles) => {
    for (const spec of suite.specs ?? []) {
      for (const t of spec.tests) {
        const last = t.results.at(-1);
        const annotations = [...(t.annotations ?? []), ...(last?.annotations ?? [])];
        found.push({
          title: [...titles, spec.title].filter(Boolean).join(' › '),
          file: spec.file,
          project: t.projectName,
          status: t.status, // expected | unexpected | flaky | skipped
          duration: t.results.reduce((sum, r) => sum + r.duration, 0),
          tags: spec.tags ?? [],
          requirements: unique(
            annotations.filter((a) => a.type === 'requirement').map((a) => a.description),
          ),
          endpoints: unique(
            annotations.filter((a) => a.type === 'endpoint').map((a) => a.description),
          ),
          knownA11y: unique(
            annotations.filter((a) => a.type === 'known-a11y-issue').map((a) => a.description),
          ),
        });
      }
    }
    for (const child of suite.suites ?? []) walk(child, [...titles, child.title]);
  };
  for (const suite of rep.suites) walk(suite, []);
  return found;
}

function layerOf(project) {
  if (project === 'api') return 'API';
  if (project === 'a11y') return 'A11y';
  return 'UI';
}

function unique(list) {
  return [...new Set(list)];
}

function percent(part, whole) {
  return whole === 0 ? 0 : Math.round((part / whole) * 1000) / 10;
}

function buildMetrics(all, rep) {
  const count = (status) => all.filter((t) => t.status === status).length;
  const totals = {
    total: all.length,
    passed: count('expected'),
    failed: count('unexpected'),
    flaky: count('flaky'),
    skipped: count('skipped'),
  };
  const executed = totals.total - totals.skipped;

  const byProject = {};
  for (const t of all) {
    byProject[t.project] ??= { total: 0, failed: 0, flaky: 0 };
    byProject[t.project].total += 1;
    if (t.status === 'unexpected') byProject[t.project].failed += 1;
    if (t.status === 'flaky') byProject[t.project].flaky += 1;
  }

  const requirementItems = requirementsCatalog.map((req) => {
    const linked = all.filter((t) => t.requirements.includes(req.id));
    let status = 'uncovered';
    if (linked.length > 0)
      status = linked.some((t) => t.status === 'unexpected') ? 'failing' : 'covered';
    return {
      ...req,
      status,
      tests: unique(linked.map((t) => t.title)),
      layers: unique(linked.map((t) => layerOf(t.project))).sort(),
    };
  });
  const unknownRequirements = unique(all.flatMap((t) => t.requirements)).filter(
    (id) => !requirementsCatalog.some((r) => r.id === id),
  );
  if (unknownRequirements.length) {
    console.warn(
      `Tests reference requirements missing from the catalog: ${unknownRequirements.join(', ')}`,
    );
  }
  const reqCovered = requirementItems.filter((r) => r.status === 'covered').length;

  const exercised = new Set(all.flatMap((t) => t.endpoints));
  const endpointItems = endpointCatalog.map((endpoint) => ({
    endpoint,
    covered: exercised.has(endpoint),
  }));
  const epCovered = endpointItems.filter((e) => e.covered).length;

  return {
    generatedAt: new Date().toISOString(),
    startedAt: rep.stats?.startTime,
    durationMs: Math.round(rep.stats?.duration ?? 0),
    commit: process.env.GITHUB_SHA?.slice(0, 7) ?? null,
    runUrl: process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : null,
    trigger: process.env.GITHUB_EVENT_NAME ?? 'local',
    totals,
    passRate: percent(totals.passed + totals.flaky, executed),
    byProject,
    requirements: {
      covered: reqCovered,
      total: requirementItems.length,
      percent: percent(reqCovered, requirementItems.length),
      items: requirementItems,
    },
    endpoints: {
      covered: epCovered,
      total: endpointItems.length,
      percent: percent(epCovered, endpointItems.length),
      items: endpointItems,
    },
    flakyTests: all.filter((t) => t.status === 'flaky').map((t) => `${t.project}: ${t.title}`),
    failedTests: all
      .filter((t) => t.status === 'unexpected')
      .map((t) => `${t.project}: ${t.title}`),
    slowestTests: [...all]
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 5)
      .map((t) => ({ title: `${t.project}: ${t.title}`, durationMs: t.duration })),
    knownA11yIssues: unique(all.flatMap((t) => t.knownA11y)),
  };
}

function historyEntry(m) {
  return {
    date: m.startedAt ?? m.generatedAt,
    commit: m.commit,
    runUrl: m.runUrl,
    trigger: m.trigger,
    total: m.totals.total,
    failed: m.totals.failed,
    flaky: m.totals.flaky,
    passRate: m.passRate,
    durationMs: m.durationMs,
    requirementCoverage: m.requirements.percent,
    endpointCoverage: m.endpoints.percent,
  };
}

function buildBadges(m) {
  const passColor = m.totals.failed > 0 ? 'red' : m.totals.flaky > 0 ? 'yellow' : 'brightgreen';
  const covColor = (p) => (p >= 80 ? 'brightgreen' : p >= 60 ? 'yellow' : 'orange');
  return {
    tests: {
      schemaVersion: 1,
      label: 'tests',
      message: `${m.totals.passed + m.totals.flaky}/${m.totals.total} passing`,
      color: passColor,
    },
    'pass-rate': {
      schemaVersion: 1,
      label: 'pass rate',
      message: `${m.passRate}%`,
      color: passColor,
    },
    flaky: {
      schemaVersion: 1,
      label: 'flaky',
      message: String(m.totals.flaky),
      color: m.totals.flaky ? 'yellow' : 'brightgreen',
    },
    requirements: {
      schemaVersion: 1,
      label: 'requirement coverage',
      message: `${m.requirements.percent}%`,
      color: covColor(m.requirements.percent),
    },
    endpoints: {
      schemaVersion: 1,
      label: 'endpoint coverage',
      message: `${m.endpoints.percent}%`,
      color: covColor(m.endpoints.percent),
    },
  };
}

function renderSummary(m) {
  const lines = [
    '## Quality metrics',
    '',
    '| Metric | Value |',
    '| --- | --- |',
    `| Tests | ${m.totals.total} (${m.totals.passed} passed, ${m.totals.failed} failed, ${m.totals.flaky} flaky, ${m.totals.skipped} skipped) |`,
    `| Pass rate | ${m.passRate}% |`,
    `| Requirement coverage | ${m.requirements.covered}/${m.requirements.total} (${m.requirements.percent}%) |`,
    `| Endpoint coverage | ${m.endpoints.covered}/${m.endpoints.total} (${m.endpoints.percent}%) |`,
    `| Duration | ${(m.durationMs / 1000).toFixed(1)} s |`,
    '',
  ];
  const gaps = m.requirements.items.filter((r) => r.status !== 'covered');
  if (gaps.length) {
    lines.push('**Requirements not covered or failing:**', '');
    for (const r of gaps) lines.push(`- \`${r.id}\` ${r.title} — ${r.status}`);
    lines.push('');
  }
  if (m.flakyTests.length) {
    lines.push('**Flaky tests (passed on retry):**', '', ...m.flakyTests.map((t) => `- ${t}`), '');
  }
  return lines.join('\n');
}

// --- HTML dashboard ---------------------------------------------------------

function esc(value) {
  return String(value ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
}

function fmtDate(iso) {
  return iso ? new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : '';
}

/** Single-series line chart as inline SVG. Each point has a native tooltip. */
function lineChart({ points, label, unit, min, max }) {
  const W = 560,
    H = 200,
    P = { t: 16, r: 16, b: 28, l: 44 };
  if (points.length === 0) return '<p class="muted">No history yet.</p>';
  const values = points.map((p) => p.value);
  const lo = min ?? Math.min(...values);
  const hi = max ?? Math.max(...values, lo + 1);
  const x = (i) =>
    P.l + (points.length === 1 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (points.length - 1));
  const y = (v) => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo || 1));
  const ticks = [lo, (lo + hi) / 2, hi];
  const grid = ticks
    .map(
      (t) =>
        `<line x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${P.l - 8}" y="${y(t) + 4}" class="tick" text-anchor="end">${Math.round(t * 10) / 10}${unit}</text>`,
    )
    .join('');
  const path = points
    .map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`)
    .join(' ');
  const dots = points
    .map(
      (p, i) =>
        `<g class="pt"><circle cx="${x(i)}" cy="${y(p.value)}" r="10" class="hit"/><circle cx="${x(i)}" cy="${y(p.value)}" r="4" class="dot"/><title>${esc(fmtDate(p.date))}: ${p.value}${unit}${p.commit ? ` (commit ${esc(p.commit)})` : ''}</title></g>`,
    )
    .join('');
  const first = points[0],
    last = points.at(-1);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
  ${grid}
  <path d="${path}" class="line"/>
  ${dots}
  <text x="${P.l}" y="${H - 6}" class="tick">${esc(fmtDate(first.date).slice(0, 10))}</text>
  <text x="${W - P.r}" y="${H - 6}" class="tick" text-anchor="end">${esc(fmtDate(last.date).slice(0, 10))}</text>
</svg>`;
}

function statusCell(status) {
  const map = {
    covered: ['✔', 'Covered', 'ok'],
    failing: ['✖', 'Failing', 'bad'],
    uncovered: ['○', 'Not covered', 'gap'],
  };
  const [icon, text, cls] = map[status];
  return `<span class="status ${cls}"><span aria-hidden="true">${icon}</span> ${text}</span>`;
}

function renderDashboard(m, hist) {
  const tile = (value, label, sub = '') =>
    `<div class="tile"><div class="value">${esc(value)}</div><div class="label">${esc(label)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`;
  const passPoints = hist.map((h) => ({ date: h.date, value: h.passRate, commit: h.commit }));
  const durationPoints = hist.map((h) => ({
    date: h.date,
    value: Math.round(h.durationMs / 100) / 10,
    commit: h.commit,
  }));
  const reqRows = m.requirements.items
    .map(
      (r) =>
        `<tr><td><code>${esc(r.id)}</code></td><td>${esc(r.area)}</td><td>${esc(r.title)}</td><td>${esc(r.risk)}</td><td>${esc(r.layers.join(' + ') || '—')}</td><td>${statusCell(r.status)}</td></tr>`,
    )
    .join('');
  const epRows = m.endpoints.items
    .map(
      (e) =>
        `<tr><td><code>${esc(e.endpoint)}</code></td><td>${statusCell(e.covered ? 'covered' : 'uncovered')}</td></tr>`,
    )
    .join('');
  const histRows = [...hist]
    .reverse()
    .slice(0, 30)
    .map(
      (h) =>
        `<tr><td>${esc(fmtDate(h.date))}</td><td>${esc(h.trigger ?? '')}</td><td>${h.total}</td><td>${h.failed}</td><td>${h.flaky}</td><td>${h.passRate}%</td><td>${(h.durationMs / 1000).toFixed(1)} s</td><td>${h.runUrl ? `<a href="${esc(h.runUrl)}">${esc(h.commit ?? 'run')}</a>` : esc(h.commit ?? '')}</td></tr>`,
    )
    .join('');
  const list = (items, empty) =>
    items.length
      ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
      : `<p class="muted">${empty}</p>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quality dashboard · playwright-qa-harness</title>
<style>
  :root { color-scheme: light; --surface-0:#f6f7f9; --surface-1:#ffffff; --border:#e3e5e8; --text-primary:#191919; --text-secondary:#666666; --series-1:#257de0; --ok:#0b7a2a; --bad:#c62828; --gap:#8a6100; }
  @media (prefers-color-scheme: dark) { :root { color-scheme: dark; --surface-0:#111214; --surface-1:#191919; --border:#2c2e33; --text-primary:#efefef; --text-secondary:#9c9c9c; --series-1:#338ced; --ok:#4cc26b; --bad:#ff6b6b; --gap:#e0b34a; } }
  * { box-sizing: border-box; }
  body { margin:0; font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--surface-0); color:var(--text-primary); }
  main { max-width:1080px; margin:0 auto; padding:32px 20px 64px; }
  header p { color:var(--text-secondary); margin:4px 0 0; }
  h1 { font-size:26px; margin:0; } h2 { font-size:18px; margin:36px 0 12px; }
  a { color:var(--series-1); }
  .tiles { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:12px; margin-top:24px; }
  .tile, .card { background:var(--surface-1); border:1px solid var(--border); border-radius:10px; padding:16px; }
  .value { font-size:28px; font-weight:650; font-variant-numeric:tabular-nums; }
  .label { color:var(--text-secondary); font-size:13px; } .sub { color:var(--text-secondary); font-size:12px; margin-top:2px; }
  .charts { align-items:start; display:grid; grid-template-columns:repeat(auto-fit,minmax(320px,1fr)); gap:12px; }
  .card h3 { font-size:14px; margin:0 0 8px; color:var(--text-secondary); font-weight:600; }
  svg { width:100%; height:auto; display:block; }
  .grid { stroke:var(--border); stroke-width:1; } .tick { fill:var(--text-secondary); font-size:11px; }
  .line { fill:none; stroke:var(--series-1); stroke-width:2; stroke-linejoin:round; }
  .dot { fill:var(--series-1); stroke:var(--surface-1); stroke-width:2; } .hit { fill:transparent; }
  .pt:hover .dot { r:6; }
  table { width:100%; border-collapse:collapse; background:var(--surface-1); border:1px solid var(--border); border-radius:10px; overflow:hidden; font-size:14px; }
  th, td { text-align:left; padding:8px 12px; border-bottom:1px solid var(--border); vertical-align:top; }
  th { color:var(--text-secondary); font-weight:600; font-size:12px; text-transform:uppercase; letter-spacing:.03em; }
  tr:last-child td { border-bottom:0; }
  .status { white-space:nowrap; font-weight:600; } .ok { color:var(--ok); } .bad { color:var(--bad); } .gap { color:var(--gap); }
  .muted { color:var(--text-secondary); } .links a { margin-right:16px; }
  code { font-size:13px; }
</style>
</head>
<body>
<main>
<header>
  <h1>Quality dashboard</h1>
  <p>Automated API, UI and accessibility checks against OWASP Juice Shop. Last run ${esc(fmtDate(m.startedAt ?? m.generatedAt))}${m.commit ? ` · commit ${esc(m.commit)}` : ''} · trigger: ${esc(m.trigger)}</p>
  <p class="links"><a href="report/index.html">Latest Playwright report</a>${m.runUrl ? `<a href="${esc(m.runUrl)}">CI run</a>` : ''}<a href="metrics.json">metrics.json</a><a href="history.json">history.json</a></p>
</header>

<section class="tiles" aria-label="Summary">
  ${tile(`${m.passRate}%`, 'Pass rate', `${m.totals.passed + m.totals.flaky} of ${m.totals.total - m.totals.skipped} executed`)}
  ${tile(
    m.totals.total,
    'Tests',
    Object.entries(m.byProject)
      .map(([p, v]) => `${p}: ${v.total}`)
      .join(' · '),
  )}
  ${tile(m.totals.flaky, 'Flaky', 'passed only on retry')}
  ${tile(`${m.requirements.percent}%`, 'Requirement coverage', `${m.requirements.covered} of ${m.requirements.total}`)}
  ${tile(`${m.endpoints.percent}%`, 'Endpoint coverage', `${m.endpoints.covered} of ${m.endpoints.total}`)}
  ${tile(`${(m.durationMs / 1000).toFixed(1)} s`, 'Suite duration')}
</section>

<h2>Trends</h2>
<div class="charts">
  <div class="card"><h3>Pass rate per run (%)</h3>${lineChart({ points: passPoints, label: 'Pass rate per run', unit: '%', min: 0, max: 100 })}</div>
  <div class="card"><h3>Suite duration per run (s)</h3>${lineChart({ points: durationPoints, label: 'Suite duration per run', unit: 's', min: 0 })}</div>
</div>

<h2>Requirement and risk coverage</h2>
<table><thead><tr><th>ID</th><th>Area</th><th>Requirement</th><th>Risk</th><th>Layers</th><th>Status</th></tr></thead><tbody>${reqRows}</tbody></table>

<h2>API endpoint coverage</h2>
<table><thead><tr><th>Endpoint</th><th>Status</th></tr></thead><tbody>${epRows}</tbody></table>

<h2>Attention</h2>
<div class="charts">
  <div class="card"><h3>Failed tests</h3>${list(m.failedTests, 'None in the last run.')}</div>
  <div class="card"><h3>Flaky tests</h3>${list(m.flakyTests, 'None in the last run.')}</div>
  <div class="card"><h3>Slowest tests</h3>${list(
    m.slowestTests.map((t) => `${t.title} (${(t.durationMs / 1000).toFixed(1)} s)`),
    '—',
  )}</div>
  <div class="card"><h3>Known accessibility issues (baseline)</h3>${list(m.knownA11yIssues, 'None.')}</div>
</div>

<h2>Run history</h2>
<table><thead><tr><th>Date</th><th>Trigger</th><th>Tests</th><th>Failed</th><th>Flaky</th><th>Pass rate</th><th>Duration</th><th>Run</th></tr></thead><tbody>${histRows}</tbody></table>
</main>
</body>
</html>
`;
}
