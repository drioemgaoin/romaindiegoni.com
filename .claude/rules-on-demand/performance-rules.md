# Performance Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/quality-and-safety/performance-rules.md`
>    (provides: Web Vitals budgets, measure-before-optimize principle, caching strategy, query optimization, profiling requirements, anti-patterns)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page performance budgets — LCP <1.5s, CLS <0.05, INP <100ms, total <500KB, JS <50KB)

## Scope

**In scope**: portfolio-specific asset budgets, profile photo optimization, JS feature allocation, critical rendering path load order, font budgets, build output verification.

**Out of scope**: generic Web Vitals budgets (CLAUDE.md), generic image/font/CSS optimization rules (CLAUDE.md + global), server-side performance (no server), caching strategy (see `deployment-rules.md`).

## Overrides

> **OVERRIDE** [CLAUDE.md/Performance]: Add FCP < 1.0s target (not in parent).
> **Rationale**: static single-page HTML with inlined critical CSS achieves this.

> **OVERRIDE** [CLAUDE.md/Performance]: Break down asset budgets per category (parent only specifies total + JS).
> **Rationale**: single-page portfolio needs granular tracking to prevent any one category from consuming the budget.

## Asset Budget Breakdown

Parent budgets: total page weight < 500KB, JS < 50KB. This file adds per-category limits:

| Asset category | Budget (gzipped) | Rationale |
|---|---|---|
| CSS total | < 30KB | Design tokens + component styles, purged unused |
| HTML | < 50KB | Content + structure for single page |
| Fonts | < 50KB | 2 families max, subset to used characters |
| Images (above fold) | < 200KB | Profile photo + hero visual, optimized |
| Images (total) | < 500KB | All images across all sections |

Additional Core Web Vital not in parent:

| Metric | Budget | Rationale |
|---|---|---|
| FCP (First Contentful Paint) | < 1.0s | Static HTML with inlined critical CSS |

## Font Budget

| Font | Max size (WOFF2) |
|---|---|
| Display (regular + bold) | < 30KB total |
| Body (regular + medium) | < 25KB total |

- **WOFF2 only**: modern format, best compression. No WOFF/TTF/EOT fallbacks needed
- **Self-host**: download from Google Fonts, serve from same origin — avoids DNS lookup

## Profile Photo Optimization

| Property | Spec |
|---|---|
| Format | WebP with JPEG fallback |
| Dimensions | Exact display size per breakpoint (300px desktop, 200px mobile) |
| Quality | 80% for WebP, 85% for JPEG |
| Loading | `loading="eager"` + `fetchpriority="high"` (above fold) |
| Dimensions in HTML | `width` and `height` attributes set — prevents CLS |

## JS Budget Allocation

Total budget: < 50KB gzipped (from CLAUDE.md). Allocated per feature:

| Feature | Estimated size | Priority |
|---|---|---|
| Dark mode toggle + persistence | < 2KB | Essential |
| Scroll-based section highlighting | < 3KB | Essential |
| Smooth scroll polyfill (if needed) | < 2KB | Only if native not supported |
| Intersection observer animations | < 3KB | Nice to have |
| Analytics | < 5KB (or async snippet) | Optional |
| **Framework runtime** | **Must justify** | Only if build-time framework requires it |

- **No heavy frameworks at runtime**: React/Vue/Svelte runtime JS is not justified unless the framework outputs zero/minimal client JS (Astro, 11ty)
- **Framework runtime > 20KB gzipped requires ADR justification**

## Critical Rendering Path — Load Order

```
1. HTML with inlined critical CSS → FCP
2. Preloaded fonts (display font for hero) → styled text visible
3. Preloaded hero image → LCP
4. Deferred CSS (below-fold styles)
5. Deferred JS (dark mode, animations)
6. Lazy-loaded images (below fold)
7. Analytics (async, non-blocking)
```

**No external requests before FCP**: no third-party scripts, no analytics, no font API calls blocking render.

## Build Output Verification

After every build, verify:

| Check | Command/Tool | Threshold |
|---|---|---|
| Total page weight | Build output analysis | < 500KB gzipped |
| JS bundle size | Build output analysis | < 50KB gzipped |
| Lighthouse CI | `npx lighthouse` or CI integration | 90+ all categories |
| Image dimensions | Manual or automated check | No oversized images |
| Unused CSS | Purge report from build tool | 0 unused rules in output |

## Definition of Done

Portfolio-specific items (in addition to CLAUDE.md and global DoD):

- [ ] FCP < 1.0s
- [ ] Per-category asset budgets met (CSS, HTML, fonts, images)
- [ ] Font budgets met per font (display < 30KB, body < 25KB)
- [ ] Profile photo optimized (WebP, exact dimensions, fetchpriority)
- [ ] JS allocation per feature within budget
- [ ] Build output verified against all thresholds

## Hard Rules (Never Do)

Portfolio-specific (in addition to CLAUDE.md and global hard rules):

- Fonts loaded from Google Fonts CDN at runtime (self-host instead)
- `font-display: block` (causes invisible text)
- JavaScript framework runtime > 20KB gzipped without ADR justification
- Exceed any per-category asset budget without documented exception and ADR
- Unoptimized images from LinkedIn served in production (compress at build time)
