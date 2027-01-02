"use client";

import { useCallback, useEffect, useState } from "react";
import { safeHref } from "@/lib/safe-href";

const WIDTH = 1000;
const RETRY_MS = 5000;
const MAX_TRIES = 8;

/**
 * thum.io first: it waits for the page's own animations, so sites that fade in aren't captured blank.
 * If it doesn't answer (its free plan is limited), WordPress's mShots takes over.
 */
const screenshotUrl = (href: string, attempt: number) =>
  attempt === 0
    ? `https://image.thum.io/get/width/${WIDTH}/crop/750/wait/4/noanimate/${href}`
    : `https://s.wordpress.com/mshots/v1/${encodeURIComponent(href)}?w=${WIDTH}&h=625&retry=${attempt}`;

/**
 * A picture of a partner's website, made from its address by a free screenshot service.
 * mShots first sends a small "please wait" image while the screenshot is taken, so that one is never shown:
 * we ask again until the full-size picture arrives, and show nothing if it doesn't.
 * Use a `key` with the address, so a new address starts over.
 */
export function WebsitePreview({ url, name }: { url: string; name: string }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"loading" | "waiting" | "ready" | "failed">("loading");

  const check = useCallback(
    (img: HTMLImageElement) => {
      if (img.naturalWidth >= WIDTH) setState("ready");
      else setState(attempt + 1 < MAX_TRIES ? "waiting" : "failed");
    },
    [attempt],
  );
  // The picture can finish (or fail) before React attaches its handlers, so check once on mount as well.
  const ref = useCallback((img: HTMLImageElement | null) => { if (img?.complete) check(img); }, [check]);

  useEffect(() => {
    if (state !== "waiting") return;
    const t = setTimeout(() => {
      setAttempt((n) => n + 1);
      setState("loading");
    }, attempt === 0 ? 0 : RETRY_MS);
    return () => clearTimeout(t);
  }, [state, attempt]);

  const href = safeHref(url);
  if (!href || !/^https?:/.test(href) || state === "failed") return null;

  return (
    <div className={state === "ready" ? "aspect-[8/5] overflow-hidden bg-muted" : "skeleton aspect-[8/5] overflow-hidden"}>
      {/* A plain img: Next's image optimizer would cache the "please wait" picture. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={attempt} ref={ref} src={screenshotUrl(href, attempt)} alt={`${name} website`} width={WIDTH} height={625} referrerPolicy="no-referrer"
        onLoad={(e) => check(e.currentTarget)} onError={(e) => check(e.currentTarget)}
        className={`size-full object-cover object-top transition-opacity duration-500 ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}
