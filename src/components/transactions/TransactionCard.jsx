"use client";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Star,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  ImageIcon,
} from "lucide-react";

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
  const [showScreenshot, setShowScreenshot] = useState(false);
  const statusStyle = statusStyles[transaction.status] || {
    card: "status-pending",
    badge: "bg-amber-50 text-amber-600",
  };
  const showActions = Boolean(onApprove || onReject);
  const canAct = transaction.status === "Pending";
  const rating = transaction.review?.rating || 0;
  const tags = transaction.review?.tags || [];
  const hasScreenshot = Boolean(transaction.screenshotUrl);

  return (
    <div className={`rounded-2xl border border-gray-100 p-5 premium-card status-card ${statusStyle.card}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-[260px] flex-1">
          <p className="font-semibold text-slate-900">
            {transaction.from} {"->"} {transaction.to}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {transaction.referenceId} - {transaction.amount} {transaction.currency} - {transaction.dateLabel}
          </p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
            <p>
              <span className="font-semibold text-slate-800">Transaction ID:</span> {transaction.transactionId || "N/A"}
            </p>
            <p>
              <span className="font-semibold text-slate-800">User:</span> {transaction.user?.name || "Unknown"}
            </p>
            <p className="md:col-span-2">
              <span className="font-semibold text-slate-800">Email:</span> {transaction.user?.email || "N/A"}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="font-bold text-slate-900">{transaction.receive.toLocaleString()} BDT</p>
          <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyle.badge}`}>
            {transaction.status}
          </span>
          {rating ? (
            <div className="mt-2 flex items-center justify-end gap-1">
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
              className="rounded-full bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {transaction.reviewed ? "Update Review" : "Leave Review"}
            </button>
          ) : null}
          {showActions ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onApprove?.(transaction)}
                disabled={!canAct || actionBusy}
                className="rounded-full border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 size={14} /> Approve
                </span>
              </button>
              <button
                onClick={() => onReject?.(transaction)}
                disabled={!canAct || actionBusy}
                className="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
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
      </div>

      {hasScreenshot ? (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setShowScreenshot((current) => !current)}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
              <ImageIcon size={16} /> Screenshot Proof
            </span>
            <span className="inline-flex items-center gap-2 text-xs text-slate-500">
              {transaction.transactionId || transaction.referenceId}
              {showScreenshot ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </span>
          </button>
          {showScreenshot ? (
            <div className="border-t border-slate-200 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={transaction.screenshotUrl}
                alt={`Screenshot for ${transaction.transactionId || transaction.referenceId}`}
                className="max-h-[420px] w-full rounded-2xl bg-white object-contain"
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {tags.length ? (
        <div className="mt-4 flex w-full flex-wrap gap-2 text-xs text-slate-500">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-slate-100 px-2 py-1 text-slate-600">
              {tag}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
