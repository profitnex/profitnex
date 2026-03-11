"use client";
import { ArrowUpRight, ArrowDownLeft, Filter, Search } from "lucide-react";

const transactions = [
  { id: "TX-1001", from: "Skrill", to: "bKash", amount: 100, currency: "USD", receive: 11760, status: "Completed", date: "Today" },
  { id: "TX-1002", from: "Neteller", to: "Nagad", amount: 50, currency: "USD", receive: 5880, status: "Pending", date: "Today" },
  { id: "TX-1003", from: "MoneyGo", to: "Bank", amount: 200, currency: "USD", receive: 23400, status: "Completed", date: "Yesterday" },
  { id: "TX-1004", from: "Payoneer", to: "Rocket", amount: 140, currency: "USD", receive: 16300, status: "Completed", date: "Mar 6" },
];

export default function TransactionsPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="max-w-6xl mx-auto px-6 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Dashboard</p>
            <h1 className="text-3xl font-black text-slate-900">Transactions</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <button className="px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-semibold text-slate-700 flex items-center gap-2">
              <Filter size={16} /> Filter
            </button>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200">
              <Search size={16} className="text-slate-400" />
              <input className="outline-none text-sm text-slate-600" placeholder="Search ID" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="text-xs text-gray-400">Completed</p>
            <p className="text-2xl font-black text-slate-900">128</p>
          </div>
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="text-xs text-gray-400">Pending</p>
            <p className="text-2xl font-black text-slate-900">12</p>
          </div>
          <div className="bg-white rounded-3xl p-5 shadow-sm">
            <p className="text-xs text-gray-400">Failed</p>
            <p className="text-2xl font-black text-slate-900">3</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-lg">Recent Transactions</h2>
            <button className="text-sm font-semibold text-blue-600">Export</button>
          </div>
          <div className="space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl">
                <div>
                  <p className="font-semibold text-slate-900">{tx.from} → {tx.to}</p>
                  <p className="text-xs text-gray-400">{tx.amount} {tx.currency} • {tx.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">{tx.receive.toLocaleString()} BDT</p>
                  <span className={`text-xs font-semibold ${tx.status === "Completed" ? "text-green-600" : "text-orange-500"}`}>
                    {tx.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <ArrowDownLeft size={16} />
                  <ArrowUpRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
