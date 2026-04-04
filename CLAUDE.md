## Required Reading

Before starting any task, read `PROJECT.md` in the project root. It describes what this project is, who it's for, current state, constraints, and agent workflow. The rules below govern *how* to build — `PROJECT.md` governs *what* and *why*.

---

# Landing Page Rules — Marketing Site & Static Site Fundamentals

Project-shape rules for landing pages, marketing sites, portfolios, blogs, and static sites regardless of framework. Covers concerns unique to content-driven, conversion-focused web pages.

## Scope

**In scope**: content architecture, SEO, performance, conversion optimization, analytics, responsive design, accessibility, legal compliance, content management, third-party integrations, multi-language, deployment, social sharing.

**Out of scope**: application state management (covered by `web-app/rules.md`), backend API design (covered by `backend-rules.md`), framework-specific patterns (covered by stack rules), generic frontend rules (covered by `frontend-rules.md`).

## Project Structure

| Directory                     | Purpose                                                           |
| ----------------------------- | ----------------------------------------------------------------- |
| `src/pages/` or `src/routes/` | One file per page — `index`, `about`, `pricing`, `blog/[slug]`    |
| `src/sections/`               | Reusable page sections — hero, features, testimonials, CTA, FAQ   |
| `src/components/`             | Shared UI components — header, footer, button, card, form         |
| `src/content/`                | Content files (Markdown, MDX, JSON, CMS integration)              |
| `src/assets/`                 | Images, icons, fonts, videos                                      |
| `src/styles/`                 | Global styles, design tokens, animation definitions               |
| `public/`                     | Static files served as-is — `robots.txt`, `sitemap.xml`, favicons |

### Rules

- **Section-based architecture**: pages are composed of sections. Each section is self-contained with its own content, styles, and logic
- **Content separate from presentation**: content lives in content files or CMS — not hardcoded in components
- **Shared header/footer**: consistent navigation and footer across all pages via a layout component
- **Asset optimization pipeline**: images optimized at build time — never serve uncompressed originals

## Content Architecture

### Above-the-Fold Strategy

| Element                | Purpose                                                   | Required             |
| ---------------------- | --------------------------------------------------------- | -------------------- |
| Headline               | What the product does — one sentence                      | Yes                  |
| Subheadline            | Who it's for and the key benefit                          | Yes                  |
| Primary CTA            | The one action you want visitors to take                  | Yes                  |
| Hero visual            | Screenshot, illustration, or video that shows the product | Strongly recommended |
| Social proof indicator | Customer count, logo bar, or rating                       | Recommended          |

### Page Section Order (Landing Page)

| Position | Section                   | Purpose                                   |
| -------- | ------------------------- | ----------------------------------------- |
| 1        | Hero                      | Hook — headline, subheadline, CTA, visual |
| 2        | Social proof              | Trust — logos, testimonials, numbers      |
| 3        | Problem/pain              | Empathy — what's wrong today              |
| 4        | Solution/features         | Value — how the product solves it         |
| 5        | How it works              | Clarity — 3-4 steps                       |
| 6        | Detailed features         | Depth — feature grid or tabs              |
| 7        | Testimonials/case studies | Credibility — real user stories           |
| 8        | Pricing (if applicable)   | Decision — clear plans and CTAs           |
| 9        | FAQ                       | Objection handling — remove doubt         |
| 10       | Final CTA                 | Conversion — repeat the primary action    |

### Rules

- **One primary CTA per page**: every page has one clear action. Secondary CTAs are visually subordinate
- **CTA above and below the fold**: primary CTA visible without scrolling AND repeated at the bottom
- **Value before ask**: explain the benefit before asking for email, signup, or payment
- **Visual hierarchy**: headline > subheadline > body > caption. Clear size and weight progression
- **Scannable content**: headings, bullet points, short paragraphs. Visitors scan — they don't read

## SEO

### Per-Page Requirements

| Element                     | Rule                                                                  |
| --------------------------- | --------------------------------------------------------------------- | ------------------------- |
| `<title>`                   | Unique per page. Format: `Page Name                                   | Brand`. Max 60 characters |
| `<meta name="description">` | Unique per page. 150-160 characters. Includes primary keyword         |
| `<link rel="canonical">`    | On every page — prevents duplicate content                            |
| `<meta name="robots">`      | `index, follow` for public pages. `noindex` for admin, staging, draft |
| `<h1>`                      | One per page. Contains the primary keyword naturally                  |
| Heading hierarchy           | `h1` > `h2` > `h3` — no skipped levels                                |

### Structured Data (JSON-LD)

| Page type    | Schema                           |
| ------------ | -------------------------------- |
| Homepage     | `Organization`, `WebSite`        |
| Product/SaaS | `Product`, `SoftwareApplication` |
| Blog post    | `Article`, `BlogPosting`         |
| FAQ section  | `FAQPage`                        |
| Pricing page | `Product` with `Offer`           |
| About/team   | `Organization`, `Person`         |

### Technical SEO

- **Sitemap**: auto-generated `sitemap.xml` listing all public pages. Updated on content changes. Submitted to Search Console
- **Robots.txt**: allow all public pages. Block admin, staging, and internal paths. Reference the sitemap
- **Open Graph tags**: `og:title`, `og:description`, `og:image`, `og:url`, `og:type` on every page
- **Twitter Card tags**: `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`
- **hreflang tags**: if multi-language, include `hreflang` for each locale. Include `x-default`
- **Internal linking**: key pages reachable within 3 clicks from homepage. No orphan pages
- **Page speed**: Google uses Core Web Vitals as a ranking factor. Meet all budgets (LCP < 2.5s, CLS < 0.1, INP < 200ms)
- **Mobile-friendly**: Google uses mobile-first indexing. Test with Mobile-Friendly Test tool

## Performance

### Budgets

| Metric                          | Budget                                                |
| ------------------------------- | ----------------------------------------------------- |
| LCP (Largest Contentful Paint)  | < 1.5s (landing pages should be faster than web apps) |
| CLS (Cumulative Layout Shift)   | < 0.05                                                |
| INP (Interaction to Next Paint) | < 100ms                                               |
| Total page weight               | < 500KB (above the fold), < 2MB total                 |
| Time to First Byte              | < 200ms (static hosting / CDN)                        |
| Total blocking time             | < 200ms                                               |
| JavaScript payload              | < 50KB (landing pages should be light on JS)          |

### Rules

- **Static generation by default**: pre-render every page at build time. No server-side rendering unless dynamic content requires it
- **Critical CSS inlined**: inline above-the-fold CSS in `<head>`. Load remaining CSS asynchronously
- **Minimal JavaScript**: landing pages should work without JS where possible. Enhance with JS for interactions
- **Image optimization**: serve WebP/AVIF with fallbacks. Use responsive `srcset`. Lazy-load below-fold images. Set explicit dimensions
- **Font loading**: preload the primary font. Use `font-display: swap`. Limit to 2 font families. Subset fonts to used characters
- **No render-blocking third-party scripts**: analytics, chat, and tracking load asynchronously after page render
- **CDN hosting**: serve from a CDN with edge caching. Cache static assets with long TTL and content-hash URLs
- **Prefetch internal links**: prefetch the next likely page on hover/focus for near-instant navigation

## Conversion Optimization

### Form Design

| Rule                                | Rationale                                                                 |
| ----------------------------------- | ------------------------------------------------------------------------- |
| Minimum fields                      | Every field reduces conversion. Ask for email only if that's all you need |
| Single-column layout                | Faster to complete. Never multi-column on mobile                          |
| Clear labels (not placeholder-only) | Placeholders disappear on focus                                           |
| Inline validation                   | Validate on blur, show errors immediately                                 |
| Prominent submit button             | High contrast, action-specific label ("Get Started", not "Submit")        |
| Loading state on submit             | Disable button + show spinner. Prevent double submission                  |
| Success confirmation                | Clear feedback after submission. Next step or thank you                   |

### CTA Design

- **Action-specific labels**: "Start Free Trial", "Get Your Report", "Join 10,000+ Teams" — not "Submit", "Click Here", "Learn More"
- **Visual prominence**: primary CTA is the highest-contrast element in its section
- **Consistent CTA across page**: the primary CTA appears multiple times (hero, mid-page, footer) — same text, same action
- **Urgency when genuine**: "Limited spots" or "Offer ends March 31" only when true — never fake urgency

### A/B Testing Hooks

- **Test-ready markup**: pages structured so headlines, CTAs, and hero images can be swapped without code changes
- **UTM parameter capture**: capture and persist UTM parameters through the session. Attach to conversion events
- **Attribution tracking**: track which page, source, and CTA led to each conversion
- **Experiment IDs**: when A/B testing, include the variant ID in analytics events for attribution

## Analytics

### Event Tracking

| Event           | Trigger                               | Data                                     |
| --------------- | ------------------------------------- | ---------------------------------------- |
| `page_view`     | Route change or page load             | URL, referrer, UTM params                |
| `scroll_depth`  | User scrolls past 25%, 50%, 75%, 100% | Depth percentage, page URL               |
| `cta_click`     | Click on any CTA                      | CTA label, position on page, destination |
| `form_start`    | First field interaction               | Form name, page URL                      |
| `form_submit`   | Successful form submission            | Form name, page URL, UTM params          |
| `form_error`    | Validation error on submit            | Error field, error type                  |
| `video_play`    | Video started                         | Video name, position                     |
| `outbound_link` | Click on external link                | Destination URL, link text               |

### Rules

- **Consent first**: no analytics fires before consent. Cookie banner on first visit. Respect "reject all"
- **Scroll tracking**: track scroll depth to identify where visitors stop reading — essential for page optimization
- **Heatmap integration**: use heatmap tools (Hotjar, Clarity) to understand click patterns and attention
- **Attribution**: every conversion event includes the landing page, traffic source, UTM parameters, and referrer
- **No PII**: analytics events never contain email, name, phone, or IP address
- **Server-side tracking**: for critical conversions (signup, purchase), track server-side as well — ad blockers can't block it

## Responsive Design

### Breakpoints

| Breakpoint | Width      | Layout changes                                                  |
| ---------- | ---------- | --------------------------------------------------------------- |
| Mobile     | < 640px    | Single column, stacked sections, hamburger nav, full-width CTAs |
| Tablet     | 640-1024px | Two-column grids, side-by-side features, condensed nav          |
| Desktop    | > 1024px   | Full layouts, feature grids, expanded navigation                |
| Wide       | > 1440px   | Max-width container, centered content, no stretched layouts     |

### Rules

- **Mobile-first CSS**: base styles are mobile. Scale up with `min-width` media queries
- **Content reflow, not content hiding**: don't hide important content on mobile — reflow it to fit
- **Touch-friendly**: 44x44px minimum touch targets. Adequate spacing between interactive elements
- **Full-width CTAs on mobile**: buttons span the full width on small screens for easy tapping
- **Image art direction**: use `<picture>` with different crops for mobile vs desktop — don't just scale down
- **Typography scaling**: body text 16px minimum on mobile. Headings scale proportionally
- **Navigation**: hamburger/drawer on mobile. Horizontal nav on desktop. Always accessible by keyboard

## Accessibility

- **Color contrast**: WCAG AA minimum (4.5:1 for text, 3:1 for large text). Test on marketing visuals, not just UI elements
- **Alt text on all images**: informative images get descriptive alt text. Decorative images get `alt=""`
- **Video captions**: all videos have captions and a transcript available
- **Focus management**: visible focus ring on all interactive elements. Tab order matches visual layout
- **Screen reader content**: hero sections, feature lists, and CTAs make sense when read linearly by a screen reader
- **Reduced motion**: hero animations, parallax, and scroll effects respect `prefers-reduced-motion`
- **Form accessibility**: every input has a visible label, error messages linked with `aria-describedby`
- **Heading structure**: content hierarchy conveyed through proper heading levels — not just visual styling
- **Skip to content**: skip-to-main-content link as the first focusable element

## Legal & Compliance

### Required Elements

| Element                    | When                                                 |
| -------------------------- | ---------------------------------------------------- |
| Cookie consent banner      | Always (if using cookies or tracking)                |
| Privacy policy link        | Always — in footer                                   |
| Terms of service link      | If collecting data or offering a service — in footer |
| Cookie policy              | If using cookies — linked from consent banner        |
| Unsubscribe link           | All marketing emails                                 |
| Data processing disclosure | If sending data to third parties (analytics, CRM)    |

### Rules

- **Cookie consent before tracking**: no cookies set and no tracking scripts loaded until consent is given. "Accept all" and "Reject all" equally prominent
- **GDPR compliance**: if serving EU visitors — consent is opt-in (not pre-checked), consent is granular (analytics vs marketing), withdrawal is easy
- **CCPA compliance**: if serving California residents — "Do Not Sell My Personal Information" link when applicable
- **Accessibility statement**: if targeting regulated industries or government — provide an accessibility statement page
- **Copyright notice**: current year in footer — "2026 Company Name. All rights reserved."

## Content Updates

### CMS Integration Patterns

| Pattern                                   | When to use                                                      |
| ----------------------------------------- | ---------------------------------------------------------------- |
| Headless CMS (Contentful, Sanity, Strapi) | Marketing team updates content independently. Structured content |
| File-based CMS (Markdown, MDX)            | Developer-managed content. Blog posts, docs                      |
| Visual editor (Builder.io, Plasmic)       | Non-technical editors need WYSIWYG. Marketing pages              |
| Hardcoded                                 | Small sites with infrequent changes. Developer-managed           |

### Rules

- **Content preview**: editors can preview changes before publishing — not just in the CMS, but on the actual page
- **Scheduled publishing**: support scheduling content to go live at a future date
- **Content versioning**: CMS maintains version history. Easy to revert to a previous version
- **Draft/published states**: unpublished content never appears on the live site — even in source code
- **Incremental builds**: content changes rebuild only the affected pages — not the entire site

## Third-Party Integrations

### Loading Strategy

| Priority | Scripts                                                 | Loading                            |
| -------- | ------------------------------------------------------- | ---------------------------------- |
| Critical | None — no third-party JS is critical for a landing page | N/A                                |
| High     | Analytics (after consent)                               | Async, after page load             |
| Medium   | Chat widget, form provider                              | Lazy-load on scroll or interaction |
| Low      | Social widgets, review embeds                           | Lazy-load on visibility            |

### Rules

- **Performance budget per integration**: measure the cost of each script (size, load time, main thread time). Remove what doesn't justify the cost
- **No render blocking**: all third-party scripts load asynchronously — never in `<head>` without `async` or `defer`
- **Fallback on failure**: if a third-party script fails to load (blocked by ad blocker, CDN down), the page still works
- **Consent-gated**: tracking and marketing scripts load only after consent. Chat and functional scripts can load immediately
- **Self-hosted when possible**: host analytics scripts and font files on your own CDN — reduces third-party requests

## Multi-Language

### URL Strategy

| Strategy        | Example                  | When                                       |
| --------------- | ------------------------ | ------------------------------------------ |
| Subdirectory    | `example.com/fr/pricing` | Most common. Single domain, easy to manage |
| Subdomain       | `fr.example.com/pricing` | Separate content teams per locale          |
| Separate domain | `example.fr/pricing`     | Strong per-country branding                |

### Rules

- **hreflang on every page**: link to all locale variants with correct `hreflang` attribute. Include `x-default`
- **Language switcher**: visible on every page. Links to the same page in the other locale — not the homepage
- **Content, not just UI**: translate page content (headlines, body, testimonials), not just the navigation
- **RTL support**: if supporting Arabic or Hebrew, test the full layout in RTL — not just text direction
- **Locale in URL**: every locale has its own URL. No cookie-based or IP-based locale detection for public pages (bad for SEO)
- **Canonical per locale**: each locale is its own canonical — `hreflang` tells search engines they're related, not duplicates

## Deployment

- **Static hosting**: serve from a CDN-backed static host (Vercel, Netlify, Cloudflare Pages, S3+CloudFront)
- **Cache strategy**: HTML cached with short TTL (60s) or stale-while-revalidate. Assets cached with long TTL and content-hash URLs
- **Preview deploys**: every PR gets a preview URL for content and design review
- **Custom domain + SSL**: HTTPS required. Auto-renewed certificates
- **Redirect management**: handle redirects for old URLs (`301`). Maintain a redirect map — never return 404 for previously published URLs
- **Build on content change**: CMS webhook triggers a rebuild. Content changes are live within minutes

## Social Sharing

### OG Images

- **Custom OG image per page**: 1200x630px. Includes the page title and brand. Not a generic logo
- **Blog post OG images**: auto-generated from the post title — or custom per post
- **Test sharing**: preview share cards on Facebook, Twitter/X, LinkedIn before publishing

### Rules

- **Share buttons optional**: if included, don't use third-party widgets (heavy). Use simple share links
- **Embed preview**: when the URL is shared on social media, the preview card (title, description, image) is correct and attractive
- **Social proof widgets**: if embedding tweets, reviews, or social posts — lazy-load. Use static snapshots when possible for performance

## Definition of Done

Every landing page task must satisfy all applicable items:

- [ ] Above-the-fold content loads in < 1.5s (LCP)
- [ ] CLS < 0.05 — no layout shift from images, fonts, or ads
- [ ] SEO meta tags (title, description, OG, canonical) set per page
- [ ] Structured data (JSON-LD) valid and appropriate for page type
- [ ] Primary CTA visible above the fold and repeated at page bottom
- [ ] Cookie consent blocks all tracking until accepted
- [ ] Privacy policy and terms of service linked in footer
- [ ] Responsive across mobile, tablet, and desktop breakpoints
- [ ] Color contrast WCAG AA on all text including marketing visuals
- [ ] All images optimized (WebP/AVIF, responsive, lazy-loaded, dimensioned)
- [ ] Third-party scripts loaded asynchronously — none render-blocking
- [ ] Analytics tracking page views, scroll depth, CTA clicks, and form submissions
- [ ] Social sharing preview cards tested and correct
- [ ] `sitemap.xml` and `robots.txt` present and valid
- [ ] All headings follow proper hierarchy (h1 > h2 > h3)

## Hard Rules (Never Do)

- JavaScript-dependent content for SEO-critical pages — HTML must be crawlable without JS
- Render-blocking third-party scripts in `<head>`
- Missing or duplicate `<title>` / `<meta description>` across pages
- Generic CTA labels ("Submit", "Click Here", "Learn More")
- Hide important content on mobile — reflow, don't hide
- Fire analytics or set cookies before user consent
- Fake urgency ("Only 3 left!") when not true
- Placeholder-only form fields without visible labels
- Missing `alt` text on informative images
- Animations that ignore `prefers-reduced-motion`
- Same OG image for every page — customize per page
- Published draft or staging content on the live site
- Missing canonical URLs — causes duplicate content
- Cookie consent with "Accept" prominent and "Reject" hidden — both equally visible
- Broken redirects for previously published URLs — maintain redirect map
- Page weight > 2MB — landing pages must be fast
