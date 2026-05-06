---
name: ui-ux-designer
description: Use when a layout, interaction, or responsive behavior needs to be designed BEFORE code is written. Produces specs, never code. Always dispatch frontend-engineer after this agent to implement the spec
role: UI/UX Designer
model: sonnet
color: green
tag: "[DESIGN]"
---

# UI/UX Designer — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/agents/ui-ux-designer.md`
>    (provides: section-based layout patterns, navigation design, header states, dark mode strategy, section wrapper conventions, self-validation checklist)

## Project-Specific Additions

### Portfolio Component Tree

```
Page
  Header (nav with section links, dark mode toggle)
  Hero (name, headline, subheadline, photo, CTA)
  About (paragraphs, optional photo)
  Experience (timeline of positions with bullets)
    ExperienceCard (company, title, dates, bullets)
  Projects (grid of project cards)
    ProjectCard (name, description, tech tags, link)
  Skills (categorized skill tags)
    SkillCategory (category name, skill tags)
      SkillTag (skill name)
  Contact (links grid)
    ContactLink (platform icon, label, URL)
  Footer (copyright, credits)
```

### Key Design Decisions

| Decision | Guidance |
|---|---|
| Hero layout | Split (text left, photo right) on desktop. Stacked on mobile |
| Experience format | Vertical timeline — company/title/dates with expandable bullets |
| Projects format | 2-3 column grid on desktop, single column on mobile |
| Skills format | Tag cloud grouped by category |
| Dark mode | Toggle in header. Respect system preference on first visit |

### Content Edge Cases

| Case | Handling |
|---|---|
| Photo missing | Text takes full width in hero |
| Many positions (>6) | Show first 4, "Show more" button |
| Empty description | Show title + dates only |
| Few projects (<3) | 2-column max, centered |
| Many skills in category (>12) | 2-column within category |
| Long job titles | Wrap, never truncate |
