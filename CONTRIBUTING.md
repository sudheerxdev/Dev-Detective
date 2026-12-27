# Contributing to DevDetective

Thank you for your interest in contributing to **DevDetective**! We welcome bug reports, feature suggestions, documentation improvements, and pull requests.

## Getting Started

1. **Fork** the repository on GitHub and clone your fork locally:
   ```bash
   git clone https://github.com/sudheerxdev/Dev-Detective.git
   cd Dev-Detective
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your `GITHUB_TOKEN` (and optional rate-limit credentials if needed):
   ```bash
   cp .env.example .env
   ```
4. **Run locally:**
   ```bash
   npm start
   ```
   Or using Vercel CLI:
   ```bash
   npm run dev
   ```

## Making Changes

1. Create a feature or fix branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep changes focused, clean, and consistent with the existing project structure (`api/` for serverless handlers, `src/` for frontend modules).
3. Test your changes locally before opening a pull request.
4. Commit with clear, descriptive messages and open a Pull Request against `main`.

## Reporting Issues

When opening an issue, please include:
- A clear description of the bug or feature request
- Steps to reproduce (for bugs)
- Expected vs. actual behavior
- Relevant screenshots or console/server logs

## License

By contributing to this repository, you agree that your contributions will be licensed under the [MIT License](LICENSE).
