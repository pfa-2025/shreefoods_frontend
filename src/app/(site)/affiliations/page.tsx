import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState, PageHeader } from "@/components/site/section";
import { AffiliationCard } from "@/features/affiliations/affiliation-card";
import { getPage, seoMetadata } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getPage("affiliations");
  return seoMetadata(seo, { title: "Affiliations", description: "Organisations and partners Shree Foods works with." });
}

async function Affiliations() {
  const { content } = await getPage("affiliations");
  return (
    <>
      <PageHeader title="Affiliations" intro={content.intro} />
      <div className="mx-auto max-w-6xl px-6 pt-8">
        {content.items.length === 0 ? (
          <EmptyState title="No affiliations listed yet">Our partners will be listed here.</EmptyState>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2">
            {content.items.map((a, i) => (
              <li key={`${a.name}-${i}`}>
                <AffiliationCard affiliation={a} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

export default function AffiliationsPage() {
  return (
    <Suspense fallback={<PageHeader title="Affiliations" />}>
      <Affiliations />
    </Suspense>
  );
}
