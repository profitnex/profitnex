"use client";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

export default function RateEditorModal({ open, rate, onClose, onSubmit, isSubmitting, errorMessage }) {
  const [pair, setPair] = useState("");
  const [value, setValue] = useState("");
  const [fee, setFee] = useState("");
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    setPair(rate?.pair || "");
    setValue(rate?.rate?.toString() || "");
    setFee(rate?.fee?.toString() || "");
    setActive(rate?.active ?? true);
  }, [open, rate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl premium-card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-slate-400">Rate settings</p>
            <p className="text-lg font-black text-slate-900">{rate?._id ? "Edit Rate" : "Add Rate"}</p>
          </div>
          <button className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <label className="text-xs font-semibold text-slate-500">Pair</label>
          <input
            value={pair}
            onChange={(event) => setPair(event.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            placeholder="USD/BDT"
          />

          <label className="text-xs font-semibold text-slate-500">Rate</label>
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            placeholder="117.6"
          />

          <label className="text-xs font-semibold text-slate-500">Fee (%)</label>
          <input
            value={fee}
            onChange={(event) => setFee(event.target.value)}
            className="rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            placeholder="2.0"
          />

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} />
            Active
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6">
          {errorMessage ? <p className="text-xs text-rose-500 mr-auto">{errorMessage}</p> : null}
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            disabled={isSubmitting}
            onClick={() =>
              onSubmit({
                pair,
                rate: value,
                fee,
                active,
              })
            }
            className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold disabled:opacity-60"
          >
            Save Rate
          </button>
        </div>
      </div>
    </div>
  );
}
