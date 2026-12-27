# Security Policy

## Supported Versions

Security updates are applied to the latest `main` branch and current release.

| Version | Supported |
| --- | --- |
| `main` / `1.x` | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in **DevDetective**, please **do not open a public issue** with exploit details.

Instead:
1. Use GitHub's **Private Vulnerability Reporting** ("Report a vulnerability" under the **Security** tab of `sudheerxdev/Dev-Detective`), or
2. Reach out directly to the maintainer (`@sudheerxdev`) with a clear description, reproduction steps, and potential impact.

You can expect an acknowledgment within **72 hours** and updates as we investigate and prepare a fix.

## Built-in Security Practices

- Input validation and normalization for GitHub usernames and profile URLs
- Rate limiting on `/api/analyze` (in-memory fallback and optional Upstash/Vercel KV)
- Security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`)
- Automated container vulnerability scanning via Trivy in GitHub Actions CI
