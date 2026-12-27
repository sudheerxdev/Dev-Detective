import { SUBSCORE_ID_MAP, SCORING_EXPLAIN_ID_MAP } from "../config/constants.js";
import {
  clearChildren,
  appendEmptyState,
  formatCompactNumber,
  formatDate,
  formatPercent,
  getSeverity,
  severityToChipClass,
  severityColor
} from "../utils/core.js";

function setText(element, value) {
  if (element) {
    element.textContent = value;
  }
}

export function renderInitialState(ui) {
  renderPinnedRepos({ source: "fallback", items: [] }, ui);

  renderInsightList(ui.strengthsList, ["No profile analyzed yet."], "neutral");
  renderInsightList(ui.redFlagsList, ["No profile analyzed yet."], "neutral");
  renderInsightList(ui.suggestionsList, ["No profile analyzed yet."], "neutral");
  renderInsightList(ui.hiddenRisksList, ["No hidden risk analysis yet."], "neutral");
  renderInsightList(ui.aiRecruiterSignals, ["Run an analysis to simulate recruiter feedback."], "neutral");

  renderRoadmap(["Roadmap will appear after analysis."], ui);
  renderCareerPath(
    {
      title: "Run an analysis to generate role fit",
      confidence: 0,
      summary: "Career path recommendations are generated from your public GitHub portfolio signals.",
      nextSkills: ["Add repositories and analyze profile to unlock recommendations."]
    },
    ui
  );

  if (ui.aiRecruiterVerdict) {
    ui.aiRecruiterVerdict.textContent = "Pending";
    ui.aiRecruiterVerdict.className = "chip chip-neutral";
  }
  setText(ui.aiRecruiterSummary, "Run an analysis to get recruiter-style interview feedback simulation.");

  setText(ui.hireabilityScore, "--");
  setText(ui.hireabilityHint, "Weighted recruiter-fit index");
  setText(ui.readinessLevel, "--");
  setText(ui.readinessHint, "Analyze a profile to classify readiness");
  if (ui.readinessBar) {
    ui.readinessBar.style.width = "0%";
  }
}

export function renderAnalysis(result, ui) {
  renderProfile(result, ui);
  renderScore(result, ui);
  renderSubscores(result.subscores);
  renderScoringTransparency(result);
  renderPinnedRepos(result.pinnedRepos, ui);
  renderRecruiterSimulation(result.recruiterSimulation, ui);
  renderInsightList(ui.strengthsList, result.strengths, "good");
  renderInsightList(ui.redFlagsList, result.redFlags, "risk");
  renderInsightList(ui.suggestionsList, result.suggestions, "warn");
  renderInsightList(ui.hiddenRisksList, result.hiddenRisks, "risk");
  renderCareerPath(result.careerPath, ui);
  renderRoadmap(result.improvementRoadmap, ui);
  renderRepoRanking(result.rankedRepos, ui);
}

export function renderHistory(history, ui, onSelect) {
  if (!ui.historyList) {
    return;
  }

  clearChildren(ui.historyList);

  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No recent searches yet.";
    ui.historyList.appendChild(empty);
    return;
  }

  history.forEach((username) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-chip";
    button.textContent = username;
    button.addEventListener("click", () => onSelect(username));

    ui.historyList.appendChild(button);
  });
}

function renderProfile(result, ui) {
  const profile = result.profile;
  const metrics = result.metrics;

  if (ui.avatarImg) {
    ui.avatarImg.src = profile.avatarUrl || "Images/logo.png";
    ui.avatarImg.alt = `${profile.login} avatar`;
  }

  setText(ui.profileName, profile.name);
  setText(ui.profileHandle, `@${profile.login}`);

  if (ui.profileLink) {
    ui.profileLink.href = profile.htmlUrl;
    ui.profileLink.textContent = profile.htmlUrl;
  }

  setText(ui.profileBio, profile.bio || "No bio provided.");

  setText(ui.statRepos, String(profile.publicRepos));
  setText(ui.statFollowers, formatCompactNumber(profile.followers));
  setText(ui.statFollowing, formatCompactNumber(profile.following));
  setText(ui.statLastPush, metrics.lastPushDate ? formatDate(metrics.lastPushDate) : "No push data");
  setText(ui.statPrCount, formatCompactNumber(metrics.authoredPRCount));
  setText(ui.statIssueCount, formatCompactNumber(metrics.authoredIssueCount));
  setText(ui.statReviewCount, formatCompactNumber(metrics.authoredReviewCount));
}

function renderScore(result, ui) {
  const severity = getSeverity(result.overallScore);

  setText(ui.overallScore, String(result.overallScore));
  if (ui.overallScoreRing) {
    ui.overallScoreRing.style.setProperty("--score-value", String(result.overallScore));
    ui.overallScoreRing.setAttribute("data-level", severity);
  }
  setText(ui.scoreGrade, `Grade ${result.grade}`);
  setText(ui.scoreSummary, result.scoreSummary);

  const hireabilitySeverity = getSeverity(result.hireabilityScore);
  if (ui.hireabilityScore) {
    ui.hireabilityScore.textContent = `${result.hireabilityScore}/100`;
    ui.hireabilityScore.style.color = severityColor(hireabilitySeverity);
  }
  setText(ui.hireabilityHint, "Calibrated from score, impact, recency, and hidden-risk penalties.");

  if (ui.readinessLevel) {
    ui.readinessLevel.textContent = result.readiness.label;
    ui.readinessLevel.style.color = severityColor(result.readiness.severity);
  }
  setText(ui.readinessHint, result.readiness.summary);
  if (ui.readinessBar) {
    ui.readinessBar.style.width = `${result.readiness.percent}%`;
  }
}

function renderSubscores(subscores) {
  Object.entries(SUBSCORE_ID_MAP).forEach(([key, elementId]) => {
    const element = document.getElementById(elementId);
    if (!element) {
      return;
    }

    const value = subscores[key];
    const severity = getSeverity(value);

    element.textContent = `${value}/100`;
    element.className = `chip ${severityToChipClass(severity)}`;
  });
}

function renderScoringTransparency(result) {
  const { subscores, metrics } = result;
  const details = {
    documentationQuality: `README ${formatPercent(metrics.readmeCoverage)}, Desc ${formatPercent(metrics.descriptionCoverage)}`,
    codeActivityConsistency: `${metrics.activeMonthsLast6}/6 months, ${formatPercent(metrics.reposUpdated90dRatio)} updated`,
    projectPopularity: `Stars ${metrics.starsPerRepo.toFixed(1)}/repo, Forks ${metrics.forksPerRepo.toFixed(1)}/repo`,
    repositoryCompleteness: `Non-empty ${formatPercent(metrics.nonEmptyRepoRatio)}, Topics ${formatPercent(metrics.topicsRatio)}`,
    languageDiversity: `${metrics.uniqueLanguages} langs, Entropy ${metrics.normalizedShannonEntropy.toFixed(2)}`,
    recentActivity: `${metrics.daysSinceLastPush}d last push, ${formatPercent(metrics.reposUpdated30dRatio)} updated`,
    impactSignals: `Top repo ⭐ ${metrics.topRepoStars}, PRs ${metrics.authoredPRCount}, Issues ${metrics.authoredIssueCount}, Reviews ${metrics.authoredReviewCount}`
  };

  Object.entries(SCORING_EXPLAIN_ID_MAP).forEach(([key, elementId]) => {
    const element = document.getElementById(elementId);
    if (!element) {
      return;
    }

    const score = subscores[key];
    const severity = getSeverity(score);
    element.textContent = `${score}/100 • ${details[key]}`;
    element.className = `chip ${severityToChipClass(severity)}`;
  });
}

function renderRecruiterSimulation(simulation, ui) {
  if (!simulation) {
    if (ui.aiRecruiterVerdict) {
      ui.aiRecruiterVerdict.textContent = "Pending";
      ui.aiRecruiterVerdict.className = "chip chip-neutral";
    }
    setText(ui.aiRecruiterSummary, "Run an analysis to get recruiter-style interview feedback simulation.");
    renderInsightList(ui.aiRecruiterSignals, ["No recruiter simulation available."], "neutral");
    return;
  }

  if (ui.aiRecruiterVerdict) {
    ui.aiRecruiterVerdict.textContent = simulation.verdict;
    ui.aiRecruiterVerdict.className = `chip ${severityToChipClass(simulation.level || "warn")}`;
  }
  setText(ui.aiRecruiterSummary, simulation.summary);
  renderInsightList(ui.aiRecruiterSignals, simulation.signals, simulation.level || "warn");
}

function renderCareerPath(careerPath, ui) {
  if (!careerPath) {
    setText(ui.careerPathTitle, "No career path recommendation");
    setText(ui.careerPathSummary, "Run an analysis to unlock role fit recommendations.");
    if (ui.careerConfidence) {
      ui.careerConfidence.textContent = "--";
      ui.careerConfidence.className = "chip chip-neutral";
    }
    renderInsightList(ui.careerSkillsList, ["No recommendations yet."], "neutral");
    return;
  }

  setText(ui.careerPathTitle, careerPath.title);
  setText(ui.careerPathSummary, careerPath.summary);
  if (ui.careerConfidence) {
    ui.careerConfidence.textContent = `${careerPath.confidence}% confidence`;
    ui.careerConfidence.className = `chip ${severityToChipClass(getSeverity(careerPath.confidence))}`;
  }
  renderInsightList(ui.careerSkillsList, careerPath.nextSkills, "warn");
}

function renderRoadmap(roadmapItems, ui) {
  if (!ui.roadmapList) {
    return;
  }

  clearChildren(ui.roadmapList);

  if (!Array.isArray(roadmapItems) || !roadmapItems.length) {
    const li = document.createElement("li");
    li.textContent = "No roadmap available.";
    ui.roadmapList.appendChild(li);
    return;
  }

  roadmapItems.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    ui.roadmapList.appendChild(li);
  });
}

function renderPinnedRepos(pinnedRepos, ui) {
  if (ui.pinnedSourceBadge) {
    ui.pinnedSourceBadge.textContent = pinnedRepos.source;
    ui.pinnedSourceBadge.className = `chip ${pinnedRepos.source === "graphql" ? "chip-good" : "chip-warn"}`;
  }

  if (!ui.pinnedReposList) {
    return;
  }

  clearChildren(ui.pinnedReposList);

  if (!pinnedRepos.items.length) {
    appendEmptyState(ui.pinnedReposList, "No pinned repositories available.");
    return;
  }

  pinnedRepos.items.forEach((repo) => {
    const li = document.createElement("li");
    li.className = "repo-item";

    const left = document.createElement("div");
    const link = document.createElement("a");
    link.href = repo.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = repo.name;
    link.className = "repo-link";

    left.appendChild(link);

    const meta = document.createElement("div");
    meta.className = "repo-item-meta";
    meta.textContent = `Stars: ${formatCompactNumber(repo.stars)}`;

    li.appendChild(left);
    li.appendChild(meta);

    ui.pinnedReposList.appendChild(li);
  });
}

export function renderInsightList(container, items, tone) {
  if (!container) {
    return;
  }

  clearChildren(container);

  if (!items || !items.length) {
    appendEmptyState(container, "No insights available.");
    return;
  }

  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;

    if (tone === "good") {
      li.classList.add("chip-good");
    } else if (tone === "warn") {
      li.classList.add("chip-warn");
    } else if (tone === "risk") {
      li.classList.add("chip-risk");
    }

    container.appendChild(li);
  });
}

function renderRepoRanking(rankedRepos, ui) {
  if (!ui.repoRankingTable) {
    return;
  }

  clearChildren(ui.repoRankingTable);

  if (!rankedRepos.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "No repositories available for ranking.";
    cell.className = "empty-state";
    row.appendChild(cell);
    ui.repoRankingTable.appendChild(row);
    return;
  }

  rankedRepos.slice(0, 15).forEach((repo) => {
    const row = document.createElement("tr");

    const repoCell = document.createElement("td");
    const link = document.createElement("a");
    link.href = repo.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = repo.name;
    link.className = "repo-link";

    const langMeta = document.createElement("div");
    langMeta.className = "repo-item-meta";
    langMeta.textContent = repo.language;

    repoCell.appendChild(link);
    repoCell.appendChild(langMeta);

    const importanceCell = document.createElement("td");
    const wrap = document.createElement("div");
    wrap.className = "importance-wrap";

    const meter = document.createElement("div");
    meter.className = "importance-meter";
    const fill = document.createElement("span");
    fill.style.width = `${repo.importance}%`;
    meter.appendChild(fill);

    const importanceText = document.createElement("span");
    importanceText.textContent = String(repo.importance);

    wrap.appendChild(meter);
    wrap.appendChild(importanceText);
    importanceCell.appendChild(wrap);

    const statsCell = document.createElement("td");
    statsCell.textContent = `${repo.stars} / ${repo.forks} / ${repo.watchers}`;

    const pushedCell = document.createElement("td");
    pushedCell.textContent = repo.pushedAt ? formatDate(repo.pushedAt) : "Unknown";

    const readmeCell = document.createElement("td");
    const readmeChip = document.createElement("span");

    if (repo.readmeKnown && repo.hasReadme) {
      readmeChip.textContent = "Yes";
      readmeChip.className = "chip chip-good";
    } else if (repo.readmeKnown && !repo.hasReadme) {
      readmeChip.textContent = "No";
      readmeChip.className = "chip chip-risk";
    } else {
      readmeChip.textContent = "Unknown";
      readmeChip.className = "chip chip-neutral";
    }

    readmeCell.appendChild(readmeChip);

    row.appendChild(repoCell);
    row.appendChild(importanceCell);
    row.appendChild(statsCell);
    row.appendChild(pushedCell);
    row.appendChild(readmeCell);

    ui.repoRankingTable.appendChild(row);
  });
}
