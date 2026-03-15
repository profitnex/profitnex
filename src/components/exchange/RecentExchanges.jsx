"use client";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

function formatRelative(value) {
  if (!value) return "Just now";
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

async function fetchRecent() {
  const res = await fetch("/api/transactions?limit=5");
  if (!res.ok) {
    throw new Error("Failed to load recent exchanges");
  }
  return res.json();
}

export default function RecentExchanges() {
  const { data } = useQuery({
    queryKey: ["transactions", "recent"],
    queryFn: fetchRecent,
    staleTime: 30 * 1000,
  });

  const rows = (data?.items || []).map((item) => ({
    id: item.recordId || item.referenceId,
    sender: item.from || "Unknown",
    receiver: item.to || "Unknown",
    amount: item.amount,
    status: item.status || "Pending",
    date: formatRelative(item.createdAt),
  }));

  return (
    <section className="py-2">
      <div className="max-w-full mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-[0.25em]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span>
              Live Activity
            </div>
            <h3 className="text-2xl font-black text-slate-900 mt-2">Recent Exchanges</h3>
            <p className="text-sm text-slate-500 mt-1">Showing the latest successful transactions</p>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Clock size={14} className="text-emerald-500" />
            Updates every 30 seconds
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Sender</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Direction</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Receiver</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, index) => (
                  <motion.tr
                    key={row.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.04 }}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-600">
                          {row.sender.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{row.sender}</p>
                          <p className="text-xs text-slate-400">{row.date}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="inline-flex items-center justify-center h-8 w-8 rounded-full bg-blue-50 text-blue-600">
                        <ArrowRight size={16} />
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-xs font-bold text-blue-700">
                          {row.receiver.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-sm font-semibold text-slate-900">{row.receiver}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-900">${Number(row.amount || 0).toFixed(2)}</span>
                        <span className="text-xs text-slate-400">Amount</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${
                          row.status === "Completed"
                            ? "bg-emerald-50 text-emerald-600"
                            : row.status === "Failed"
                              ? "bg-rose-50 text-rose-600"
                              : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        {row.status === "Completed" ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                        {row.status}
                      </span>
                    </td>
                  </motion.tr>
                ))}
                {!rows.length ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                      No recent transactions yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
