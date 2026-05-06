# SEO Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/frontend-rules.md`
>    (provides: title/meta/OG tag format, canonical URLs, structured data patterns, sitemap/robots, SSR/SSG for SEO)
> 2. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: per-page SEO requirements, JSON-LD schema types, technical SEO checklist, internal linking)

## Scope

**In scope**: JSON-LD Person schema, portfolio meta tag content sources, profile-type OG tags, OG image requirements, keyword strategy, section semantic mapping.

**Out of scope**: generic SEO meta requirements (global `frontend-rules.md`), structured data schemas per page type (CLAUDE.md), sitemap/robots patterns (CLAUDE.md), technical SEO infrastructure (see `deployment-rules.md`), content writing (see `content-rules.md`).

## JSON-LD Person Schema

Generated at build time from `data/portfolio-content.json`:

```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "[hero.name]",
  "jobTitle": "[hero.headline — original LinkedIn headline, not rewritten]",
  "url": "[SITE_URL env var]",
  "sameAs": [
    "[LinkedIn profile URL]",
    "[GitHub profile URL]"
  ],
  "image": "[hero.photoUrl or OG image URL]",
  "description": "[meta.description from content]",
  "knowsAbout": ["[skills from content, top 10]"]
}
```

### Rules

- **Generated from content data**: never hardcoded. Changes to LinkedIn data automatically update schema
- **`jobTitle`**: use the original LinkedIn headline (accurate for search), not the rewritten portfolio headline
- **`sameAs`**: include all professional profile URLs from `src/content/links.json`
- **`knowsAbout`**: top 10 skills from content schema — helps search engines understand expertise
- **Validate**: run through Google's Rich Results Test before deployment

## Meta Tag Content Sources

| Tag | Content | Source |
|---|---|---|
| `<title>` | `[Name] — [Headline]` | `meta.title` from content |
| `<meta name="description">` | 100-160 chars summarizing expertise | `meta.description` from content |
| `<link rel="canonical">` | Production URL (SITE_URL) | Env var |
| `<meta name="author">` | Full name | `hero.name` from content |

## Profile-Type Open Graph

Portfolio uses `og:type: profile` with additional profile tags not in the generic OG spec:

| Tag | Content | Source |
|---|---|---|
| `og:type` | `profile` | Static |
| `og:locale` | `en_US` | Static (or config) |
| `profile:first_name` | First name | Content |
| `profile:last_name` | Last name | Content |

Standard OG tags (`og:title`, `og:description`, `og:image`, `og:url`) follow global patterns with content sourced from `portfolio-content.json`.

## OG Image

- **Dimensions**: 1200x630px
- **Content**: name, headline, subtle branding (brand colors, logo if available)
- **Readability**: text legible on both light and dark social media backgrounds
- **File format**: PNG or JPEG, optimized (<200KB)
- **Location**: `public/og-image.png`
- **Generated or designed**: not a screenshot. Created by the brand agent or manually designed
- **Updated with content**: if name or headline changes, OG image must be regenerated

## Sitemap

Single-page portfolio specifics (generic sitemap pattern inherited from CLAUDE.md):

- Single `<url>` entry for the one-page site
- `lastmod` updated on every build
- `changefreq: monthly`

## Section-to-Element Mapping

| Section | Element | Heading |
|---|---|---|
| Hero | `<header>` or `<section>` | `<h1>` — full name (only H1 on page) |
| About | `<section>` | `<h2>` — "About" |
| Experience | `<section>` | `<h2>` — "Experience" |
| Each position | `<article>` within experience | `<h3>` — company or role |
| Services | `<section>` | `<h2>` — "Services" |
| Each service | `<article>` within services | `<h3>` — service title |
| Projects | `<section>` | `<h2>` — "Projects" |
| Each project | `<article>` within projects | `<h3>` — project name |
| Skills | `<section>` | `<h2>` — "Skills" |
| Contact | `<section>` | `<h2>` — "Contact" or "Get in Touch" |

### Portfolio-Specific Semantic Rules

- **Section IDs for anchors**: `<section id="experience">` — matches nav links
- **`<time>` for dates**: experience dates wrapped in `<time datetime="YYYY-MM">`
- **`<address>` for contact**: wrap contact section content

## Keyword Strategy

### Target Keywords

- Full name (primary — people searching for you directly)
- "[Name] software engineer"
- "[Name] portfolio"
- Job title / headline keywords
- Core technologies (TypeScript, React, etc. — from skills)

### Rules

- **No keyword stuffing**: keywords appear naturally in content, not forced
- **Name is the primary keyword**: meta title starts with full name
- **Skills in structured data**: `knowsAbout` field in JSON-LD covers technology keywords
- **Content does the work**: good portfolio content naturally ranks — don't over-optimize

## Definition of Done

Portfolio-specific items (in addition to CLAUDE.md and global DoD):

- [ ] `<title>` matches `[Name] — [Headline]` pattern
- [ ] JSON-LD Person schema valid and matches displayed content
- [ ] OG type is `profile` with first_name/last_name tags
- [ ] OG image exists at 1200x630, readable on light and dark backgrounds
- [ ] Section-to-element mapping followed (h1 = name, h2 = sections, h3 = items)
- [ ] Social sharing verified on at least LinkedIn and Twitter

## Hard Rules (Never Do)

Portfolio-specific (in addition to global hard rules):

- Hardcode meta tags that should be generated from content
- `<title>` or meta description that doesn't include the full name
- JSON-LD with fabricated data (must match actual content)
- OG image that doesn't match actual page content
- `og:type` other than `profile` for this portfolio
- Keyword stuffing in meta tags or content
