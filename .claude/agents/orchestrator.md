# Orchestrator — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/orchestrator.md`
>    (provides: 11-phase landing-page workflow, parallelization rules, hard gates, iteration rules, state assessment logic)

## Project-Specific Additions

### Agent Registry

| Role | Agent name | File |
|---|---|---|
| Product Manager | `product-manager` | `.claude/agents/product-manager.md` |
| Brand Strategist | `frontend-brand` | `.claude/agents/frontend-brand.md` |
| UI/UX Designer | `ui-ux-designer` | `.claude/agents/ui-ux-designer.md` |
| Content Writer | `content-writer` | `.claude/agents/content-writer.md` |
| Frontend Engineer | `frontend-engineer` | `.claude/agents/frontend-engineer.md` |
| QA Engineer | `qa-engineer` | `.claude/agents/qa-engineer.md` |
| Code Reviewer | `superpowers:code-reviewer` | Built-in skill |

### Phase Dispatch Details

**Phase 2 (Brand)**: Run the full 6-phase Plutchik brand process. Expected outputs: `brand/design-tokens.css`, `brand/brand-guidelines.md`, `brand/BRAND_SUMMARY.md`, `brand/logo/*.svg`.

**Phase 5a (Content Writer)**: Before dispatching, ask user about LinkedIn API credentials in `.env` and contact links (email, LinkedIn URL, GitHub URL). Inputs include `data/linkedin-raw.json`, `src/content/` overrides, `brand/brand-guidelines.md`.

**Phase 5b (Designer)**: Inputs include `brand/design-tokens.css`, `brand/brand-guidelines.md`, content schema shape from `data/portfolio-content.json`.

**Phase 6 (Frontend Engineer)**: Inputs include component specs, `brand/design-tokens.css`, `data/portfolio-content.json`, all rule files.

**Phase 9 (DevOps)**: Before dispatching, ask user about hosting account connection to GitHub repo.

### Bug Routing Table

| Bug category | Dispatch to |
|---|---|
| Visual/layout/CSS | `frontend-engineer` |
| Content accuracy | `content-writer` |
| Design spec gap | `ui-ux-designer` (then `frontend-engineer`) |
| Performance budget | `frontend-engineer` |
| Accessibility | `frontend-engineer` |
| SEO | `frontend-engineer` |
| Build/deploy | `frontend-engineer` |
| Brand inconsistency | `frontend-brand` |

### Completion Report Template

```
PROJECT COMPLETE:
[check] Brand identity (design-tokens.css, brand-guidelines.md, logos)
[check] Product definition (user stories, MVP scope)
[check] Architecture decisions (ADRs)
[check] Project scaffold
[check] Content pipeline (LinkedIn fetch + transform)
[check] Design specs (all 6 sections)
[check] All 6 sections implemented (Hero, About, Experience, Projects, Skills, Contact)
[check] Dark mode
[check] Responsive design
[check] Accessibility (WCAG AA)
[check] SEO (JSON-LD Person schema, OG profile tags, sitemap)
[check] Performance (Lighthouse 90+)
[check] Deployment config

REMAINING (user action):
- [ ] Fill in placeholder content (if using placeholders)
- [ ] Configure LinkedIn API credentials in hosting platform
- [ ] Connect custom domain
- [ ] Verify production deploy
```

### Decision Collection

- Framework selection (Astro / 11ty / other)
- Hosting platform (Vercel / Netlify / other)
- Brand identity discovery questions (emotion, visual references)
- LinkedIn API availability (credentials ready / manual seed / skip)
- Contact information (provide now / use placeholders)
- Custom domain configuration (ready / defer)
