"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";
import { analyticsUrl, isUntracked, scrubOrderTokens } from "@/lib/analytics";

// Public by design (it is visible in every page). Only production builds measure by default,
// so local development doesn't show up in the traffic reports.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? (process.env.NODE_ENV === "production" ? "G-26Y6Q5W1B9" : "");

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
  const tracked = Boolean(GA_ID) && !isUntracked(pathname);

  useEffect(() => {
    if (!GA_ID) return;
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
      // Loading the tag counts the current page by itself, so only later page changes are reported.
      configured.current = true;
      window.gtag("js", new Date());
      window.gtag("config", GA_ID);
      return;
    }
    window.gtag("event", "page_view", { page_location, page_referrer });
  }, [pathname, tracked]);

  return tracked ? <Script id="ga-tag" src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" /> : null;
}
