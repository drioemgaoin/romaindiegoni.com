# QA Engineer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/qa-engineer.md`
>    (provides: static-site test plan, performance budgets, SEO test checklist, visual verification process, dark mode checks, responsive checks, animation checks, bug fix re-verification, hard gates)

## Project-Specific Additions

### Content Accuracy Tests

| Check | Source of truth | Verify |
|---|---|---|
| Name displayed | `portfolio-content.json` -> `hero.name` | Matches exactly |
| Headline | `portfolio-content.json` -> `hero.headline` | Matches, <80 chars |
| Company names | LinkedIn raw data | Verbatim — never modified |
| Job titles | LinkedIn raw data | Verbatim — never modified |
| Dates | LinkedIn raw data | Format correct, not modified |
| Skills | Content JSON + `skills-categories.json` | Present, correctly categorized |
| Contact links | `src/content/links.json` | All work, correct URLs |

### Visual Checklist — Per Section

Run at 3 breakpoints (mobile <640px, tablet 640-1024px, desktop >1024px) and 2 themes (light + dark):

| Section | What to verify |
|---|---|
| Header | Fixed position, nav links (desktop) or hamburger (mobile), dark mode toggle, active section on scroll, transparent-to-solid transition |
| Hero | Split/stacked layout, name is H1, headline readable, CTA prominent, photo or full-width text |
| About | Centered, comfortable line-height, max-width ~720px |
| Experience | Timeline (desktop) / stack (mobile), dates formatted, bullets readable, "Show more" works if >4 |
| Projects | Card grid, equal height, tech tags no overflow, links work, hover effect |
| Skills | Categories labeled, tags wrap, no horizontal scroll |
| Contact | Links centered, icons + labels visible, email CTA prominent |
| Footer | Visible, copyright present |

### Build Pipeline Test Scenarios

| Scenario | Expected |
|---|---|
| Valid LinkedIn credentials | Fetches, transforms, builds |
| Invalid credentials + cache | Falls back to cache, warns |
| No credentials, no cache | Fails with clear error |
| Empty LinkedIn profile | Builds with required fields, warns |
| Manual overrides present | Manual takes precedence |
