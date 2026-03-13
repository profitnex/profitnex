"use client";
import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export default function TransactionDecisionModal({
  open,
  type,
  transaction,
  onClose,
  onSubmit,
  isSubmitting,
  errorMessage,
}) {
  const [note, setNote] = useState("");

  const title = useMemo(() => {
    if (!transaction) return "";
    return `${transaction.from} -> ${transaction.to}`;
  }, [transaction]);

  useEffect(() => {
    if (open) {
      setNote("");
    }
  }, [open]);

  if (!open || !transaction) return null;

  const isReject = type === "reject";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl premium-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400">Decision for</p>
            <p className="text-lg font-black text-slate-900">{title}</p>
          </div>
          <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${isReject ? "bg-rose-50" : "bg-emerald-50"}`}>
            {isReject ? <XCircle size={18} className="text-rose-500" /> : <CheckCircle2 size={18} className="text-emerald-500" />}
          </div>
        </div>

        <p className="text-sm text-slate-600 mb-4">
          {isReject ? "Provide a reason for rejection." : "Add an optional approval note."}
        </p>

        <textarea
          className="w-full rounded-2xl border border-slate-200 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
          rows={4}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={isReject ? "Rejection reason" : "Approval note (optional)"}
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
            disabled={isSubmitting || (isReject && note.trim().length < 3)}
            onClick={() => onSubmit({ note })}
            className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold disabled:opacity-60"
          >
            {isReject ? "Reject" : "Approve"}
          </button>
        </div>
      </div>
    </div>
  );
}
