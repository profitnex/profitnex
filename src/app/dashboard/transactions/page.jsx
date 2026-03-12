"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft, Filter, Search, LayoutDashboard, Repeat, Wallet, BadgeCheck, LifeBuoy, Star, X } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const transactions = [
  { id: "TX-1001", from: "Skrill", to: "bKash", amount: 100, currency: "USD", receive: 11760, status: "Completed", date: "Today" },
  { id: "TX-1002", from: "Neteller", to: "Nagad", amount: 50, currency: "USD", receive: 5880, status: "Pending", date: "Today" },
  { id: "TX-1003", from: "MoneyGo", to: "Bank", amount: 200, currency: "USD", receive: 23400, status: "Completed", date: "Yesterday" },
  { id: "TX-1004", from: "Payoneer", to: "Rocket", amount: 140, currency: "USD", receive: 16300, status: "Completed", date: "Mar 6" },
];

export default function TransactionsPage() {
  const [activeReview, setActiveReview] = useState(null);
  const [rating, setRating] = useState(4);
  const [tags, setTags] = useState(["Fast"]);
  const reviewTags = ["Fast", "Secure", "Great rate", "Friendly support", "Smooth process"];

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
    { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
  ];

  return (
    <DashboardLayout
      role="user"
      title="Transactions"
      subtitle="Dashboard"
      user={{ name: "Mahfuj" }}
      navItems={navItems}
      actions={[
        { label: "Filter", href: "/dashboard/transactions", variant: "secondary" },
        { label: "Export", href: "/dashboard/transactions" },
      ]}
    >
      <div className="flex flex-wrap gap-3 fade-up">
        <button className="px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-semibold text-slate-700 flex items-center gap-2">
          <Filter size={16} /> Filter
        </button>
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200">
          <Search size={16} className="text-slate-400" />
          <input className="outline-none text-sm text-slate-600" placeholder="Search ID" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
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

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Recent Transactions</h2>
          <Link href="/dashboard/transactions" className="text-sm font-semibold text-blue-600">Export</Link>
        </div>
        <div className="space-y-3">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className={`flex flex-wrap items-center justify-between gap-4 p-5 border border-gray-100 rounded-2xl premium-card status-card ${
                tx.status === "Completed" ? "status-completed" : tx.status === "Pending" ? "status-pending" : "status-failed"
              }`}
            >
              <div>
                <p className="font-semibold text-slate-900">{tx.from} {'->'} {tx.to}</p>
                <p className="text-xs text-gray-400">{tx.amount} {tx.currency} | {tx.date}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">{tx.receive.toLocaleString()} BDT</p>
                <span className={`text-xs font-semibold ${
                  tx.status === "Completed" ? "text-green-600" : tx.status === "Pending" ? "text-orange-500" : "text-rose-500"
                }`}>
                  {tx.status}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveReview(tx)}
                  className="text-xs font-semibold text-white bg-slate-900 px-3 py-2 rounded-full hover:bg-slate-800 transition"
                >
                  Leave Review
                </button>
                <div className="flex items-center gap-2 text-slate-400">
                  <ArrowDownLeft size={16} />
                  <ArrowUpRight size={16} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {activeReview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setActiveReview(null)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl premium-card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-slate-400">Review for</p>
                <p className="text-lg font-black text-slate-900">
                  {activeReview.from} {'->'} {activeReview.to}
                </p>
              </div>
              <button className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center" onClick={() => setActiveReview(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className={`h-10 w-10 rounded-full flex items-center justify-center border ${
                    rating >= star ? "bg-amber-400/20 border-amber-400" : "border-slate-200"
                  }`}
                >
                  <Star size={18} className={rating >= star ? "text-amber-500" : "text-slate-300"} />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {reviewTags.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() =>
                      setTags((current) =>
                        current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
                      )
                    }
                    className={`px-3 py-2 rounded-full text-xs font-semibold border ${
                      active ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>

            <textarea
              className="w-full rounded-2xl border border-slate-200 p-4 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/20"
              rows={4}
              placeholder="Share your experience..."
            ></textarea>

            <div className="flex items-center justify-end gap-3 mt-5">
              <button
                onClick={() => setActiveReview(null)}
                className="px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold"
              >
                Cancel
              </button>
              <button className="px-4 py-2 rounded-full bg-slate-900 text-white text-sm font-semibold">
                Submit Review
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
