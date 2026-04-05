# ADR-001: Framework Selection — Astro

**Status**: Accepted
**Date**: 2026-04-05
**Decision makers**: Romain Diegoni

## Context

The portfolio site needs a static site generator that produces HTML/CSS/JS with zero or near-zero client JavaScript. Content is pulled from LinkedIn at build time and baked into static HTML. The site is a single page with 7 sections.

## Options Considered

| Framework | Client JS | Build-time data | Component model | Verdict |
|---|---|---|---|---|
| **Astro** | 0 KB by default (islands opt-in) | Native `Astro.glob`, JSON imports | `.astro` SFCs, scoped CSS | **Selected** |
| 11ty (Eleventy) | 0 KB by default | Data cascade, JS data files | Nunjucks/Liquid templates | Good but weaker DX |
| Next.js (static export) | ~80KB+ React runtime | `getStaticProps` | React components | Runtime JS exceeds budget |
| SvelteKit (static adapter) | ~5-15KB Svelte runtime | `+page.server.ts` | Svelte components | Unnecessary runtime for static content |

## Decision

**Astro** — it produces zero client JS by default, has first-class TypeScript support, scoped CSS per component, and native JSON imports for the content pipeline. The `.astro` single-file component format maps cleanly to the section-per-directory architecture.

## Rationale

1. **Zero client JS**: Astro ships no JavaScript unless explicitly opted in via islands. The portfolio's JS budget is <50KB — Astro stays at 0KB for content rendering
2. **Build-time data**: JSON imports (`import content from '@data/portfolio-content.json'`) work natively — no data loading API needed
3. **Scoped CSS**: Each `.astro` component gets scoped styles by default, matching the section self-containment rule
4. **TypeScript strict**: Full TS support with path aliases
5. **Fast builds**: <1s for a single-page site
6. **Ecosystem**: Active maintenance, growing adoption, good Cloudflare Pages integration

## Consequences

- Components use `.astro` syntax (not JSX/Svelte/Vue) — team familiarity may vary
- Interactive elements (dark mode toggle, mobile menu) use vanilla JS `<script>` tags, not a framework
- If future pages need client interactivity, Astro islands can add React/Svelte/Vue per-component
