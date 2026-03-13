"use client";
import { ArrowUpRight, ArrowDownLeft, XCircle } from "lucide-react";

export default function TransactionsStats({ stats }) {
  const cards = [
    { label: "Completed", value: stats?.completed ?? 0, icon: ArrowUpRight, tone: "text-emerald-500" },
    { label: "Pending", value: stats?.pending ?? 0, icon: ArrowDownLeft, tone: "text-amber-500" },
    { label: "Failed", value: stats?.failed ?? 0, icon: XCircle, tone: "text-rose-500" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
      {cards.map((card) => (
        <div key={card.label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">{card.label}</p>
              <p className="text-2xl font-black text-slate-900">{card.value}</p>
            </div>
            <div className={`h-10 w-10 rounded-2xl bg-slate-100 flex items-center justify-center ${card.tone}`}>
              <card.icon size={18} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
