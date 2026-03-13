"use client";
import { Filter, Search, Calendar } from "lucide-react";

export default function AuditToolbar({
  action,
  onActionChange,
  search,
  onSearchChange,
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  onReset,
}) {
  const actions = ["All", "approved", "rejected", "reviewed"];

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between fade-up">
      <div className="flex flex-wrap items-center gap-2">
        {actions.map((label) => {
          const isActive = action === label;
          return (
            <button
              key={label}
              onClick={() => onActionChange(label)}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                isActive
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200">
          <Search size={16} className="text-slate-400" />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="outline-none text-sm text-slate-600 bg-transparent w-40"
            placeholder="Search ID"
          />
        </div>

        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-sm text-slate-600">
          <Calendar size={16} className="text-slate-400" />
          <input
            type="date"
            value={dateFrom}
            onChange={(event) => onDateFromChange(event.target.value)}
            className="bg-transparent outline-none"
          />
          <span className="text-slate-300">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(event) => onDateToChange(event.target.value)}
            className="bg-transparent outline-none"
          />
        </div>

        <button
          onClick={onReset}
          className="px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold text-slate-600 flex items-center gap-2"
        >
          <Filter size={16} /> Reset
        </button>
      </div>
    </div>
  );
}
