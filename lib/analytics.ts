/**
 * The one way site code talks to Google Tag Manager (GTM-TKHN4RL5, components/analytics). Pushes
 * to window.dataLayer — never replacing it — and never throws, so analytics can never break
 * navigation or a form. GA4 itself is configured inside GTM (see docs/analytics.md).
 *
 * Privacy: parameters are restricted to non-personal values (names of CTAs, page paths, public
 * content titles, categories). Never pass names, emails, phone numbers, messages or URLs that may
 * carry personal data.
 *
 * Page views are NOT pushed from code: GA4 Enhanced Measurement records them, including
 * client-side navigation ("page changes based on browser history events"). Scroll, outbound clicks
 * and file downloads are left to Enhanced Measurement as well, to avoid duplicates.
 */

export type AnalyticsEvent =
  | "cta_click"
  | "navigation_click"
  | "outbound_click"
  | "mobile_menu_open"
  | "mobile_menu_close"
  | "video_start"
  | "contact_topic_select"
  | "contact_form_start"
  | "contact_form_submit"
  | "contact_form_error"
  | "contact_form_success";

type Params = Record<string, string | number | boolean | undefined>;

export function track(event: AnalyticsEvent, params: Params = {}): void {
  try {
    if (typeof window === "undefined") return;
    const w = window as Window & { dataLayer?: Record<string, unknown>[] };
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== ""));
    (w.dataLayer = w.dataLayer || []).push({ event, page_path: window.location.pathname, ...clean });
  } catch {
    // Analytics must never affect the page.
  }
}

/**
 * Data attributes read by the delegated click listener (components/analytics/ClickEvents.tsx):
 *   data-analytics-cta="hero_primary"            → cta_click { cta_name, cta_location, destination }
 *   data-analytics-cta-location="hero"           (optional; defaults to header / footer / content)
 *   data-analytics-nav="header" | "mobile_menu" | "footer" → navigation_click { nav_location, destination }
 */
export const cta = (name: string, location?: string) => ({
  "data-analytics-cta": name,
  ...(location ? { "data-analytics-cta-location": location } : {}),
});
export const nav = (location: "header" | "mobile_menu" | "footer") => ({ "data-analytics-nav": location });
