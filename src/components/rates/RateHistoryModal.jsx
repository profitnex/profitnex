"use client";
import { X, RotateCcw } from "lucide-react";

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function RateHistoryModal({ open, history, onClose, onRollback, isRollingBack }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl premium-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400">Rate history</p>
            <p className="text-lg font-black text-slate-900">Version Timeline</p>
          </div>
          <button className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-auto">
          {history?.length ? (
            history.map((entry) => (
              <div key={entry._id} className="border border-slate-100 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{entry.pair}</p>
                    <p className="text-xs text-slate-400">
                      {entry.rate} · Fee {entry.fee || 0}% · {entry.active ? "Active" : "Paused"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">{entry.action}</p>
                    <p className="text-xs text-slate-400">{formatDate(entry.createdAt)}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    By: {entry.by?.email || "system"}
                  </span>
                  <button
                    onClick={() => onRollback(entry._id)}
                    disabled={isRollingBack}
                    className="text-xs font-semibold text-blue-600 flex items-center gap-1 disabled:opacity-50"
                  >
                    <RotateCcw size={14} /> Rollback
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
              <p className="text-lg font-semibold text-slate-700">No history</p>
              <p className="text-sm mt-2">Updates will show here once changes happen.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
