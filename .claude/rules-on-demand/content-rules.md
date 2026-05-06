# Content Rules — LinkedIn-to-Portfolio Content Transformation

## Extends
> None — entirely project-specific (LinkedIn data transformation concern).
> Related: `{{WORKSPACE}}/project/{{PROJECT_TYPE}}/rules.md` content architecture section.

## Scope

**In scope**: rewriting LinkedIn data into portfolio-quality copy, tone/voice for portfolio text, content structure per section, handling missing/incomplete LinkedIn data, manual content integration.

**Out of scope**: LinkedIn API integration (build script concern), visual presentation (Designer/Frontend concern), SEO meta tag generation (build pipeline concern), brand identity (Brand Strategist concern).

## Content Transformation Principles

### What Changes

| LinkedIn field | Transformation | Why |
|---|---|---|
| Headline | Rewrite for impact — active voice, benefit-oriented | LinkedIn headlines are often keyword-stuffed or generic |
| Summary | Rewrite as first-person narrative, structured for scanning | LinkedIn summaries are often walls of text |
| Position descriptions | Rewrite for impact — quantify achievements, active verbs | LinkedIn bullet points are often responsibility lists, not achievements |
| Project descriptions | Rewrite to show impact — problem, approach, outcome | LinkedIn projects often lack context |
| Skills | Categorize and prioritize — group by domain, order by proficiency | LinkedIn skills are a flat, unordered list |

### What Stays Verbatim

| LinkedIn field | Rule | Why |
|---|---|---|
| Full name | Never modify | Identity — must match exactly |
| Company names | Never modify | Proper nouns — accuracy matters |
| Job titles | Never modify unless explicitly overridden | Accuracy for professional credibility |
| Dates (start/end) | Never modify | Factual data — no interpretation |
| Certifications | Never modify names or issuers | Official credentials — accuracy is non-negotiable |
| Education | Never modify institution names or degrees | Official credentials |

### What Gets Enriched

| Content | Enrichment | Source |
|---|---|---|
| Position descriptions | Add quantified impact if available | Manual override or inference from description |
| Project descriptions | Add tech stack tags if not explicit | Inference from description + manual override |
| Skills | Add proficiency level and years | Manual categorization file |
| Bio | Add personality, interests, what drives you | Manual bio override |

## Voice & Tone

### Portfolio Voice Profile

| Attribute | Definition | Do | Don't |
|---|---|---|---|
| **Confident** | State capabilities directly without hedging | "I build scalable systems" | "I try to build good systems" |
| **Specific** | Concrete details over vague claims | "Reduced API latency by 40% serving 2M daily requests" | "Improved performance significantly" |
| **Human** | Professional but not robotic — personality shows | "I care about code that other engineers enjoy working with" | "Committed to delivering high-quality software solutions" |
| **Concise** | Every word earns its place | "Led a team of 5 engineers" | "Was responsible for leading and managing a team of 5 software engineers" |
| **Active** | Subject-verb-object, present tense for current, past for previous | "I architect distributed systems" / "Built the payment pipeline" | "Systems are architected by me" / "Was involved in building" |

### Writing Rules

- **First person for bio/about**: "I build..." not "Romain builds..." — this is a personal site
- **Third person never**: no "he/she" — it's awkward on a personal portfolio
- **Present tense for current role**: "I lead the platform team" not "I am currently leading"
- **Past tense for previous roles**: "Built the data pipeline" not "Building the data pipeline"
- **No buzzwords**: "scalable", "innovative", "cutting-edge", "passionate" — replace with specifics
- **No filler**: "In order to", "It is important to note that", "As a matter of fact" — delete
- **Numbers over adjectives**: "5 engineers", "40% faster", "2M requests/day" — not "large team", "much faster", "high traffic"
- **No em dashes**: never use "—" in generated copy. Use periods, commas, or restructure the sentence instead. Em dashes are a strong AI-generated text signal

### Buzzword Replacement Guide

| Buzzword | Replace with |
|---|---|
| "Passionate about X" | State what you actually do with X |
| "Results-driven" | Show the result with a number |
| "Team player" | Describe a collaboration outcome |
| "Problem solver" | Name a specific problem you solved |
| "Innovative" | Describe the novel approach |
| "Scalable solutions" | Name the scale (users, requests, data volume) |
| "Cutting-edge" | Name the actual technology |
| "Leveraged" | "Used" |
| "Utilized" | "Used" |
| "Spearheaded" | "Led" |
| "Synergy" | Delete the sentence |

## Section-Specific Content Rules

### Hero / Bio

- **Headline**: one sentence, under 80 characters. States what you do and for whom
- **Subheadline**: one sentence expanding the headline. Adds personality or a differentiator
- **CTA**: "View my work" or equivalent — links to the projects section
- **Photo**: LinkedIn profile photo used if available and professional quality. Otherwise omit

**Transformation example**:
```
LinkedIn headline: "Senior Software Engineer | Full-Stack | TypeScript | React | Node.js | AWS"
Portfolio headline: "I build products that engineers love to work on and users love to use."
```

### About

- **Length**: 2-3 short paragraphs (150-250 words total)
- **Structure**: what you do now, what you care about, what makes you different
- **Tone**: conversational but professional — this is where personality lives
- **Source**: LinkedIn summary, heavily rewritten. Manual override takes full precedence if present

### Experience

Per position:

| Field | Source | Transformation |
|---|---|---|
| Company | LinkedIn | Verbatim |
| Title | LinkedIn | Verbatim |
| Dates | LinkedIn | Format: "MMM YYYY - MMM YYYY" or "MMM YYYY - Present" |
| Description | LinkedIn | Rewrite: 2-4 bullet points, each showing impact (action + result + scale) |

**Bullet point formula**: `[Action verb] [what you did] [measurable result] [at what scale]`

**Example**:
```
LinkedIn: "Responsible for the development and maintenance of the company's main API platform, 
working with the team to improve performance and reliability."

Portfolio: "Architected the API platform serving 50M monthly requests. 
Cut P95 latency from 800ms to 120ms by redesigning the caching layer."
```

**Rules**:
- Max 4 bullet points per role — force prioritization
- Every bullet starts with a strong verb: built, designed, led, reduced, shipped, migrated, automated
- At least one bullet per role includes a number (users, percentage, team size, timeline)
- If LinkedIn description is empty, show title and dates only — don't fabricate content

### Projects

Per project:

| Field | Source | Transformation |
|---|---|---|
| Name | LinkedIn or manual | Verbatim |
| Description | LinkedIn or manual | Rewrite: 1-2 sentences — problem it solves, how, outcome |
| Tech stack | Inferred or manual | List of technologies as tags |
| Link | Manual | URL to demo, repo, or case study |

**Rules**:
- Manual projects appear alongside LinkedIn projects, sorted by recency or manual order
- Every project has at minimum: name, one-sentence description, and tech stack
- Projects without links are acceptable — not every project is publicly available
- Description follows: "What is it, why does it matter, what was the outcome"

### Services

Per service:

| Field | Source | Transformation |
|---|---|---|
| Title | `src/content/services.json` | Verbatim |
| Description | `src/content/services.json` | Polish for voice/tone, keep concise (1-2 sentences) |
| Highlights | `src/content/services.json` | 2-4 bullet points per service, each showing value delivered |
| Availability | `src/content/services.json` | `open`, `limited`, `closed`, or `auto`. Preserve as-is |

**Rules**:
- Services are manual-only. No LinkedIn source
- Each service must have: title, description, at least 2 highlights, and an availability status
- Descriptions follow voice rules: confident, specific, active, concise
- No buzzwords in descriptions (apply replacement guide)
- Availability is preserved verbatim by the content writer. `auto` means the frontend derives the status at build time from experience data (current role = has an experience entry with no endDate). Full-Time Engineering becomes `closed` and Contract Engineering becomes `limited` when a current role exists

### Skills

- **Categorized**: languages, frameworks/libraries, tools/platforms, practices/methodologies
- **Ordered within category**: by proficiency (strongest first) or relevance to target roles
- **No self-rating scales**: no "expert/intermediate/beginner" or star ratings — they're meaningless without context
- **Source**: LinkedIn skills list + manual categorization file for grouping and ordering

### Contact

- **Links only**: email (mailto:), LinkedIn, GitHub, Twitter/X (if relevant)
- **No contact form**: static site. If form is needed, use a third-party service (Formspree, etc.)
- **Professional email**: not a personal Gmail unless that's intentional
- **CTA copy**: "Get in touch" or "Let's talk" — not "Contact me" (too formal for a portfolio)

## Content Schema

### Output Format

The Content Writer produces `data/portfolio-content.json` with this shape:

```typescript
interface PortfolioContent {
  hero: {
    name: string;
    headline: string;
    subheadline: string;
    photoUrl: string | null;
  };
  about: {
    paragraphs: string[]; // 2-3 paragraphs
  };
  experience: Array<{
    company: string;
    title: string;
    startDate: string; // "YYYY-MM"
    endDate: string | null; // null = present
    bullets: string[]; // 2-4 impact statements
    location?: string;
  }>;
  services: Array<{
    title: string;
    description: string; // 1-2 sentences, voice-polished
    highlights: string[]; // 2-4 value-driven bullet points
    availability: "open" | "limited" | "closed" | "auto"; // "auto" = derived at build from experience data
  }>;
  projects: Array<{
    name: string;
    description: string; // 1-2 sentences
    techStack: string[];
    url?: string;
    source: "linkedin" | "manual";
  }>;
  skills: {
    [category: string]: string[]; // e.g. { "Languages": ["TypeScript", "Python", ...] }
  };
  contact: Array<{
    platform: string; // "email" | "linkedin" | "github" | etc.
    url: string;
    label: string; // display text
  }>;
  meta: {
    title: string; // "[Name] — [Headline]"
    description: string; // 150-160 chars
    lastUpdated: string; // ISO timestamp of LinkedIn data fetch
  };
}
```

### Validation Rules

- `hero.name` is required and non-empty
- `hero.headline` is required, max 80 characters
- `experience` entries sorted by `startDate` descending
- `experience[].bullets` has 1-4 items, each under 200 characters
- `services[].title` is required and non-empty
- `services[].description` is required and non-empty
- `services[].highlights` has 2-4 items
- `services[].availability` is one of `open`, `limited`, `closed`, `auto`
- `projects[].techStack` has at least 1 item
- `skills` has at least 2 categories
- `meta.description` is 100-160 characters
- All URLs are valid format

## Content Review Checklist

Before the content is considered final:

- [ ] No buzzwords remain (check against the replacement guide)
- [ ] Every experience bullet has a measurable result or specific detail
- [ ] Voice is first-person, active, present tense (current) / past tense (previous)
- [ ] Headline is under 80 characters and states what you do
- [ ] About section is 150-250 words, 2-3 paragraphs
- [ ] No fabricated content — everything traces to LinkedIn data or manual input
- [ ] Company names, titles, dates, and credentials are verbatim from source
- [ ] Skills are categorized and ordered, not a flat list
- [ ] Meta description is 100-160 characters and reads naturally
- [ ] Content schema validates against the TypeScript interface

## Hard Rules (Never Do)

- Fabricate achievements, metrics, or experiences not in source data
- Modify company names, job titles, dates, or credential details
- Use third person ("he builds", "she leads") — first person only
- Use buzzwords without replacing them with specifics
- Leave LinkedIn's raw copy unedited (responsibility lists, keyword stuffing)
- Write more than 4 bullet points per experience entry
- Use self-rating scales for skills (stars, percentages, expert/beginner)
- Include personal information beyond what's on LinkedIn (address, phone, age)
- Generate content without source data — if LinkedIn field is empty, omit the section
- Hardcode content that should come from the transformation pipeline
