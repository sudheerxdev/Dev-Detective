# DevDetective

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-green.svg)](package.json)
[![CI/CD](https://github.com/sudheerxdev/Dev-Detective/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/sudheerxdev/Dev-Detective/actions/workflows/ci-cd.yml)

## Live Demo

https://dev-detective-t5y7.vercel.app/



DevDetective is a GitHub Portfolio Analyzer & Enhancer optimized for Vercel serverless deployment.
It provides recruiter-style scoring, risk detection, roadmap generation, and downloadable reports using real GitHub data.

## Highlights

- Accepts GitHub username, `@username`, or profile URL
- Uses real GitHub REST/GraphQL data through serverless API
- Objective portfolio score (`0-100`) + weighted category subscores
- Recruiter insights: strengths, red flags, hidden risks
- Hireability score + readiness level
- Top repository ranking and visual analytics dashboard
- Personalized improvement roadmap and career-path recommendation
- Downloadable markdown recruiter report
- Dark/light mode and responsive SaaS-style UI

## Vercel-Native Architecture

- Static frontend served via Vercel CDN
- Serverless API route: `api/analyze.js`
- Stateless request flow
- Optional distributed rate limiting using Vercel KV / Upstash REST
- API response caching + in-function cache + CDN caching headers
- Request de-duplication for concurrent same-user analysis calls

## Project Structure

```text
.
├── api/
│   ├── analyze.js
│   └── _lib/
│       ├── analysis.js
│       ├── github.js
│       ├── rate-limit.js
│       └── utils.js
├── src/
│   ├── main.js
│   ├── config/constants.js
│   ├── report/markdown.js
│   ├── ui/charts.js
│   ├── ui/elements.js
│   ├── ui/render.js
│   └── utils/core.js
├── index.html
├── style.css
├── sw.js
├── manifest.json
├── vercel.json
└── .env.example
```




## Deploy on Vercel

1. Import this repository in Vercel.
2. Add environment variables above.
3. Deploy.

Vercel settings:

- Build Command: **(none required)**
- Output Directory: **(none required)**
- Framework Preset: **Other**

`vercel.json` already includes function config and production headers.

## Local Run

### Node / Express server

```bash
npm start
```

### Static frontend check

```bash
npm run serve:static
```

### CLI Usage

Analyze any public GitHub profile directly from the terminal as Markdown or JSON:

```bash
node cli.js sudheerxdev
node cli.js https://github.com/sudheerxdev --format json
```

### Full Vercel-like local run (if Vercel CLI installed)

```bash
vercel dev
```

## Reliability & Security

- Input sanitization for usernames/URLs
- API abuse protection with rate limiting
- Graceful handling for invalid input, not found, network failures, and GitHub upstream failures

## DevOps & Deployment Architecture

Vercel remains supported as before. For containerized deployments, Express serves the existing static frontend and maps JavaScript handlers under `api/` to `/api/*`; Docker Compose places Nginx in front of the app.

```text
GitHub
  -> GitHub Actions (CI + Trivy scan)
  -> Docker Hub
  -> EC2 + Nginx reverse proxy
  -> DevDetective app
```

### Run locally with Docker

Copy `.env.example` to `.env` and set any required values, such as `GITHUB_TOKEN`. Then build and start the app and Nginx:

```bash
docker compose up --build -d
```

Open `http://localhost` or verify the container endpoint at `http://localhost/health`. To stop the services:

```bash
docker compose down
```

To run the app container directly without Nginx:

```bash
docker build -t dev-detective:local .
docker run --rm --env-file .env -p 3000:3000 dev-detective:local
```

### GitHub Actions configuration

Set these GitHub repository secrets for publishing images to Docker Hub:

- `DOCKERHUB_USERNAME` — Docker Hub account or organization name.
- `DOCKERHUB_TOKEN` — Docker Hub access token with permission to push the `dev-detective` repository.

The EC2 deployment job is disabled by default. To enable it, set the repository variable `ENABLE_EC2_DEPLOY` to `true`, and configure these secrets:

- `EC2_HOST` — EC2 public host name or IP address.
- `EC2_USERNAME` — SSH login user.
- `EC2_SSH_KEY` — private SSH key for that user.
- `EC2_PORT` — optional SSH port; defaults to `22`.

The deployment expects Docker Compose and a checkout of this repository on the EC2 instance (default path `/opt/dev-detective`). Set the optional repository variable `EC2_APP_DIR` to use another directory. Ensure that directory has a `.env` file and that the instance can pull the Docker Hub image.

## Testing & Verification

Run syntax validation and the unit test suite (requires Node.js 20+):

```bash
npm run check
npm test
```

GitHub Actions automatically runs both checks alongside Docker image vulnerability scanning via Trivy on pull requests and pushes to `main`.

## Contributing & Community

Contributions, bug reports, and feature ideas are welcome!

- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [License (MIT)](LICENSE)

