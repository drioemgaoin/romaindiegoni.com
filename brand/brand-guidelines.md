# Romain Diegoni — Brand Guidelines

## 1. Brand Story

I build the systems that make other systems work. While most engineers ship features, I architect the foundations that let entire teams ship faster — and now, I help companies wire AI agents into their workflows so their engineering velocity doesn't just improve, it multiplies.

I don't chase trends. I study how work actually flows through an organization, find the bottlenecks that slow everyone down, and replace them with intelligent automation. The result isn't just faster code — it's teams that spend their time on problems worth solving.

## 2. Positioning

Romain Diegoni makes engineering leaders feel confident their AI investment will pay off by architecting agentic workflows that multiply team velocity.

## 3. Personality

### Precise

**In brand context**: every decision is deliberate, every word earns its place, every system is designed with intent.

- **Do**: "Reduced API latency from 800ms to 120ms by redesigning the caching layer."
- **Don't**: "Significantly improved system performance through various optimizations."

### Forward-looking

**In brand context**: operating at the frontier of AI-driven engineering, showing companies what's possible next — not what everyone already knows.

- **Do**: "I architect agentic workflows that let 5 engineers deliver what used to require 50."
- **Don't**: "I'm passionate about leveraging cutting-edge AI technologies."

### Authoritative

**In brand context**: deep expertise that speaks for itself. No hedging, no "I think maybe." Statements backed by evidence, not adjectives.

- **Do**: "Here's how the system works, what it costs, and what you'll gain."
- **Don't**: "I believe I could potentially help your team improve their processes."

## 4. Logo Rules

### Minimum Sizes

| Variant | Minimum width | Use case |
|---|---|---|
| `logo-full.svg` | 200px | Header, footer, about page |
| `logo-icon.svg` | 16px | Favicon, app icon, social avatar |
| `logo-wordmark.svg` | 120px | Horizontal space without icon room |

### Clear Space

Minimum clear space on all sides = height of the upper keystone stone. At icon scale (80px viewBox), that's 23px. Scale proportionally.

### Approved Color Combinations

| Variant | Symbol colors | Wordmark color | Background |
|---|---|---|---|
| Default (light) | `brand-400` + `brand-600` | `brand-900` (#0F2039) | White / `neutral-0` |
| Dark mode | `brand-400` + `brand-600` | `neutral-50` (#F8F9FB) | `neutral-900` (#1A1D23) |
| Single color | Black | Black | White |
| Reversed | White | White | `brand-900` (#0F2039) |

### Forbidden Uses

- Do not rotate, skew, or distort the logo
- Do not change the proportions between symbol and wordmark
- Do not place on busy backgrounds without sufficient contrast
- Do not add drop shadows, glows, or outlines
- Do not rearrange — symbol always left of wordmark in full logo
- Do not use the symbol in colors outside the approved combinations
- Do not reduce the icon below 16px — it becomes illegible

## 5. Color Guide

### Usage Rules (60/30/10)

| Proportion | Token | Where |
|---|---|---|
| 60% — Dominant | `--color-bg-base`, `--color-bg-subtle` | Page background, section backgrounds, card surfaces |
| 30% — Secondary | `--color-brand`, `--color-text-primary`, `--color-border-default` | Headings, body text, section borders, navigation |
| 10% — Accent | `--color-accent`, `--color-brand` (on interactive) | CTAs, links, hover states, active indicators |

### When to Use Each Token

| Token | Use | Don't use for |
|---|---|---|
| `--color-brand` | Section headings, nav active state, primary button bg | Body text (too heavy), large background fills |
| `--color-accent` | CTA buttons, links, hover highlights, "View project" links | Body text, backgrounds, decorative elements |
| `--color-text-primary` | Body text, card titles, experience bullets | Backgrounds (wrong semantic layer) |
| `--color-text-secondary` | Dates, metadata, captions, secondary labels | Primary content, headings |
| `--color-text-muted` | Placeholders, disabled text, fine print | Anything the user must read — contrast too low |
| `--color-bg-subtle` | Alternating section backgrounds, card backgrounds | Text color |
| `--color-bg-muted` | Code blocks, skill tag backgrounds, hover fills | Primary surfaces |
| `--color-success` | "Present" badge on current role | Decorative use |
| `--color-danger` | Form validation errors only | Decorative use, warnings |

### Approved Text/Background Pairs

| Text token | Background token | Use case |
|---|---|---|
| `--color-text-primary` | `--color-bg-base` | Default body text |
| `--color-text-primary` | `--color-bg-subtle` | Body text on subtle sections |
| `--color-text-secondary` | `--color-bg-base` | Metadata, dates |
| `--color-text-inverse` | `--color-bg-emphasis` | Footer text, inverted sections |
| `--color-text-inverse` | `--color-brand` | Primary button text |
| `--color-text-brand` | `--color-bg-base` | Highlighted text, section labels |
| `--color-text-accent` | `--color-bg-base` | Links, CTA text |

## 6. Typography Guide

### Heading Specifications

| Level | Font | Size | Weight | Line height | Letter spacing | Use |
|---|---|---|---|---|---|---|
| H1 | Inter | `--font-size-5xl` (48.8px) | 700 | 1.25 | -0.04em | Hero name — one per page |
| H2 | Inter | `--font-size-4xl` (39px) | 700 | 1.25 | -0.04em | Section headings |
| H3 | Inter | `--font-size-3xl` (31.25px) | 600 | 1.25 | 0 | Company names, project titles |
| H4 | Inter | `--font-size-2xl` (25px) | 600 | 1.25 | 0 | Subsections, card headings |
| H5 | Inter | `--font-size-xl` (20px) | 600 | 1.5 | 0 | Minor headings |
| H6 | Inter | `--font-size-lg` (18px) | 600 | 1.5 | 0.05em | Overlines, labels |

### Body Text Rules

- **Font**: Source Sans 3 for all running text
- **Base size**: `--font-size-md` (16px) — never smaller for body paragraphs
- **Line height**: `--line-height-normal` (1.5) for standard text, `--line-height-relaxed` (1.7) for the About section
- **Max line length**: 65-75 characters (approximately `max-width: 720px` at 16px)
- **Paragraph spacing**: `--space-4` (16px) between paragraphs

### Fallback Stack

```
Display: 'Inter', system-ui, -apple-system, sans-serif
Body:    'Source Sans 3', 'Segoe UI', Roboto, sans-serif
Mono:    'JetBrains Mono', 'Fira Code', 'Consolas', monospace
```

### Typography Don'ts

- Never use Inter for paragraphs longer than 2 lines
- Never use Source Sans 3 for headings
- Never mix both fonts within the same text block
- Never go below 14px (`--font-size-sm`) for any readable text
- Never use font weights outside the defined set (400, 500, 600, 700)

## 7. Voice & Tone

### 5 Writing Rules

1. **State, don't claim**: "Built the API platform serving 50M monthly requests" — not "experienced API developer"
2. **Numbers over adjectives**: "5 engineers", "40% faster", "2M requests/day" — not "large team", "much faster", "high traffic"
3. **Active voice, always**: "I architect distributed systems" — not "distributed systems are architected by me"
4. **Cut every word that doesn't work**: no "in order to", "it is important to note that", "as a matter of fact"
5. **First person, present tense for current**: "I lead" not "I am currently leading" — "Built" not "Was responsible for building"

### Do / Don't Word Pairs

| Do | Don't |
|---|---|
| Built | Was responsible for |
| Led | Spearheaded |
| Used | Leveraged / Utilized |
| Reduced | Optimized (when vague) |
| Shipped | Delivered end-to-end |
| Designed | Architected (unless literally architecture) |
| Helped | Facilitated |
| Fixed | Remediated |

### Tone by Context

**Standard copy** (hero, about, experience):
Confident, specific, human. "I build products that engineers love to work on and users love to use." Direct but not cold.

**Error messages**:
Helpful, not blaming. Brief. State what went wrong and what to do.
- Do: "Couldn't load experience data. Try refreshing the page."
- Don't: "Error 500: Internal server error occurred while fetching data."
- Don't: "Oops! Something went wrong :("

**Empty states**:
Honest, minimal. Don't over-explain.
- Do: "No projects to show yet."
- Don't: "It looks like there aren't any projects here! Check back soon for exciting updates!"

**Success messages**:
Brief confirmation. No celebration.
- Do: "Message sent. I'll get back to you soon."
- Don't: "Awesome! Your message has been successfully sent! We're so excited to hear from you!"

## 8. Iconography

| Property | Value |
|---|---|
| Style | Outlined (stroke-based), not filled |
| Corner style | Rounded corners, matching `--radius-sm` feel |
| Stroke weight | 1.5px at 24px size, scale proportionally |
| Minimum size | 16px (`--icon-sm`) |
| Recommended library | Lucide Icons (consistent stroke style, MIT license) |

### Rules

- Icons inherit text color via `currentColor` — never hardcode icon colors
- Icon-only buttons must have `aria-label`
- Prefer icon + text label for primary actions
- Decorative icons use `aria-hidden="true"`
- Use consistent sizes per context: `--icon-sm` (16px) inline, `--icon-md` (20px) in buttons, `--icon-lg` (24px) in navigation

## 9. Imagery Direction

### 3 Visual Themes

1. **Architectural precision**: clean geometric compositions, grid structures, layered planes. Reflects the "systems thinking" and Trust foundation
2. **Depth and layers**: overlapping surfaces, subtle shadows, stacked elements. Suggests complex systems made simple
3. **Forward motion**: diagonal lines, progressive reveals, scroll-driven depth. Captures the Anticipation energy without being flashy

### Avoid

- Stock photos of people at computers or whiteboards
- Abstract AI/neural network visualizations (cliche, doesn't differentiate)
- Neon colors, dark futuristic aesthetics (conflicts with Trust foundation)
- Busy, cluttered compositions (conflicts with Precise personality)
- Illustrations with a playful/cartoon style (undermines authority)

## 10. Size Tier Guide

### sm (32px height)

Dense UI, secondary actions, compact information display.

**Real example**: skill tags in the Skills section — small, compact, many visible at once. Padding is tight (`--space-1` vertical, `--space-3` horizontal), font is `--font-size-sm` (14px).

### md (40px height)

Default for all standard interactions. The size most elements should be.

**Real example**: navigation links in the header, the "View Project" button on project cards, contact link buttons. Comfortable touch target, readable at arm's length on mobile.

### lg (48px height)

Hero CTAs, primary conversion actions, high-emphasis elements.

**Real example**: the "Get in Touch" CTA button in the hero section. Large enough to command attention, generous padding (`--space-5` horizontal), font is `--font-size-lg` (18px). Only 1-2 lg elements visible per viewport.

---

```
WHY THESE DECISIONS (3 most consequential across all 6 phases):

| Decision                        | Reason                                          | Emotion link                     | Alternative rejected                |
|---------------------------------|-------------------------------------------------|----------------------------------|-------------------------------------|
| Navy-blue + amber palette       | Navy conveys institutional-grade authority; amber adds directional energy without undermining seriousness | Trust (navy) + Anticipation (amber) → Hope | Monochrome blue — too corporate, missing the frontier energy. Purple — too creative/experimental for "taken seriously" |
| Inter + Source Sans 3 pairing   | Inter IS the Linear font — matches the stated reference exactly. Source Sans 3 prevents the site from feeling like a dashboard by adding humanist warmth to body text | Trust (Inter precision) + humanist readability | Inter for everything — monotone, dashboard-like. Space Grotesk — distinctive but less established, undermines the "proven reliability" signal |
| Keystone symbol over industry icon | A keystone says "the piece everything depends on" — pure Trust emotion. An AI/circuit icon would say "I work in tech" (industry) instead of "I'm the one you can count on" (emotion) | Trust → structural reliability, foundational | Brain icon — screams "AI" but every AI company uses it, zero differentiation. Code brackets — signals "developer" not "architect" |
```

If any of these feel wrong, tell me what emotion it gives you and I will trace it back to the map.
