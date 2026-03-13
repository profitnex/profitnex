"use client";
import { ArrowDownLeft, ArrowUpRight, Star, CheckCircle2, XCircle } from "lucide-react";

const statusStyles = {
  Completed: { card: "status-completed", text: "text-emerald-600" },
  Pending: { card: "status-pending", text: "text-amber-500" },
  Failed: { card: "status-failed", text: "text-rose-500" },
};

export default function TransactionCard({
  transaction,
  onReview,
  showReview = true,
  onApprove,
  onReject,
  actionBusy = false,
}) {
  const statusStyle = statusStyles[transaction.status] || { card: "status-pending", text: "text-amber-500" };
  const showActions = Boolean(onApprove || onReject);
  const canAct = transaction.status === "Pending";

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
        <span className={`text-xs font-semibold ${statusStyle.text}`}>{transaction.status}</span>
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
    </div>
  );
}
