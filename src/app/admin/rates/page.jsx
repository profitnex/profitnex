"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminRatesPage() {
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
      title="Exchange Rates"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "Add Pair", href: "/admin/rates", variant: "primary" },
        { label: "Upload CSV", href: "/admin/rates" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Live Rate Table</h2>
          <button className="text-sm font-semibold text-blue-600">Publish Updates</button>
        </div>
        <div className="space-y-3">
          {[
            { pair: "USD -> BDT", rate: 117.6, fee: "2.0%" },
            { pair: "USD -> INR", rate: 82.5, fee: "1.8%" },
            { pair: "USD -> PKR", rate: 303.5, fee: "2.2%" },
          ].map((row) => (
            <div key={row.pair} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{row.pair}</p>
                <p className="text-xs text-gray-400">Fee {row.fee}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-900">{row.rate}</span>
                <Link href="/admin/rates" className="text-xs font-semibold text-blue-600">Edit</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

