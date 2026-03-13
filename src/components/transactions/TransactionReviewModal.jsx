"use client";
import { useEffect, useMemo, useState } from "react";
import { Star, X } from "lucide-react";

const reviewTags = ["Fast", "Secure", "Great rate", "Friendly support", "Smooth process"];

export default function TransactionReviewModal({
  transaction,
  open,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
}) {
  const [rating, setRating] = useState(4);
  const [tags, setTags] = useState(["Fast"]);
  const [comment, setComment] = useState("");

  const title = useMemo(() => {
    if (!transaction) return "";
    return `${transaction.from} -> ${transaction.to}`;
  }, [transaction]);

  useEffect(() => {
    if (!transaction) return;
    setRating(transaction.review?.rating || 4);
    setTags(transaction.review?.tags || ["Fast"]);
    setComment(transaction.review?.comment || "");
  }, [transaction]);

  if (!open || !transaction) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl premium-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400">Review for</p>
            <p className="text-lg font-black text-slate-900">{title}</p>
          </div>
          <button
            className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className={`h-10 w-10 rounded-full flex items-center justify-center border ${
                rating >= star ? "bg-amber-400/20 border-amber-400" : "border-slate-200"
              }`}
            >
              <Star size={18} className={rating >= star ? "text-amber-500" : "text-slate-300"} />
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {reviewTags.map((tag) => {
            const active = tags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() =>
                  setTags((current) =>
                    current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
                  )
                }
                className={`px-3 py-2 rounded-full text-xs font-semibold border ${
                  active ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        <textarea
          className="w-full rounded-2xl border border-slate-200 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
          rows={4}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="Share your experience..."
        ></textarea>

        <div className="flex items-center justify-end gap-3 mt-5">
          {errorMessage ? <p className="text-xs text-rose-500 mr-auto">{errorMessage}</p> : null}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            disabled={isSubmitting}
            onClick={() => onSubmit({ rating, tags, comment })}
            className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold disabled:opacity-60"
          >
            Submit Review
          </button>
        </div>
      </div>
    </div>
  );
}
