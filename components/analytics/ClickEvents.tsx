"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Where on the page the link sits, when the element doesn't say. */
const placement = (el: Element) => (el.closest("header") ? "header" : el.closest("footer") ? "footer" : "content");

/** Destination without query string or hash (they may carry personal data). */
const destinationOf = (a: HTMLAnchorElement) => {
  if (/^mailto:/i.test(a.href)) return "email";
  if (/^tel:/i.test(a.href)) return "phone";
  try {
    const u = new URL(a.href);
    return u.host === window.location.host ? u.pathname + (u.hash && !u.search ? u.hash : "") : `${u.host}${u.pathname}`;
  } catch {
    return undefined;
  }
};

/**
 * One delegated click listener for links, driven by stable data attributes (lib/analytics.ts):
 *   data-analytics-cta   → cta_click        { cta_name, cta_location, destination }
 *   data-analytics-nav   → navigation_click { nav_location, destination }
 *   other external links → outbound_click   { destination }  (dataLayer only — GA4 Enhanced
 *                          Measurement already records outbound clicks; see docs/analytics.md)
 * No link text or URL parameters are sent. Buttons that are not links track themselves.
 */
export function ClickEvents() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const destination = destinationOf(link);
      const ctaName = link.dataset.analyticsCta;
      if (ctaName) {
        track("cta_click", { cta_name: ctaName, cta_location: link.dataset.analyticsCtaLocation || placement(link), destination });
        return;
      }
      const navLocation = link.dataset.analyticsNav;
      if (navLocation) {
        track("navigation_click", { nav_location: navLocation, destination });
        return;
      }
      try {
        const url = new URL(link.href);
        if (/^https?:$/.test(url.protocol) && url.host !== window.location.host) {
          track("outbound_click", { destination, cta_location: placement(link) });
        }
      } catch {
        // ignore malformed links
      }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
