# ADR-002: Hosting Selection — Cloudflare Pages

**Status**: Accepted
**Date**: 2026-04-05
**Decision makers**: Romain Diegoni

## Context

The portfolio needs static hosting with custom domain, HTTPS, preview deploys, and build-from-git. Budget is free tier. The site is low-traffic (personal portfolio).

## Options Considered

| Platform | Free tier | Preview deploys | Build from git | Custom headers | Edge network |
|---|---|---|---|---|---|
| **Cloudflare Pages** | Unlimited bandwidth, 500 builds/mo | Yes | Yes | `_headers` file | Global CDN |
| Vercel | 100GB bandwidth | Yes | Yes | `vercel.json` | Global CDN |
| Netlify | 100GB bandwidth | Yes | Yes | `_headers` file | Global CDN |
| GitHub Pages + Actions | Unlimited bandwidth | No (manual) | Via Actions | No custom headers | CDN via Fastly |

## Decision

**Cloudflare Pages** — unlimited bandwidth on free tier, `_headers` file for security/cache headers, preview deploys per PR, and global edge network.

## Rationale

1. **Unlimited bandwidth**: no risk of hitting limits on a personal site, unlike Vercel/Netlify's 100GB
2. **500 builds/month**: more than sufficient for a portfolio that rebuilds on content changes
3. **`_headers` file**: same format as Netlify, easy to configure security headers (CSP, HSTS, X-Frame-Options) and per-asset cache control
4. **Preview deploys**: every PR gets a unique URL for review before merging
5. **Custom domain + HTTPS**: automatic SSL, DNS managed in Cloudflare
6. **Build command**: `npm run build` — straightforward integration

## Consequences

- Build environment variables (LinkedIn credentials) stored in Cloudflare Pages settings
- HSTS preload should be enabled only after verifying HTTPS works on the custom domain
- No server-side functions needed (static site), but Cloudflare Workers available if future needs arise
- `_headers` and `_redirects` files in `public/` are the configuration mechanism
