"use client";

import { Appear } from "@/components/motion/appear";
import { AnimatedStars } from "@/components/reviews/animated-stars";
import { ReviewForm } from "@/features/reviews/review-form";
import type { PublicOrder } from "@/types/order";
import type { OwnReview } from "@/types/review";

/** "How was your order?" Appears once the order is ready; one review per order. */
export function ReviewSection({ token, order, onSubmitted }: { token: string; order: PublicOrder; onSubmitted: (r: OwnReview) => void }) {
  if (order.review) {
    const r = order.review;
    return (
      <Appear key="thanks">
      <section aria-labelledby="review-h" className="rounded-md border border-border p-5">
        <h2 id="review-h" className="font-display text-2xl text-primary">Thanks for your review!</h2>
        <div className="mt-3 flex items-center gap-3"><AnimatedStars value={r.rating} size="size-5" /><span className="text-sm text-muted-foreground">as {r.displayName}</span></div>
        {r.comment && <p className="mt-2 whitespace-pre-wrap text-sm">{r.comment}</p>}
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {r.visibility === "public" ? "Your review is shown on our Reviews page." : "We’ve received it. It will appear on our Reviews page once we’ve approved it."}
        </p>
        {r.reply && (
          <div className="mt-3 rounded-md bg-secondary px-4 py-3 text-sm">
            <p className="font-medium">Reply from {order.restaurantName}</p>
            <p className="mt-1 whitespace-pre-wrap">{r.reply}</p>
          </div>
        )}
      </section>
      </Appear>
    );
  }

  if (!order.canReview) {
    if (order.fulfillmentStatus === "CANCELLED") return null;
    return <p className="text-sm text-muted-foreground">You’ll be able to leave a review once your order is ready.</p>;
  }

  return (
    <Appear key="form">
    <section aria-labelledby="review-h" className="rounded-md border border-border p-6">
      <h2 id="review-h" className="font-display text-2xl text-primary">How was your order?</h2>
      <p className="mt-1 text-sm text-muted-foreground">Your honest review helps other guests. We read every one.</p>
      <ReviewForm path={`/orders/${encodeURIComponent(token)}/review`} onSubmitted={onSubmitted} />
    </section>
    </Appear>
  );
}
