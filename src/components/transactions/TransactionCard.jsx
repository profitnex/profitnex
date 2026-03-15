"use client";
import { ArrowDownLeft, ArrowUpRight, Star, CheckCircle2, XCircle } from "lucide-react";

const statusStyles = {
  Completed: { card: "status-completed", badge: "bg-emerald-50 text-emerald-600" },
  Pending: { card: "status-pending", badge: "bg-amber-50 text-amber-600" },
  Failed: { card: "status-failed", badge: "bg-rose-50 text-rose-600" },
};

export default function TransactionCard({
  transaction,
  onReview,
  showReview = true,
  onApprove,
  onReject,
  actionBusy = false,
}) {
  const statusStyle = statusStyles[transaction.status] || {
    card: "status-pending",
    badge: "bg-amber-50 text-amber-600",
  };
  const showActions = Boolean(onApprove || onReject);
  const canAct = transaction.status === "Pending";
  const rating = transaction.review?.rating || 0;
  const tags = transaction.review?.tags || [];

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 p-5 border border-gray-100 rounded-2xl premium-card status-card ${statusStyle.card}`}
    >
      <div>
        <p className="font-semibold text-slate-900">
          {transaction.from} {"->"} {transaction.to}
        </p>
        <p className="text-xs text-gray-400">
          {transaction.referenceId} · {transaction.amount} {transaction.currency} · {transaction.dateLabel}
        </p>
      </div>
      <div className="text-right">
        <p className="font-bold text-slate-900">{transaction.receive.toLocaleString()} BDT</p>
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${statusStyle.badge}`}>
          {transaction.status}
        </span>
        {rating ? (
          <div className="flex items-center justify-end gap-1 mt-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Star
                key={index}
                size={14}
                className={index < rating ? "text-amber-500" : "text-slate-200"}
              />
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        {showReview ? (
          <button
            onClick={() => onReview?.(transaction)}
            className="text-xs font-semibold text-white bg-slate-900 px-3 py-2 rounded-full hover:bg-slate-800 transition"
          >
            {transaction.reviewed ? "Update Review" : "Leave Review"}
          </button>
        ) : null}
        {showActions ? (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onApprove?.(transaction)}
              disabled={!canAct || actionBusy}
              className="text-xs font-semibold px-3 py-2 rounded-full border border-emerald-200 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
            >
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 size={14} /> Approve
              </span>
            </button>
            <button
              onClick={() => onReject?.(transaction)}
              disabled={!canAct || actionBusy}
              className="text-xs font-semibold px-3 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
            >
              <span className="inline-flex items-center gap-1">
                <XCircle size={14} /> Reject
              </span>
            </button>
          </div>
        ) : null}
        <div className="flex items-center gap-2 text-slate-400">
          <ArrowDownLeft size={16} />
          <ArrowUpRight size={16} />
          <Star size={16} />
        </div>
      </div>
      {tags.length ? (
        <div className="w-full flex flex-wrap gap-2 text-xs text-slate-500">
          {tags.map((tag) => (
            <span key={tag} className="px-2 py-1 rounded-full bg-slate-100 text-slate-600">
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
