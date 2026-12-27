import test from "node:test";
import assert from "node:assert/strict";

import handler from "../api/analyze.js";
import { parseCliArgs } from "../cli.js";
import { parseProfileInput } from "../api/_lib/github.js";
import { getClientIp, mapWithConcurrency } from "../api/_lib/utils.js";
import { enforceRateLimit } from "../api/_lib/rate-limit.js";
import { preRankImportanceScore, buildAnalysisResult } from "../api/_lib/analysis.js";
import { WEIGHTS } from "../src/config/constants.js";

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  return {
    headers,
    get statusCode() {
      return statusCode;
    },
    get body() {
      return body;
    },
    setHeader(key, value) {
      headers[key] = value;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(payload) {
      body = payload;
      return this;
    }
  };
}

test("api/analyze rejects non-GET methods with 405", async () => {
  const req = { method: "POST", headers: {}, query: {} };
  const res = createMockRes();
  await handler(req, res);

  assert.equal(res.statusCode, 405);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.type, "MethodNotAllowed");
});

test("api/analyze rejects invalid username query with 400 Validation", async () => {
  const req = { method: "GET", headers: { "x-real-ip": "198.51.100.44" }, query: { username: "https://gitlab.com/user" } };
  const res = createMockRes();
  await handler(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.ok, false);
  assert.equal(res.body.error.type, "Validation");
  assert.ok(res.headers["X-RateLimit-Limit"]);
});

test("parseCliArgs parses target, format, token, and help flags", () => {
  assert.deepEqual(
    parseCliArgs(["node", "cli.js", "sudheerxdev", "--format", "json", "--token", "abc"]),
    { target: "sudheerxdev", format: "json", token: "abc", help: false }
  );
  assert.equal(parseCliArgs(["node", "cli.js", "--help"]).help, true);
});

test("parseProfileInput accepts usernames, @handles, and github.com URLs", () => {
  assert.deepEqual(parseProfileInput("SudheerXDev"), { ok: true, username: "sudheerxdev" });
  assert.deepEqual(parseProfileInput("@octocat"), { ok: true, username: "octocat" });
  assert.deepEqual(parseProfileInput("https://github.com/torvalds"), { ok: true, username: "torvalds" });
  assert.deepEqual(parseProfileInput("github.com/gaearon/"), { ok: true, username: "gaearon" });
  assert.deepEqual(parseProfileInput("https://www.github.com/vercel.git"), { ok: true, username: "vercel" });
});

test("parseProfileInput rejects empty, non-GitHub, and malformed inputs", () => {
  assert.equal(parseProfileInput("").ok, false);
  assert.equal(parseProfileInput("   ").ok, false);
  assert.equal(parseProfileInput("https://gitlab.com/user").ok, false);
  assert.equal(parseProfileInput("https://github.com/").ok, false);
  assert.equal(parseProfileInput("-invalid-start").ok, false);
  assert.equal(parseProfileInput("invalid-end-").ok, false);
});

test("getClientIp extracts forwarded, real-ip, or unknown fallback", () => {
  assert.equal(getClientIp({ headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" } }), "203.0.113.10");
  assert.equal(getClientIp({ headers: { "x-real-ip": "198.51.100.7" } }), "198.51.100.7");
  assert.equal(getClientIp({ headers: {} }), "unknown");
});

test("api mapWithConcurrency preserves order across workers", async () => {
  const output = await mapWithConcurrency(["a", "b", "c"], 2, async (item, idx) => `${idx}:${item}`);
  assert.deepEqual(output, ["0:a", "1:b", "2:c"]);
});

test("enforceRateLimit allows requests within budget and blocks overflow in memory", async () => {
  const req = { headers: { "x-real-ip": "198.51.100.99" } };
  let lastResult = null;

  for (let i = 1; i <= 30; i += 1) {
    lastResult = await enforceRateLimit(req);
    assert.equal(lastResult.allowed, true);
    assert.equal(lastResult.count, i);
    assert.equal(lastResult.source, "memory");
  }

  const blocked = await enforceRateLimit(req);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.count, 31);
});

test("preRankImportanceScore rewards stars, forks, watchers, and recent pushes", () => {
  const recentPopular = {
    stargazers_count: 20,
    forks_count: 5,
    watchers_count: 10,
    pushed_at: new Date().toISOString()
  };
  const staleSmall = {
    stargazers_count: 1,
    forks_count: 0,
    watchers_count: 1,
    pushed_at: "2020-01-01T00:00:00Z"
  };

  assert.ok(preRankImportanceScore(recentPopular) > preRankImportanceScore(staleSmall));
});

test("buildAnalysisResult produces valid bounded scores, metrics, and fallback pins", () => {
  const nowIso = new Date().toISOString();
  const result = buildAnalysisResult({
    profile: {
      login: "octocat",
      name: "The Octocat",
      html_url: "https://github.com/octocat",
      followers: 120,
      following: 10,
      public_repos: 2,
      avatar_url: "https://avatars.githubusercontent.com/u/583231?v=4",
      bio: "Open source contributor",
      created_at: "2020-01-01T00:00:00Z",
      updated_at: nowIso
    },
    scorableRepos: [
      {
        id: 1,
        name: "awesome-cli",
        html_url: "https://github.com/octocat/awesome-cli",
        description: "CLI developer tool",
        homepage: "https://example.com",
        topics: ["cli", "devtools"],
        size: 500,
        stargazers_count: 45,
        forks_count: 12,
        watchers_count: 8,
        language: "JavaScript",
        pushed_at: nowIso,
        _readmeChecked: true,
        _hasReadme: true,
        _languageChecked: true,
        _languageBytes: { JavaScript: 12000, Shell: 1500 }
      },
      {
        id: 2,
        name: "docs-kit",
        html_url: "https://github.com/octocat/docs-kit",
        description: "Documentation starter",
        homepage: "",
        topics: ["docs"],
        size: 150,
        stargazers_count: 10,
        forks_count: 2,
        watchers_count: 3,
        language: "TypeScript",
        pushed_at: nowIso,
        _readmeChecked: true,
        _hasReadme: true,
        _languageChecked: true,
        _languageBytes: { TypeScript: 6000 }
      }
    ],
    contributions: { prCount: 25, issueCount: 15, reviewCount: 5 },
    partial: { readmeFailures: 0, languageFailures: 0, deepRepoCount: 2 },
    pinnedFromGraphql: null
  });

  assert.equal(result.profile.login, "octocat");
  assert.deepEqual(result.weights, WEIGHTS);
  assert.ok(result.overallScore >= 0 && result.overallScore <= 100);
  assert.ok(result.hireabilityScore >= 0 && result.hireabilityScore <= 100);
  assert.equal(result.metrics.scorableRepoCount, 2);
  assert.equal(result.metrics.totalStars, 55);
  assert.equal(result.pinnedRepos.source, "fallback");
  assert.equal(result.pinnedRepos.items.length, 2);
  assert.equal(result.rankedRepos[0].name, "awesome-cli");
  assert.ok(Array.isArray(result.strengths) && result.strengths.length > 0);
  assert.ok(Array.isArray(result.improvementRoadmap) && result.improvementRoadmap.length > 0);
});
