# Design Rules — romaindiegoni.com Override

## Extends
> Read before this file (skip if unavailable):
> 1. `{{WORKSPACE}}/rules/technical/design-rules.md`
>    (provides: component spec format, interaction states, responsive breakpoints, accessibility standards, design tokens, animation principles, information architecture, microcopy)
> 2. `{{WORKSPACE}}/rules/technical/frontend-rules.md`
>    (provides: naming conventions, TypeScript, HTML semantics, accessibility, SEO meta, performance, images, styling, animations, component architecture, routing, forms, state management)
> 3. `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md`
>    (provides: landing-page responsive breakpoints, CTA design, form design, content architecture)

## Scope

**In scope**: section layouts, navigation design, dark mode strategy, portfolio-specific animation catalog, component conventions, content edge cases.

**Out of scope**: brand identity creation (Brand Strategist), content writing (Content Writer), implementation details (Frontend Engineer), generic component specs (global `design-rules.md`), generic responsive/animation principles (global), breakpoints (CLAUDE.md).

## Design Foundation

### Brand Token Consumption

- All visual decisions derive from `brand/design-tokens.css`
- Designer **extends** tokens for component-specific needs — never overrides brand primitives
- If a design need isn't covered by existing tokens, request an extension from Brand Strategist or propose a component-level token

### Content-First Design

- Layout adapts to content length — not the other way around
- Design for realistic content: actual LinkedIn data lengths, not "Lorem ipsum"
- Handle edge cases: very long job titles, many positions, few skills, missing photo
- Content schema (`data/portfolio-content.json`) defines what's available — don't design for fields that don't exist

## Page Layout

### Single-Page Structure

```
┌─��────────────────��───────┐
│ Header (fixed)           │  ← Nav links + dark mode toggle
├──���───────────────────────┤
│ Hero                     │  ← Above the fold: name, headline, CTA
├───────��──────────────────┤
│ About                    │  ��� Bio paragraphs
├──────────────────────────┤
│ Experience               │  ← Career timeline
├──────────────────────────┤
│ Services                 │  ← Service offerings grid
├──────────────────────────┤
│ Projects                 │  ← Portfolio grid
├────────────────��─────────┤
│ Skills                   │  ← Categorized tags
├──────────────────────────┤
│ Contact                  │  ← Links
���─────────────────────���────┤
│ Footer                   │  ← Copyright, credits
└─────────────────────��────┘
```

### Section Spacing

- Sections separated by consistent vertical spacing using `--space-*` tokens
- Visual separators between sections: whitespace preferred, subtle borders or background alternation acceptable
- No section bleeds into the next visually

### Container Width

- Max content width: 1200px (or per brand token `--container-max`)
- Hero can be full-width background with contained content
- Consistent horizontal padding per breakpoint

NOTE: CLAUDE.md defines a Wide breakpoint (>1440px) with max-width container. This portfolio's `--container-max: 1200px` naturally handles wide screens without a separate breakpoint.

## Section-Specific Design

### Hero Section

| Element | Desktop | Mobile |
|---|---|---|
| Layout | Split — text left, photo right | Stacked — photo top, text below |
| Name | H1, display font | H1, slightly smaller |
| Headline | Large body text, 1 line | Allowed to wrap to 2 lines |
| Subheadline | Body text, muted color | Same |
| CTA button | Primary button, large size | Full-width button |
| Photo | Circle or rounded square, max 300px | Centered, max 200px |

**States**:
- Photo available: show photo
- Photo missing: hide photo area, text takes full width
- Reduced motion: no entrance animation

### About Section

| Element | Spec |
|---|---|
| Layout | Single column, centered, max-width 720px for readability |
| Text | Body font, comfortable line-height (1.6-1.7), max 75 characters per line |
| Paragraphs | 2-3 paragraphs with spacing between |

### Experience Section

| Element | Desktop | Mobile |
|---|---|---|
| Layout | Vertical timeline, left-aligned | Simplified timeline, no decorative line |
| Timeline item | Company + title + dates on one level, bullets below | Stacked: company, title, dates, then bullets |
| Date format | "MMM YYYY — MMM YYYY" or "MMM YYYY — Present" | Same |
| Expand/collapse | Optional: show 2 bullets, expand for more | Always expanded (less interaction needed on mobile) |

**States**:
- Many positions (>6): show first 4, "Show more" button for rest
- Empty description: show title + dates only, no empty bullet area
- Current role: visual indicator ("Present" badge or different styling)

### Projects Section

| Element | Desktop | Mobile |
|---|---|---|
| Layout | 2-3 column card grid | Single column stack |
| Card | Name, description (2 lines), tech tags, link icon | Same, full width |
| Tech tags | Horizontal scroll if overflow | Wrap to multiple lines |
| Link | External link icon on hover | Always visible tap target |

**States**:
- No URL: card without link indicator, still shows description
- Many projects (>6): show first 6, "View all" button
- Few projects (<3): 2-column layout max, centered

### Skills Section

| Element | Desktop | Mobile |
|---|---|---|
| Layout | Category headings with tag groups below | Same, narrower |
| Category | H3 heading | Same |
| Tags | Horizontal wrap, consistent size | Same, smaller padding |
| Ordering | Most relevant category first | Same |

**States**:
- Single category: no category heading needed
- Many skills in one category (>12): consider 2-column within category
- Few total skills (<5): simpler layout, no categories needed

### Contact Section

| Element | Spec |
|---|---|
| Layout | Centered, horizontal link row on desktop, vertical stack on mobile |
| Links | Icon + label for each (email, LinkedIn, GitHub, etc.) |
| Style | Primary CTA styling for email, secondary for other links |
| Copy | "Get in touch" or "Let's connect" heading |

## Navigation

### Desktop Header

- Fixed position, transparent over hero, solid background on scroll
- Section links: smooth scroll to anchors
- Active section highlighted based on scroll position (intersection observer)
- Dark mode toggle: icon button, rightmost position
- Skip-to-content link: first focusable element, visible on focus

### Mobile Header

- Fixed position
- Hamburger menu (or bottom sheet) with section links
- Dark mode toggle inside mobile menu
- Close on link tap (navigates to section)

### Header States

| State | Behavior |
|---|---|
| At top of page | Transparent background (if hero has solid/gradient background) |
| Scrolled | Solid background with subtle shadow |
| Mobile menu open | Full-screen overlay or slide-in panel, body scroll locked |
| Active section | Current section link has visual indicator |

## Dark Mode

### Strategy

- **System preference first**: respect `prefers-color-scheme` on initial load
- **Toggle available**: user can override system preference
- **Preference persisted**: store choice in `localStorage`, apply before first paint (no flash)
- **Two themes only**: light and dark. No custom themes

### Implementation Rules

- All colors through CSS custom properties (from `brand/design-tokens.css`)
- Dark mode swaps **semantic tokens only** — never primitive values
- Images: add subtle dark background or adjust opacity if needed. No inverted images
- Code blocks / technical content: dark-on-light in light mode, light-on-dark in dark mode
- Shadows: reduce or remove in dark mode (dark surfaces don't cast visible shadows)
- Borders: may need increased contrast in dark mode

### Testing

- Both modes must pass WCAG AA contrast
- No element should be invisible or unreadable in either mode
- OG image designed for good appearance on both light and dark social media backgrounds

## Animation Catalog

Durations and easings follow global `design-rules.md`. Portfolio-specific animations:

| Animation | When | Duration | Easing |
|---|---|---|---|
| Section entrance | Scroll into view (intersection observer) | 300-400ms | ease-out |
| Header transition | Scroll past hero area | 200ms | ease-in-out |
| Button hover | Mouse enter | 150ms | ease-out |
| Dark mode switch | Toggle click | 200ms | ease-in-out |
| Card hover lift | Mouse enter on project card | 200ms | ease-out |
| Skill tag hover | Mouse enter | 100ms | ease-out |

- **No loading spinners** — content is static, it's either there or it's not
- **No auto-playing animations** — all triggered by user interaction or scroll

## Section Wrapper

Every section uses a consistent wrapper:
- Semantic `<section>` element with `id` for anchor navigation
- `aria-labelledby` pointing to section heading
- Consistent vertical padding using spacing tokens
- Max-width container with horizontal padding
- Focus ring: visible, uses `--focus-ring` token from brand
- Border radius: consistent per component type (cards, buttons, tags, inputs)

## Definition of Done

Portfolio-specific items (in addition to global `design-rules.md` DoD):

- [ ] All section states specified (content present, content missing, many items, few items)
- [ ] Dark mode appearance specified for every component
- [ ] Content edge cases documented (long titles, missing photo, empty sections)
- [ ] Navigation behavior specified for all breakpoints
- [ ] Header states defined (top, scrolled, mobile menu, active section)

## Hard Rules (Never Do)

Portfolio-specific (in addition to global hard rules):

- Override brand primitive tokens — extend with component tokens only
- Design for placeholder content — use realistic LinkedIn data lengths
- Skip dark mode for any component
- Design sections that depend on other sections' state
- Auto-playing animations or carousels
- Contact form without a form service (this is a static site)
