// What Google Analytics is allowed to see. An order's address contains its private token
// (anyone holding it can open the order), so addresses are cleaned before they are sent.

/** Campaign parameters Analytics needs to work out where visitors came from. All others are dropped. */
const KEPT_PARAMS = /^(utm_[a-z_]+|gclid|gbraid|wbraid|fbclid)$/;

/** True for pages that must not be measured at all. */
export const isUntracked = (pathname: string) => pathname === "/admin" || pathname.startsWith("/admin/");

/** The address with the order token replaced and every non-campaign query parameter and #fragment removed. */
export function analyticsUrl(href: string): string {
  const url = new URL(href);
  const path = url.pathname.replace(/^\/order\/[^/]+/, "/order/private");
  const query = new URLSearchParams([...url.searchParams].filter(([key]) => KEPT_PARAMS.test(key))).toString();
  return `${url.origin}${path}${query ? `?${query}` : ""}`;
}

/** Replaces order tokens anywhere in an outgoing Analytics request, plain or URL-encoded. */
export const scrubOrderTokens = (text: string) => text.replace(/(\/|%2F)order(\/|%2F)[^/%&?#\s"]+/gi, "$1order$2private");
