"use client";

import ExchangeLogo from "@/components/exchange/ExchangeLogo";

export default function VisualOptionPicker({ label, value, onChange, options = [] }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</label>
      <div className="mt-2 grid max-h-[21rem] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
        {options.map((item) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={`rounded-[1.15rem] border px-4 py-3 text-left transition ${
                active
                  ? "border-blue-600 bg-[linear-gradient(180deg,rgba(239,246,255,1),rgba(248,250,252,1))] shadow-[0_12px_24px_rgba(29,78,216,0.08)]"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/80"
              }`}
            >
              <div className="flex items-center gap-3">
                <ExchangeLogo src={item.logo} alt={item.name} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                    {active ? <span className="rounded-full bg-blue-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">Selected</span> : null}
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">{item.badge || item.sourceType || item.type || item.region}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
