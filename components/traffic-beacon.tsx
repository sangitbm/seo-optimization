"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Set in the admin dashboard, so the owner's own visits aren't counted. */
export const SKIP_KEY = "traffic-skip";

let first = true;

/**
 * Counts page views for /admin/traffic. Sends only the page address and, for
 * the first page, the site the visitor came from. Uses no cookies.
 */
export function TrafficBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (localStorage.getItem(SKIP_KEY)) return;
    } catch {
      // storage blocked: count the visit
    }
    const body = JSON.stringify({ path: pathname, first, referrer: first ? document.referrer : "" });
    first = false;
    navigator.sendBeacon?.("/api/visit", body);
  }, [pathname]);

  return null;
}

/** Marks this browser as the owner's. Rendered in the admin dashboard. */
export function SkipOwnVisits() {
  useEffect(() => {
    try {
      localStorage.setItem(SKIP_KEY, "1");
    } catch {
      // storage blocked: nothing to do
    }
  }, []);
  return null;
}
