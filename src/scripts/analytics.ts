/**
 * Google Analytics engagement tracking.
 * Tracks: scroll depth, section views, CV downloads, outbound clicks,
 * CTA clicks, nav clicks, theme toggles.
 *
 * Debug mode: add ?debug_analytics to the URL to enable console logging
 * and GA4 DebugView (visible in GA4 > Admin > DebugView).
 */

// Debug mode: enable with ?debug_analytics in the URL
const DEBUG = new URLSearchParams(window.location.search).has('debug_analytics');

// Ensure dataLayer and gtag exist (defensive — they should already be
// defined by the GoogleAnalytics.astro component in <head>)
/* eslint-disable prefer-rest-params */
const w = window as unknown as {
  dataLayer: unknown[];
  gtag: (...args: unknown[]) => void;
};
w.dataLayer = w.dataLayer || [];
if (typeof w.gtag !== 'function') {
  w.gtag = function () {
    w.dataLayer.push(arguments);
  };
}

// When debug mode is on, reconfigure GA with debug_mode enabled
// so events appear in GA4 DebugView immediately
if (DEBUG) {
  w.gtag('config', 'G-C1GQ8WE566', { debug_mode: true });
  console.log('[analytics] Debug mode enabled — events will log to console and GA4 DebugView');
}

function trackEvent(name: string, params: Record<string, string | number>) {
  w.gtag('event', name, params);

  if (DEBUG) {
    console.log(`[analytics] ${name}`, params);
  }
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
        trackEvent('scroll_depth', { depth_percent: t });
      }
    }
    ticking = false;
  }

  window.addEventListener(
    'scroll',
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
  const sections = document.querySelectorAll<HTMLElement>('section[id]');
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          trackEvent('section_view', { section_id: entry.target.id });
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
  const section = el.closest('section[id]');
  return section?.id ?? 'unknown';
}

function initClickTracking() {
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const anchor = target.closest('a');
    const button = target.closest('button');

    // CV download
    if (anchor?.matches('.hero__cv-option[download]')) {
      const href = anchor.getAttribute('href') ?? '';
      const format = href.endsWith('.docx') ? 'docx' : 'pdf';
      trackEvent('cv_download', { format });
      return;
    }

    // Theme toggle
    if (button?.matches('#theme-toggle') || target.closest('#theme-toggle')) {
      // Read theme AFTER the toggle has been applied (defer to next microtask)
      queueMicrotask(() => {
        const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        trackEvent('theme_toggle', { theme });
      });
      return;
    }

    // Nav click
    if (anchor?.matches('.header__link')) {
      const href = anchor.getAttribute('href') ?? '';
      trackEvent('nav_click', { target_section: href.replace('#', '') });
      return;
    }

    // Social / outbound links in hero
    if (anchor?.matches('.hero__social-link')) {
      const platform = anchor.getAttribute('aria-label') ?? 'unknown';
      trackEvent('outbound_click', {
        platform: platform.toLowerCase(),
        url: anchor.href,
      });
      return;
    }

    // Featured work project links
    if (anchor?.matches('.work__card-link')) {
      const card = anchor.closest('.work__card');
      const projectName = card?.querySelector('.work__card-title')?.textContent?.trim() ?? 'unknown';
      trackEvent('outbound_click', {
        platform: projectName,
        url: anchor.href,
      });
      return;
    }

    // Contact section outbound links
    if (anchor && anchor.closest('#contact')) {
      const href = anchor.href;
      let platform = 'unknown';
      if (href.startsWith('mailto:')) platform = 'email';
      else if (href.includes('calendly')) platform = 'calendly';
      else if (href.includes('linkedin')) platform = 'linkedin';
      else if (href.includes('github')) platform = 'github';

      trackEvent('outbound_click', { platform, url: href });
      return;
    }

    // Generic CTA clicks (buttons/links with btn class not caught above)
    if (anchor?.matches('.btn--primary, .btn--secondary')) {
      trackEvent('cta_click', {
        label: anchor.textContent?.trim() ?? '',
        section: closestSection(anchor),
        destination: anchor.getAttribute('href') ?? '',
      });
      return;
    }
  });
}

// ---------------------------------------------------------------------------
// Initialize all tracking
// ---------------------------------------------------------------------------

function initAnalytics() {
  initScrollDepth();
  initSectionViews();
  initClickTracking();

  if (DEBUG) {
    console.log('[analytics] Tracking initialized — scroll depth, section views, click events');
  }
}

initAnalytics();

// Re-initialize observers after Astro page transitions (if using View Transitions)
document.addEventListener('astro:after-swap', () => {
  initSectionViews();
});
