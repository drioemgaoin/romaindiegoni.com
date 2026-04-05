# Deployment Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/devops-rules.md`
>    (provides: IaC principles, CI/CD pipeline patterns, secrets management, zero-downtime deploys, monitoring/alerting, incident management, runbooks)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: static hosting patterns, CDN caching, preview deploys, custom domain + SSL)

## Scope

**In scope**: CI/CD pipeline stages, CI environment variables, cache headers per asset type, security headers (CSP, HSTS), DNS configuration, lightweight monitoring, rollback strategy, `.env.example`.

**Out of scope**: generic CI/CD principles (global `devops-rules.md`), generic static hosting patterns (CLAUDE.md), server infrastructure (no server), container orchestration (no containers).

## Hosting Requirements

| Requirement | Weight | Notes |
|---|---|---|
| Static file hosting | Must have | Serve HTML/CSS/JS/images from CDN |
| Custom domain + HTTPS | Must have | Professional URL with SSL |
| Preview deploys per PR | Strong preference | Review changes before merging |
| Build from git push | Must have | Automated on push to main |
| Environment variables in build | Must have | LinkedIn credentials for build step |
| Cache headers configurable | Nice to have | Per-file-type cache policies |
| Security headers configurable | Nice to have | CSP, HSTS, X-Frame-Options |
| Free tier sufficient | Nice to have | Personal portfolio traffic is low |

Recommended platforms (evaluate via ADR): Vercel, Netlify, Cloudflare Pages, GitHub Pages + GitHub Actions.

## CI/CD Pipeline

```yaml
# Triggered on: push to main, pull request

stages:
  install:
    - Install dependencies (cached by lockfile hash)
  
  lint:
    - Type-check
    - Linter
    - Formatter check
  
  fetch:
    - Run fetch-linkedin script
    - Fallback to cache on failure (warn in CI logs)
  
  transform:
    - Run content transformation
    - Validate output against schema
  
  build:
    - Production build (SSG output to dist/)
    - Verify output exists and is non-empty
  
  test:
    - Unit tests (if any)
    - HTML validation (optional)
  
  lighthouse:
    - Run Lighthouse CI on built output
    - Fail if any category < 90
  
  deploy-preview:
    - On PR: deploy to preview URL
    - Comment preview URL on PR
  
  deploy-production:
    - On push to main: deploy to production
    - Purge CDN cache for HTML files
```

### Portfolio-Specific Pipeline Rules

- **Lighthouse is a gate**: <90 on any category blocks deployment
- **LinkedIn fetch in CI**: CI environment has credentials. Always attempt fresh fetch
- **Different SITE_URL per environment**: preview deploys use preview URL, production uses production domain

### CI Environment Variables

| Variable | Type | Where stored |
|---|---|---|
| `LINKEDIN_CLIENT_ID` | Secret | CI provider secrets |
| `LINKEDIN_CLIENT_SECRET` | Secret | CI provider secrets |
| `LINKEDIN_ACCESS_TOKEN` | Secret | CI provider secrets |
| `SITE_URL` | Environment variable | CI provider env vars |
| `CONTACT_EMAIL` | Environment variable | CI provider env vars |
| `GITHUB_USERNAME` | Environment variable | CI provider env vars |
| `LINKEDIN_PROFILE_URL` | Environment variable | CI provider env vars |
| `CALENDLY_URL` | Environment variable | CI provider env vars |
| `ANALYTICS_ID` | Environment variable | CI provider env vars (optional) |

## Cache Headers

> **OVERRIDE** [CLAUDE.md/Deployment]: Specific `Cache-Control` values per asset type (parent only provides general guidance).
> **Rationale**: static single-page site benefits from granular cache control.

| Asset pattern | Cache-Control | Rationale |
|---|---|---|
| `index.html` | `public, max-age=0, must-revalidate` | Always check for updates |
| `*.css`, `*.js` (hashed filenames) | `public, max-age=31536000, immutable` | Content hash in filename = cache forever |
| Images (hashed filenames) | `public, max-age=31536000, immutable` | Same — hash changes on content change |
| Fonts (WOFF2) | `public, max-age=31536000, immutable` | Rarely change |
| `sitemap.xml` | `public, max-age=3600` | Regenerated on build |
| `robots.txt` | `public, max-age=86400` | Rarely changes |
| `favicon.ico` | `public, max-age=604800` | Changes infrequently |

- **No cache in preview deploys**: preview URLs should always show latest

## Security Headers

### Required Headers

```
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
```

### Content Security Policy

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  font-src 'self';
  connect-src 'self';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
```

Adjust based on actual dependencies:
- If using analytics: add analytics domain to `script-src` and `connect-src`
- If embedding external images: already covered by `img-src https:`
- **`unsafe-inline` for styles only**: needed for critical CSS inlining. Never for scripts
- **No `unsafe-eval`**: no dynamic code execution
- **Test headers**: use securityheaders.com or equivalent to verify

## DNS & Domain

| Setting | Value |
|---|---|
| Domain | Custom domain (configured in PROJECT.md) |
| HTTPS | Enforced — HTTP redirects to HTTPS |
| www redirect | Pick one canonical form, redirect the other |
| HSTS | Enabled after verifying HTTPS works correctly |

- **DNS propagation**: allow 24-48 hours after DNS changes
- **SSL auto-renewal**: use hosting platform's auto-renewal. Set calendar reminder if manual

## Monitoring (Minimal)

| What | Tool | Alert |
|---|---|---|
| Uptime | UptimeRobot or equivalent (free tier) | Email on downtime > 5 minutes |
| SSL expiry | Hosting platform auto-renewal check | Alert 30 days before if manual |
| Build failures | CI provider notifications | On every failure |
| Lighthouse scores | Lighthouse CI in pipeline | Build fails if <90 |

- **No heavy monitoring for a portfolio**: Datadog/New Relic is overkill. Free uptime checker is sufficient
- **Build failures are the primary alert**: most issues surface at build time, not runtime
- **Check monthly**: manually visit the site and verify it looks correct. LinkedIn data may have gone stale

## Rollback

| Method | When | How |
|---|---|---|
| Redeploy previous commit | Bad content or broken layout | `git revert` + push, or redeploy previous SHA from hosting dashboard |
| Hosting platform rollback | Immediate revert needed | Use platform's instant rollback feature (Vercel/Netlify support this) |
| DNS failover | Domain issues | Point DNS to previous hosting or maintenance page |

- **Rollback is one action**: button click in hosting dashboard or a single git command
- **No complex rollback**: static site. Worst case = redeploy previous build. No migrations, no data cleanup

## `.env.example`

Kept in sync with all required variables. Updated in the same commit as any env var change.

```bash
# =============================================================================
# LinkedIn API — build-time only (secrets)
# Generate credentials at https://developer.linkedin.com/
# =============================================================================
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
LINKEDIN_ACCESS_TOKEN=

# =============================================================================
# Site configuration
# =============================================================================
SITE_URL=https://your-domain.com

# =============================================================================
# Personal information — used in contact section, SEO, and JSON-LD schema
# =============================================================================
CONTACT_EMAIL=
GITHUB_USERNAME=
LINKEDIN_PROFILE_URL=
CALENDLY_URL=

# =============================================================================
# Analytics (optional)
# =============================================================================
# ANALYTICS_ID=G-XXXXXXXXXX
```

All user-provided data lives here — secrets and non-secrets alike. Agents must never ask for these values in conversation. See `architecture-rules.md` Step 0.

## Definition of Done

Portfolio-specific items (in addition to global `devops-rules.md` DoD):

- [ ] CI pipeline: install -> lint -> fetch -> transform -> build -> test -> lighthouse -> deploy
- [ ] Lighthouse CI gate at 90+ all categories
- [ ] Cache headers configured per asset type
- [ ] Security headers configured (HSTS, CSP, X-Frame-Options, Permissions-Policy)
- [ ] Preview deploys working on PRs
- [ ] `.env.example` in sync with required variables
- [ ] Post-deploy verification: site loads, content correct, no console errors
- [ ] Uptime monitoring configured

## Hard Rules (Never Do)

Portfolio-specific (in addition to global hard rules):

- Deploy without Lighthouse CI passing
- Skip security headers
- `unsafe-eval` in Content Security Policy
- Cache HTML with long TTL (always revalidate)
- Over-engineer monitoring for a personal portfolio
- Skip preview deploys on PRs (if hosting supports them)
