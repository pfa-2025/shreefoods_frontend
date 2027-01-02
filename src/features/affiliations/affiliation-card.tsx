import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import type { Affiliation } from "@/lib/content";
import { safeHref } from "@/lib/safe-href";
import { WebsitePreview } from "./website-preview";

/** A partner: picture, name, offer code, description and link. Without an uploaded picture, their website is shown instead. */
export function AffiliationCard({ affiliation: a }: { affiliation: Affiliation }) {
  const href = safeHref(a.url);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-border bg-card">
      {a.imageUrl ? (
        <div className="relative aspect-[8/5] bg-muted">
          <Image src={a.imageUrl} alt={a.imageAlt ?? ""} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      ) : (
        href && <WebsitePreview key={href} url={href} name={a.name} />
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="min-w-0 break-words font-display text-3xl text-primary">{a.name}</h2>
          {a.code && (
            <p className="rounded-md bg-secondary px-3 py-1 font-mono text-sm font-medium">
              <span className="sr-only">Offer code: </span>{a.code}
            </p>
          )}
        </div>
        {a.description && <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{a.description}</p>}
        {href && (
          <p className="mt-auto pt-5">
            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline">
              Visit {a.name} <ArrowUpRight aria-hidden className="size-4" />
            </a>
          </p>
        )}
      </div>
    </article>
  );
}
