# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-27

### Added
- GitHub portfolio analyzer API (`/api/analyze`) with REST + GraphQL enrichment, caching, and request deduplication.
- Objective 0–100 portfolio scoring, weighted category subscores, hireability signal, hidden risk detection, career path recommendation, and downloadable Markdown reports.
- Rate limiting with in-memory fallback and optional Upstash/Vercel KV support.
- Docker, Nginx reverse proxy, and GitHub Actions CI/CD with Trivy security scanning.
- Node.js unit test suite (`npm test`) and syntax check script (`npm run check`).
- Open-source community files (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue & PR templates).
