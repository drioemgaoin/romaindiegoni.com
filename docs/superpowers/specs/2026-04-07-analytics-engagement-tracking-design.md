# Analytics Engagement Tracking

## Goal

Add Google Analytics custom event tracking to the portfolio site to measure visitor engagement: what content gets attention, which CTAs convert, and where visitors drop off.

## Architecture

### New file: `src/scripts/analytics.ts`

A single script (~1.5KB) that:

1. Exports a `trackEvent(name, params)` utility wrapping `window.gtag()`
2. Sets up scroll depth tracking via scroll listener (25/50/75/100% thresholds)
3. Sets up section visibility tracking via Intersection Observer
4. Wires click event tracking via event delegation on `document`

### Integration point: `BaseLayout.astro`

Import the analytics script at the end of `<body>` so it loads after DOM is ready. The existing `GoogleAnalytics.astro` component in `<head>` remains unchanged (loads gtag.js + configures the measurement ID).

### No component modifications

All click tracking uses event delegation with CSS selectors. No changes to Hero, Header, Contact, FeaturedWork, or other component files.

## Event Catalog

| Event name | Trigger | Parameters | Why it matters |
|---|---|---|---|
| `cv_download` | Click `.hero__cv-option[download]` | `format: "pdf" \| "docx"` | Measures hiring intent |
| `cta_click` | Click `.btn--primary, .btn--secondary` (non-download, non-nav) | `label: string, section: string, destination: string` | Shows which CTAs convert |
| `scroll_depth` | Scroll past threshold | `depth_percent: 25 \| 50 \| 75 \| 100` | Shows where visitors drop off |
| `section_view` | `<section id="...">` enters viewport (50% visible) | `section_id: string` | Which content gets attention |
| `outbound_click` | Click on external links (social, Calendly, project links) | `platform: string, url: string` | Measures follow-through |
| `theme_toggle` | Click `#theme-toggle` | `theme: "dark" \| "light"` | UX preference signal |
| `nav_click` | Click `.header__link` | `target_section: string` | Navigation patterns |

## Selector mapping

| Selector | Event | Extraction logic |
|---|---|---|
| `.hero__cv-option[download]` | `cv_download` | Format from href extension (.pdf/.docx) |
| `#theme-toggle` | `theme_toggle` | Read `document.documentElement.classList.contains('dark')` after toggle |
| `.header__link` | `nav_click` | `href` attribute stripped of `#` |
| `.hero__social-link` | `outbound_click` | `aria-label` for platform, `href` for URL |
| `.work__card-link` | `outbound_click` | Project name from closest `.work__card-title`, `href` for URL |
| Contact section `a[href^="http"], a[href^="mailto:"]` | `outbound_click` | Platform from href pattern, `href` for URL |
| `.btn--primary, .btn--secondary` (not matched above) | `cta_click` | `textContent` for label, closest `section` id, `href` for destination |

## Scroll depth tracking

- Track via `scroll` event listener (throttled to ~200ms via `requestAnimationFrame`)
- Fire once per threshold per page load (Set tracks which thresholds have fired)
- Thresholds: 25%, 50%, 75%, 100%
- Calculate as `(scrollY + innerHeight) / documentHeight * 100`

## Section view tracking

- Single Intersection Observer on all `<section id="...">` elements
- Threshold: 0.3 (30% visible)
- Fire once per section per page load (unobserve after first intersection)
- Event includes `section_id` matching the section's `id` attribute

## Constraints

- Total script size: < 2KB (well within 50KB JS budget)
- No new dependencies
- No consent gate changes (GA already fires without consent on this site)
- Respects existing Astro lifecycle (`astro:after-swap` for SPA transitions if applicable)
- `trackEvent` is a no-op if `window.gtag` is not defined (graceful degradation)

## Files changed

| File | Change |
|---|---|
| `src/scripts/analytics.ts` | New file: event utility + all tracking setup |
| `src/layouts/BaseLayout.astro` | Add `<script>` import for analytics.ts before `</body>` |

## Out of scope

- Changing the GA measurement ID to use env var (separate task)
- Cookie consent banner
- Server-side tracking
- A/B testing hooks
