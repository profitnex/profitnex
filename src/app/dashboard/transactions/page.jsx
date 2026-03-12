"use client";
import Link from "next/link";
import { ArrowUpRight, ArrowDownLeft, Filter, Search, LayoutDashboard, Repeat, Wallet, BadgeCheck, LifeBuoy } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

const transactions = [
  { id: "TX-1001", from: "Skrill", to: "bKash", amount: 100, currency: "USD", receive: 11760, status: "Completed", date: "Today" },
  { id: "TX-1002", from: "Neteller", to: "Nagad", amount: 50, currency: "USD", receive: 5880, status: "Pending", date: "Today" },
  { id: "TX-1003", from: "MoneyGo", to: "Bank", amount: 200, currency: "USD", receive: 23400, status: "Completed", date: "Yesterday" },
  { id: "TX-1004", from: "Payoneer", to: "Rocket", amount: 140, currency: "USD", receive: 16300, status: "Completed", date: "Mar 6" },
];

export default function TransactionsPage() {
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
            <div key={tx.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{tx.from} -> {tx.to}</p>
                <p className="text-xs text-gray-400">{tx.amount} {tx.currency} | {tx.date}</p>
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
    </DashboardLayout>
  );
}

