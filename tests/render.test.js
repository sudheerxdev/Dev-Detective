import test from "node:test";
import assert from "node:assert/strict";

import { renderInitialState, renderAnalysis } from "../src/ui/render.js";
import { WEIGHTS } from "../src/config/constants.js";

function createFakeElement() {
  const el = {
    textContent: "",
    href: "",
    src: "",
    alt: "",
    className: "",
    colSpan: 1,
    children: [],
    style: {
      width: "",
      color: "",
      setProperty() {}
    },
    classList: {
      add() {},
      remove() {}
    },
    setAttribute() {},
    appendChild(child) {
      el.children.push(child);
    },
    removeChild(child) {
      el.children = el.children.filter((c) => c !== child);
    },
    get firstChild() {
      return el.children[0] || null;
    }
  };
  return el;
}

test("renderInitialState and renderAnalysis do not throw when optional DOM nodes are missing", () => {
  const previousDocument = globalThis.document;
  globalThis.document = {
    getElementById: () => null,
    createElement: () => createFakeElement()
  };

  try {
    const partialUi = {
      profileName: createFakeElement(),
      overallScore: createFakeElement(),
      strengthsList: createFakeElement(),
      roadmapList: createFakeElement(),
      repoRankingTable: createFakeElement()
      // intentionally omit hireabilityScore, readinessBar, pinnedReposList, etc.
    };

    assert.doesNotThrow(() => renderInitialState(partialUi));

    const sampleResult = {
      profile: {
        login: "sudheerxdev",
        name: "Sudheer Yadav",
        htmlUrl: "https://github.com/sudheerxdev",
        avatarUrl: "",
        bio: "Developer",
        publicRepos: 10,
        followers: 24,
        following: 21
      },
      overallScore: 72,
      grade: "B",
      scoreSummary: "Solid portfolio",
      hireabilityScore: 68,
      readiness: {
        label: "Job Ready",
        severity: "good",
        summary: "Good baseline",
        percent: 70
      },
      subscores: {
        documentationQuality: 80,
        codeActivityConsistency: 75,
        projectPopularity: 60,
        repositoryCompleteness: 70,
        languageDiversity: 75,
        recentActivity: 85,
        impactSignals: 60
      },
      weights: WEIGHTS,
      metrics: {
        lastPushDate: "2026-12-27T00:00:00Z",
        authoredPRCount: 59,
        authoredIssueCount: 18,
        authoredReviewCount: 1,
        readmeCoverage: 0.8,
        descriptionCoverage: 0.9,
        activeMonthsLast6: 5,
        reposUpdated90dRatio: 0.5,
        starsPerRepo: 2,
        forksPerRepo: 1,
        nonEmptyRepoRatio: 1,
        topicsRatio: 0.6,
        uniqueLanguages: 4,
        normalizedShannonEntropy: 0.7,
        daysSinceLastPush: 0,
        reposUpdated30dRatio: 0.3,
        topRepoStars: 12
      },
      pinnedRepos: { source: "fallback", items: [] },
      recruiterSimulation: {
        verdict: "Strong Signal",
        level: "good",
        summary: "Consistent activity",
        signals: ["Recent commits"]
      },
      strengths: ["Active commits"],
      redFlags: [],
      suggestions: ["Add more tests"],
      hiddenRisks: [],
      careerPath: {
        title: "Full-Stack Developer",
        confidence: 80,
        summary: "Balanced stack",
        nextSkills: ["Testing"]
      },
      improvementRoadmap: ["Publish v1.0.0"],
      rankedRepos: [
        {
          name: "Dev-Detective",
          url: "https://github.com/sudheerxdev/Dev-Detective",
          language: "JavaScript",
          importance: 88,
          stars: 10,
          forks: 2,
          watchers: 2,
          pushedAt: "2026-12-27T00:00:00Z",
          readmeKnown: true,
          hasReadme: true
        }
      ]
    };

    assert.doesNotThrow(() => renderAnalysis(sampleResult, partialUi));
    assert.equal(partialUi.overallScore.textContent, "72");
    assert.equal(partialUi.repoRankingTable.children.length, 1);
  } finally {
    globalThis.document = previousDocument;
  }
});
