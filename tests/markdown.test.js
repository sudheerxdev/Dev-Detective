import test from "node:test";
import assert from "node:assert/strict";

import { buildMarkdownReport } from "../src/report/markdown.js";
import { WEIGHTS } from "../src/config/constants.js";

test("buildMarkdownReport renders expected sections and escapes markdown table pipes", () => {
  const report = buildMarkdownReport({
    generatedAt: "2026-06-01T12:00:00.000Z",
    profile: {
      name: "Ada Lovelace",
      login: "ada",
      htmlUrl: "https://github.com/ada",
      followers: 50
    },
    overallScore: 84,
    grade: "A",
    hireabilityScore: 82,
    readiness: { label: "Strong Hire Signal" },
    scoreSummary: "Consistent open-source documentation and activity.",
    weights: WEIGHTS,
    subscores: {
      documentationQuality: 90,
      codeActivityConsistency: 85,
      projectPopularity: 70,
      repositoryCompleteness: 88,
      languageDiversity: 75,
      recentActivity: 92,
      impactSignals: 78
    },
    metrics: {
      readmeCoverage: 1,
      descriptionCoverage: 1,
      activeMonthsLast6: 5,
      reposUpdated90dRatio: 0.8,
      starsPerRepo: 12.5,
      forksPerRepo: 3,
      watchersPerRepo: 4,
      nonEmptyRepoRatio: 1,
      homepageRatio: 0.5,
      topicsRatio: 1,
      uniqueLanguages: 3,
      normalizedShannonEntropy: 0.82,
      daysSinceLastPush: 2,
      reposUpdated30dRatio: 0.6,
      topRepoStars: 30,
      authoredPRCount: 14,
      authoredIssueCount: 9,
      scorableRepoCount: 4,
      totalStars: 50,
      totalForks: 12,
      totalWatchers: 16,
      reposUpdated30d: 2,
      reposUpdated90d: 3,
      dominantLanguageShare: 0.65,
      dominantLanguage: "JavaScript",
      activityBuckets: {
        updated30d: 2,
        updated31to90d: 1,
        updated91to180d: 1,
        updated181plus: 0
      }
    },
    strengths: ["Strong README coverage | clean docs"],
    redFlags: ["None major"],
    suggestions: ["Keep shipping releases"],
    recruiterSimulation: {
      verdict: "Interview Recommended",
      summary: "Well-maintained repositories.",
      signals: ["Recent commits"]
    },
    hiddenRisks: ["Low bus factor"],
    careerPath: {
      title: "Full-Stack Engineer",
      confidence: 88,
      summary: "Strong web and backend balance.",
      nextSkills: ["Testing"]
    },
    improvementRoadmap: ["Add integration tests"],
    rankedRepos: [
      {
        name: "pipe|repo",
        url: "https://github.com/ada/pipe-repo",
        importance: 95,
        stars: 30,
        forks: 8,
        watchers: 10,
        pushedAt: "2026-05-30T00:00:00.000Z",
        readmeKnown: true,
        hasReadme: true
      }
    ],
    pinnedRepos: {
      source: "fallback",
      items: [{ name: "pipe|repo", url: "https://github.com/ada/pipe-repo", stars: 30 }]
    }
  });

  assert.match(report, /^# GitHub Portfolio Analysis Report/m);
  assert.match(report, /Overall Score: \*\*84\/100 \(A\)\*\*/);
  assert.match(report, /## Top Ranked Repositories/);
  assert.match(report, /\[pipe\\\|repo\]\(https:\/\/github\.com\/ada\/pipe-repo\)/);
  assert.match(report, /Strong README coverage \\\| clean docs/);
});
