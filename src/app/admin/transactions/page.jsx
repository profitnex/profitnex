"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminTransactionsPage() {
  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Blog Posts", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Transaction Control"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "Approve Queue", href: "/admin/transactions", variant: "primary" },
        { label: "Export", href: "/admin/transactions" },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
        {["Pending", "Approved", "Rejected"].map((label) => (
          <div key={label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
            <p className="text-xs text-gray-400">{label}</p>
            <p className="text-2xl font-black text-slate-900">--</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Recent Transactions</h2>
          <input className="px-4 py-2 rounded-full border border-slate-200 text-sm" placeholder="Search ID" />
        </div>
        <div className="space-y-3">
          {[
            { id: "TX-1201", pair: "Skrill -> bKash", amount: "$1,200", status: "Pending" },
            { id: "TX-1202", pair: "Neteller -> Bank", amount: "$5,300", status: "Approved" },
            { id: "TX-1203", pair: "MoneyGo -> Nagad", amount: "$650", status: "Rejected" },
          ].map((tx) => (
            <div key={tx.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{tx.pair}</p>
                <p className="text-xs text-gray-400">{tx.id} | {tx.amount}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold ${
                  tx.status === "Approved" ? "text-green-600" : tx.status === "Rejected" ? "text-red-500" : "text-orange-500"
                }`}>
                  {tx.status}
                </span>
                <Link href="/admin/transactions" className="text-xs font-semibold text-blue-600">Review</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

