/**
 * Homepage load test: 1000 users visit the homepage within 15 seconds.
 *
 * Target: QuickPizza (https://quickpizza.grafana.com), a public demo
 * application that Grafana provides for load-testing practice.
 *
 * The run has four scenarios on one timeline (about 55 s in total):
 *
 *   0s - 15s   baseline   1 request/s from a single user   -> response time BEFORE the load
 *  20s - 35s   load       1000 users, evenly spread (~67 new users/s)
 *  20s - 35s   probe      1 request/s from a single user   -> response time DURING the load
 *  40s - 55s   recovery   1 request/s from a single user   -> response time AFTER the load
 *
 * The baseline, probe and recovery scenarios send the same request at the
 * same rate, so their numbers compare directly. The probe runs alongside the
 * 1000 users and measures what an ordinary visitor sees while the
 * application is under load.
 *
 * Run:          k6 run performance-tests/load-test.js
 * Other target: k6 run -e BASE_URL=https://example.com -e PAGE_TEXT="Example" performance-tests/load-test.js
 */
import http from "k6/http";
import exec from "k6/execution";
import { check } from "k6";
import { Trend, Rate, Counter } from "k6/metrics";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.1.0/index.js";

const BASE_URL = __ENV.BASE_URL || "https://quickpizza.grafana.com";
const PAGE_TEXT = __ENV.PAGE_TEXT || "QuickPizza";

const USERS = 1000;
const LOAD_DURATION_S = 15;

// One response-time metric (and visit counter) per phase.
const PHASES = {
  baseline: "Before load (single user)",
  probe: "During load (single user)",
  load: "During load (all 1000 users)",
  recovery: "After load (single user)",
};
const responseTime = {};
const phaseVisits = {};
for (const phase of Object.keys(PHASES)) {
  responseTime[phase] = new Trend(`rt_${phase}`, true);
  phaseVisits[phase] = new Counter(`visits_${phase}`);
}
// Full visit time: connection setup (DNS + TCP + TLS) plus the HTTP response.
const fullTime = {};
for (const phase of Object.keys(PHASES)) {
  fullTime[phase] = new Trend(`full_${phase}`, true);
}
const errors = new Rate("homepage_errors");

const singleUser = (startTime) => ({
  executor: "constant-arrival-rate",
  rate: 1,
  timeUnit: "1s",
  duration: `${LOAD_DURATION_S}s`,
  preAllocatedVUs: 2,
  maxVUs: 5,
  startTime,
});

export const options = {
  scenarios: {
    baseline: singleUser("0s"),
    load: {
      // A new user arrives at a fixed rate whatever the response time is:
      // 200 users every 3 s for 15 s = exactly 1000 homepage visits.
      executor: "constant-arrival-rate",
      rate: 200,
      timeUnit: "3s",
      // 14.999 s: an iteration due at exactly 15.000 s would be visit 1001.
      duration: `${LOAD_DURATION_S * 1000 - 1}ms`,
      preAllocatedVUs: USERS,
      maxVUs: USERS,
      startTime: "20s",
    },
    probe: singleUser("20s"),
    recovery: singleUser("40s"),
  },
  thresholds: {
    homepage_errors: ["rate<0.01"], // fewer than 1% failed visits
    rt_load: ["p(95)<1000"], // 95% of visits under 1 s during the load
    rt_probe: ["p(95)<1000"], // an ordinary visitor also stays under 1 s during the load
  },
  // Every visit opens a new connection, like a first-time visitor's browser.
  noVUConnectionReuse: true,
  summaryTrendStats: ["min", "avg", "med", "p(90)", "p(95)", "max"],
  userAgent: "k6-homepage-load-test (QA practice)",
};

export default function () {
  const phase = exec.scenario.name;

  // k6 clears cookies between iterations, so each visit is a new user.
  const res = http.get(`${BASE_URL}/`, {
    headers: { Accept: "text/html,application/xhtml+xml" },
    tags: { name: "homepage" },
  });

  responseTime[phase].add(res.timings.duration);
  phaseVisits[phase].add(1);
  fullTime[phase].add(res.timings.blocked + res.timings.duration);

  const ok = check(res, {
    "status is 200": (r) => r.status === 200,
    "content-type is HTML": (r) =>
      (r.headers["Content-Type"] || "").includes("text/html"),
    "page contains the app name": (r) =>
      typeof r.body === "string" && r.body.includes(PAGE_TEXT),
  });
  errors.add(!ok);
}

export function handleSummary(data) {
  const m = data.metrics;
  const ms = (x) => `${Math.round(x)} ms`.padStart(9);
  const cols = ["visits", "min", "avg", "med", "p95", "max"];
  const header =
    "Phase".padEnd(30) + cols.map((c, i) => c.padStart(i ? 9 : 7)).join("");

  const rows = (prefix) => Object.entries(PHASES).map(([phase, label]) => {
    const rt = m[`${prefix}_${phase}`];
    if (!rt) return `${label.padEnd(30)}(no data)`;
    const v = rt.values;
    const n = m[`visits_${phase}`].values.count;
    return (
      label.padEnd(30) +
      String(n).padStart(7) +
      [v.min, v.avg, v.med, v["p(95)"], v.max].map(ms).join("")
    );
  });

  const table = [
    "",
    "HOMEPAGE RESPONSE TIME BY PHASE (server response: request sent -> last byte received)",
    header,
    "-".repeat(header.length),
    ...rows("rt"),
    "",
    "FULL VISIT TIME BY PHASE (adds DNS lookup, TCP connect and TLS handshake)",
    header,
    "-".repeat(header.length),
    ...rows("full"),
    "",
    `Error rate: ${(m.homepage_errors.values.rate * 100).toFixed(2)}%`,
    "",
  ].join("\n");

  return {
    stdout: textSummary(data, { indent: " ", enableColors: true }) + table,
    "performance-tests/results/summary.txt":
      textSummary(data, { indent: " ", enableColors: false }) + table,
  };
}
