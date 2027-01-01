"use client";

import { useState } from "react";
import { StarInput } from "@/components/reviews/star-input";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { ApiError, api } from "@/lib/api";
import type { OwnReview } from "@/types/review";

const field =
  "mt-1.5 block w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive";

/** Used for a customer's own order, and on the public Reviews page, where there is no order to take a name from. */
export function ReviewForm({ path, nameRequired = false, onSubmitted }: { path: string; nameRequired?: boolean; onSubmitted: (r: OwnReview) => void }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const missing: Record<string, string> = {};
    if (!rating) missing.rating = "Please choose a star rating.";
    if (nameRequired && !name.trim()) missing.displayName = "Please enter your name.";
    setErrors(missing);
    if (Object.keys(missing).length) return;
    setBusy(true);
    try {
      onSubmitted(await api<OwnReview>(path, { method: "POST", json: { rating, comment, displayName: name } }));
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && Array.isArray(err.details)) {
        setErrors(Object.fromEntries((err.details as { path: string; message: string }[]).map((d) => [d.path, d.message])));
        setFormError("Please check the highlighted fields.");
      } else {
        setFormError(err instanceof ApiError ? err.message : "We couldn’t send your review. Please check your connection and try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 space-y-4">
      <StarInput value={rating} onChange={setRating} error={errors.rating} />
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="review-comment" className="text-sm font-medium">Tell us more <span className="font-normal text-muted-foreground">(optional)</span></label>
          <span className="text-xs tabular-nums text-muted-foreground" aria-hidden>{comment.length}/500</span>
        </div>
        <textarea id="review-comment" rows={4} maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} aria-invalid={!!errors.comment} className={field} />
        <FieldError message={errors.comment} />
      </div>
      <div>
        <label htmlFor="review-name" className="text-sm font-medium">Name shown with your review{!nameRequired && <span className="font-normal text-muted-foreground"> (optional)</span>}</label>
        <input id="review-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} required={nameRequired} placeholder={nameRequired ? "Your first name" : "Defaults to your first name and last initial"} aria-invalid={!!errors.displayName} className={field} />
        <FieldError message={errors.displayName} />
      </div>
      {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
      <Button type="submit" disabled={busy} className="h-11 px-6">{busy ? "Sending…" : "Send review"}</Button>
      <p className="text-xs text-muted-foreground">Reviews are checked before they appear on the website.{!nameRequired && " Your email and phone number are never shown."}</p>
    </form>
  );
}
