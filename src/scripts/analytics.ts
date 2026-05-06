/**
 * Google Analytics engagement tracking.
 * Tracks: scroll depth, section views, section time, CV downloads,
 * outbound clicks, CTA clicks, nav clicks, theme toggles,
 * session content completion, engagement level.
 *
 * Debug mode: add ?debug_analytics to the URL to enable console logging
 * and GA4 DebugView (visible in GA4 > Admin > DebugView).
 */

// Debug mode: enable with ?debug_analytics in the URL
const DEBUG = new URLSearchParams(window.location.search).has(
  "debug_analytics",
);

const GA_ID = "";

// Section order for funnel analysis
const SECTION_ORDER: Record<string, number> = {
  hero: 1,
  about: 2,
  experience: 3,
  services: 4,
  numbers: 5,
  "featured-work": 6,
  contact: 7,
};
const TOTAL_SECTIONS = Object.keys(SECTION_ORDER).length;

// ---------------------------------------------------------------------------
// Session-level state (shared across tracking modules)
// ---------------------------------------------------------------------------

const viewedSections = new Set<string>();
let engagementScore = 0;
let sessionFlushed = false;
const pageLoadTime = performance.now();

// Ensure dataLayer and gtag exist (defensive — they should already be
// defined by the GoogleAnalytics.astro component in <head>)
/* eslint-disable prefer-rest-params */
const w = window as unknown as {
  dataLayer: unknown[];
  gtag: (...args: unknown[]) => void;
};
w.dataLayer = w.dataLayer || [];
if (typeof w.gtag !== "function") {
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
}

// When debug mode is on, reconfigure GA with debug_mode enabled
// so events appear in GA4 DebugView immediately
if (DEBUG) {
  w.gtag("config", GA_ID, { debug_mode: true });
  console.log(
    "[analytics] Debug mode enabled — events will log to console and GA4 DebugView",
  );
}

function trackEvent(name: string, params: Record<string, string | number>) {
  w.gtag("event", name, params);

  if (DEBUG) {
    console.log(`[analytics] ${name}`, params);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns the ID of the section closest to the viewport center. */
function getCurrentSection(): string {
  const sections = document.querySelectorAll<HTMLElement>("section[id]");
  const center = window.innerHeight / 2;
  let closest = "unknown";
  let minDist = Infinity;
  sections.forEach((s) => {
    const rect = s.getBoundingClientRect();
    const dist = Math.abs(rect.top + rect.height / 2 - center);
    if (dist < minDist) {
      minDist = dist;
      closest = s.id;
    }
  });
  return closest;
}

// ---------------------------------------------------------------------------
// Scroll depth tracking (25%, 50%, 75%, 100%)
// ---------------------------------------------------------------------------

function initScrollDepth() {
  const firedThresholds = new Set<number>();
  const thresholds = [25, 50, 75, 100];
  let ticking = false;

  function checkScroll() {
    const docHeight = document.documentElement.scrollHeight;
    const viewportHeight = window.innerHeight;
    const scrolled = window.scrollY;
    const percent = Math.round(((scrolled + viewportHeight) / docHeight) * 100);

    for (const t of thresholds) {
      if (percent >= t && !firedThresholds.has(t)) {
        firedThresholds.add(t);
        trackEvent("scroll_depth", {
          depth_percent: t,
          current_section: getCurrentSection(),
        });
        if (t === 50) engagementScore += 1;
        if (t === 100) engagementScore += 1;
      }
    }
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(checkScroll);
      }
    },
    { passive: true },
  );

  // Check initial position (page may load scrolled)
  checkScroll();
}

// ---------------------------------------------------------------------------
// Section view tracking (Intersection Observer)
// ---------------------------------------------------------------------------

function initSectionViews() {
  const sections = document.querySelectorAll<HTMLElement>("section[id]");
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          trackEvent("section_view", {
            section_id: id,
            section_index: SECTION_ORDER[id] ?? 0,
          });
          viewedSections.add(id);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 },
  );

  sections.forEach((s) => observer.observe(s));
}

// ---------------------------------------------------------------------------
// Click tracking via event delegation
// ---------------------------------------------------------------------------

function closestSection(el: Element): string {
  const section = el.closest("section[id]");
  return section?.id ?? "unknown";
}

function initClickTracking() {
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest("a");
    const button = target.closest("button");

    // CV download
    if (anchor?.matches(".hero__cv-option[download]")) {
      const href = anchor.getAttribute("href") ?? "";
      const format = href.endsWith(".docx") ? "docx" : "pdf";
      trackEvent("cv_download", { format });
      engagementScore += 2;
      return;
    }

    // Theme toggle
    if (button?.matches("#theme-toggle") || target.closest("#theme-toggle")) {
      // Read theme AFTER the toggle has been applied (defer to next microtask)
      queueMicrotask(() => {
        const theme = document.documentElement.classList.contains("dark")
          ? "dark"
          : "light";
        trackEvent("theme_toggle", { theme });
      });
      return;
    }

    // Nav click
    if (anchor?.matches(".header__link")) {
      const href = anchor.getAttribute("href") ?? "";
      trackEvent("nav_click", { target_section: href.replace("#", "") });
      return;
    }

    // Social / outbound links in hero
    if (anchor?.matches(".hero__social-link")) {
      const platform = anchor.getAttribute("aria-label") ?? "unknown";
      trackEvent("outbound_click", {
        platform: platform.toLowerCase(),
        url: anchor.href,
      });
      engagementScore += 2;
      return;
    }

    // Featured work project links
    if (anchor?.matches(".work__card-link")) {
      const card = anchor.closest(".work__card");
      const projectName =
        card?.querySelector(".work__card-title")?.textContent?.trim() ??
        "unknown";
      trackEvent("outbound_click", {
        platform: projectName,
        url: anchor.href,
      });
      engagementScore += 2;
      return;
    }

    // Contact section outbound links
    if (anchor && anchor.closest("#contact")) {
      const href = anchor.href;
      let platform = "unknown";
      if (href.startsWith("mailto:")) platform = "email";
      else if (href.includes("calendly")) platform = "calendly";
      else if (href.includes("linkedin")) platform = "linkedin";
      else if (href.includes("github")) platform = "github";

      trackEvent("outbound_click", { platform, url: href });
      engagementScore += 2;
      return;
    }

    // Generic CTA clicks (buttons/links with btn class not caught above)
    if (anchor?.matches(".btn--primary, .btn--secondary")) {
      trackEvent("cta_click", {
        label: anchor.textContent?.trim() ?? "",
        section: closestSection(anchor),
        destination: anchor.getAttribute("href") ?? "",
      });
      engagementScore += 2;
      return;
    }
  });
}

// ---------------------------------------------------------------------------
// Section time tracking (how long each section is visible)
// ---------------------------------------------------------------------------

const sectionTimers = new Map<
  string,
  { start: number | null; accumulated: number }
>();
const MAX_SECTION_TIME = 300; // cap at 5 minutes
const MIN_SECTION_TIME = 3; // ignore < 3 seconds (noise)

function initSectionTime() {
  const sections = document.querySelectorAll<HTMLElement>("section[id]");
  if (!sections.length) return;

  sections.forEach((s) => {
    sectionTimers.set(s.id, { start: null, accumulated: 0 });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      const now = performance.now();
      entries.forEach((entry) => {
        const id = entry.target.id;
        const timer = sectionTimers.get(id);
        if (!timer) return;

        if (entry.isIntersecting) {
          timer.start = now;
        } else if (timer.start !== null) {
          timer.accumulated = Math.min(
            timer.accumulated + (now - timer.start) / 1000,
            MAX_SECTION_TIME,
          );
          timer.start = null;
          if (timer.accumulated >= MIN_SECTION_TIME) {
            trackEvent("section_time", {
              section_id: id,
              time_seconds: Math.round(timer.accumulated),
            });
          }
        }
      });
    },
    { threshold: 0.3 },
  );

  sections.forEach((s) => observer.observe(s));
}

/** Flush timers for sections currently visible (called on session end). */
function flushSectionTimers() {
  const now = performance.now();
  sectionTimers.forEach((timer, id) => {
    if (timer.start !== null) {
      timer.accumulated = Math.min(
        timer.accumulated + (now - timer.start) / 1000,
        MAX_SECTION_TIME,
      );
      timer.start = null;
    }
    if (timer.accumulated >= MIN_SECTION_TIME) {
      trackEvent("section_time", {
        section_id: id,
        time_seconds: Math.round(timer.accumulated),
      });
      timer.accumulated = 0; // prevent double-fire
    }
  });
}

// ---------------------------------------------------------------------------
// Session-end events (content completion + engagement level)
// ---------------------------------------------------------------------------

function flushSessionEvents() {
  if (sessionFlushed) return;
  sessionFlushed = true;

  // Flush any remaining section timers
  flushSectionTimers();

  // Content completion
  const viewed = viewedSections.size;
  const pct = Math.round((viewed / TOTAL_SECTIONS) * 100);
  trackEvent("session_content_completion", {
    sections_viewed: viewed,
    sections_total: TOTAL_SECTIONS,
    completion_percent: pct,
    sections_list: [...viewedSections].join(","),
  });

  // Engagement scoring: time-based signals
  const timeOnPage = (performance.now() - pageLoadTime) / 1000;
  if (timeOnPage >= 30) engagementScore += 1;
  if (timeOnPage >= 120) engagementScore += 1;

  // Engagement scoring: section-based signals
  if (viewed >= 3) engagementScore += 1;
  if (viewed >= 5) engagementScore += 1;

  // Compute level
  let level: string;
  if (engagementScore <= 1) level = "bounce";
  else if (engagementScore <= 3) level = "light";
  else if (engagementScore <= 5) level = "engaged";
  else level = "deep";

  trackEvent("engagement_level", { level, score: engagementScore });

  if (DEBUG) {
    console.log(
      `[analytics] Session flushed — completion: ${pct}%, engagement: ${level} (${engagementScore})`,
    );
  }
}

// Primary: visibilitychange (reliable on desktop + most mobile)
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flushSessionEvents();
});

// Fallback: pagehide (more reliable on iOS Safari)
window.addEventListener("pagehide", flushSessionEvents);

// ---------------------------------------------------------------------------
// Initialize all tracking
// ---------------------------------------------------------------------------

function initAnalytics() {
  initScrollDepth();
  initSectionViews();
  initSectionTime();
  initClickTracking();

  if (DEBUG) {
    console.log(
      "[analytics] Tracking initialized — scroll depth, section views, section time, click events, session-end events",
    );
  }
}

initAnalytics();

// Re-initialize observers after Astro page transitions (if using View Transitions)
document.addEventListener("astro:after-swap", () => {
  initSectionViews();
});
