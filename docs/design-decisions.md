# Design Decisions

Decisions made prior to implementation, informed by analysis of top engineer portfolios (Brittany Chiang, Cassie Evans, Josh Comeau, Lee Robinson, Sara Soueidan, Ben Sheridan-Edwards). These are binding for all agents.

## Design Direction

- **Aesthetic**: professional-minimal, inspired by bensheridanedwards.com
- **No heavy animation**: subtle hover states and transitions only, no scroll-triggered theatrics
- **Generous whitespace**: one idea per viewport, content breathes
- **Clear hierarchy**: always obvious what's heading, supporting text, and CTA

## Signature Element

Section headers use **JSX component syntax**: `<About />`, `<Experience />`, `<FeaturedWork />`, `<Contact />`.

- Signals developer identity through typography, not animation
- Universally recognized as code, even by non-technical visitors
- Zero JS, pure CSS/typography treatment
- Distinct from Ben's `// comment` approach

## Sections & Structure

Single static page with these sections in order:

| Section | Content | Notes |
|---|---|---|
| Hero | Photo + benefit-first headline + brand tagline as subheadline + CTAs + social links | Photo left/right, text opposite |
| About | 2-3 paragraph bio + "Outside of code" personal line | "Outside of code, you'll find me with family and friends — the only system I don't try to optimize." |
| Experience | Career timeline with inline tech tags per role | No standalone skills section — tech tags appear here |
| By the Numbers | 3-5 quantified stats | e.g. "15+ years", "90+ components", "20+ traders served daily" |
| Featured Work | Company impact stories + GitHub repos | Extensible to future content: contracts, podcasts, videos |
| Contact | "Book a Call" (Calendly link) + "Send a Message" (mailto) | Social links in hero, not duplicated here |
| Footer | Copyright + "Designed to work. Built to last." | Value statement, not decorative |

### Removed Sections

- **Skills section**: dropped. Skills appear as inline tech tags in Experience entries. Avoids "junior resume" feel at 15+ years seniority.
- **Standalone Projects section**: replaced by "Featured Work" which combines company achievements and personal GitHub projects.

## Hero Headline

- **Headline** (benefit-first): "I help engineering teams ship faster with agentic workflows." (or refined variant — Content Writer may adjust within this intent)
- **Subheadline** (brand tagline): "I build the systems that make other systems work."
- **CTAs**: "Book a Call" (Calendly) + "Send a Message" (mailto)
- **Social links**: GitHub, LinkedIn, Email — visible in hero area
- **Photo**: yes, in hero

## Content Strategy

- **Static single page** — no blog, no multi-page architecture
- **Blog content lives on LinkedIn/Medium** — linked from the site, not hosted
- **Future content types** (contracts, podcasts, YouTube) become new Featured Work entries — same card format, different link types
- **No architectural preparation for multi-page** — keep it simple, migrate later only if needed

## Contact

- **"Book a Call"**: external link to Calendly (opens new tab). No embed, no Calendly JS.
- **"Send a Message"**: `mailto:` link. No contact form, no third-party form service.
- **Social links**: GitHub + LinkedIn in hero area. Not duplicated in contact section.
- **Zero cost, zero JS overhead** for contact functionality.

## Dark Mode

- **System preference first** (`prefers-color-scheme` on initial load)
- **Toggle available** for user override
- **Preference persisted** in `localStorage`, applied before first paint
- **Two themes only**: light and dark

## Footer

- Copyright line
- Value statement: **"Designed to work. Built to last."**
- No navigation duplication, no sitemap links

## Tech Stack (Resolved)

- **Framework**: Astro (ADR-001)
- **Hosting**: Cloudflare Pages (ADR-002)
- Zero client JS by default (Astro islands only if needed for dark mode toggle)
- Free tier, unlimited bandwidth

## Inspiration Sources

These sites informed the decisions but the portfolio must NOT copy any of them:

| Site | What we took | What we avoided |
|---|---|---|
| bensheridanedwards.com | Overall professional-minimal feel, CTA approach, generous whitespace | Code comment headers (we use JSX syntax instead), specific layout |
| brittanychiang.com | Restraint, single accent color | Cursor spotlight, dark-only mode |
| leerob.com | Radical simplicity, content-first | Serif font, no photo, blog-forward |
| cassie.codes | — | Too expressive/playful for our direction |
| joshwcomeau.com | — | Too animation-heavy, blog platform hybrid |
| sarasoueidan.com | Values statement in footer | Accessibility-as-identity focus |

## Hard Rules for Agents

- Do not add scroll-triggered animations beyond basic fade-in
- Do not add a standalone skills section
- Do not embed Calendly — external link only
- Do not add a contact form
- Do not duplicate social links in both hero and contact
- Section headers must use `<SectionName />` JSX syntax
- Footer must include "Designed to work. Built to last."
- Hero must include photo
- Headline must be benefit-first, not role-first
