"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";
import { analyticsUrl, isUntracked, scrubOrderTokens } from "@/lib/analytics";

// Public by design (it is visible in every page). Only production builds measure by default,
// so local development doesn't show up in the traffic reports.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? (process.env.NODE_ENV === "production" ? "GTM-TNZHNN9R" : "");

// The Analytics property the Tag Manager container sends to. Only used to switch it off in the admin
// area, so it must be updated here if the container is ever pointed at another property.
const GA_ID = "G-8HZ2P546CM";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const setDisabled = (disabled: boolean) => {
  // Google's opt-out switch: while true, gtag.js sends nothing.
  (window as unknown as Record<string, unknown>)[`ga-disable-${GA_ID}`] = disabled;
};

/**
 * Analytics can also record page changes by itself (a setting in the GA dashboard), and then reports
 * the address being left as the referrer, token included, whatever we set above. So the last step
 * before anything goes to Google removes order tokens from it.
 */
function scrubAnalyticsRequests() {
  const isAnalytics = (url: string) => /(google-analytics\.com|analytics\.google\.com|google\.com)\/.*collect/.test(url);
  const clean = <T,>(value: T) => (typeof value === "string" ? (scrubOrderTokens(value) as T) : value);

  const send = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = (url, data) => (isAnalytics(String(url)) ? send(clean(String(url)), clean(data)) : send(url, data));

  const original = window.fetch;
  window.fetch = (input, init) =>
    typeof input !== "object" && isAnalytics(String(input))
      ? original(clean(String(input)), init && { ...init, body: clean(init.body) })
      : original(input, init);
}

let scrubbing = false;

export function GoogleAnalytics() {
  const pathname = usePathname();
  const previous = useRef("");
  const configured = useRef(false);
  const tracked = Boolean(GTM_ID) && !isUntracked(pathname);

  useEffect(() => {
    if (!GTM_ID) return;
    if (!scrubbing) {
      scrubbing = true;
      scrubAnalyticsRequests();
    }
    // Also covers moving into the admin area after the tag has loaded.
    setDisabled(!tracked);
    if (!tracked) return;

    window.dataLayer ??= [];
    window.gtag ??= function gtag() {
      // gtag.js only understands the `arguments` object, not an array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };

    const page_location = analyticsUrl(window.location.href);
    const page_referrer = previous.current || (document.referrer ? analyticsUrl(document.referrer) : "");
    if (page_location === previous.current) return;
    previous.current = page_location;

    // Set for every event (scrolls, clicks…), so none of them falls back to the real address.
    window.gtag("set", { page_location, page_referrer });
    if (!configured.current) {
      // Starts the container, which sets up Analytics and counts page views by itself, including
      // later page changes. Reporting those here as well would count them twice.
      configured.current = true;
      window.gtag("js", new Date());
    }
  }, [pathname, tracked]);

  return tracked ? <Script id="gtm" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" /> : null;
}
