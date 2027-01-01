"use client";

import { useState } from "react";
import { Appear } from "@/components/motion/appear";
import { AnimatedStars } from "@/components/reviews/animated-stars";
import type { OwnReview } from "@/types/review";
import { ReviewForm } from "./review-form";

/** Lets any visitor leave a review, no order needed. It stays private until the owner publishes it. */
export function PublicReview() {
  const [sent, setSent] = useState<OwnReview | null>(null);

  return (
    <section aria-labelledby="write-review-h" className="max-w-2xl rounded-md border border-border p-6">
      {sent ? (
        <Appear key="thanks">
          <h2 id="write-review-h" className="font-display text-3xl text-primary">Thanks for your review!</h2>
          <div className="mt-3 flex items-center gap-3"><AnimatedStars value={sent.rating} size="size-5" /><span className="text-sm text-muted-foreground">as {sent.displayName}</span></div>
          {sent.comment && <p className="mt-2 whitespace-pre-wrap text-sm">{sent.comment}</p>}
          <p role="status" className="mt-3 text-sm text-muted-foreground">We’ve received it. It will appear on this page once we’ve approved it.</p>
        </Appear>
      ) : (
        <>
          <h2 id="write-review-h" className="font-display text-3xl text-primary">Write a review</h2>
          <p className="mt-1 text-sm text-muted-foreground">Your honest review helps other guests. We read every one.</p>
          <ReviewForm path="/reviews" nameRequired onSubmitted={setSent} />
        </>
      )}
    </section>
  );
}
