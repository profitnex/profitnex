"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare, FileClock } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminBonusPage() {
  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Reserve", href: "/admin/reserve", icon: FileClock },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Offers", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Bonus & Promotions"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "New Campaign", href: "/admin/bonus", variant: "primary" },
        { label: "Archive", href: "/admin/bonus" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm space-y-4 premium-card">
          <h2 className="font-bold text-lg">Active Bonus</h2>
          <div className="border border-slate-100 rounded-2xl p-4">
            <p className="text-sm text-slate-500">Global Bonus Rate</p>
            <p className="text-3xl font-black text-slate-900">2.5%</p>
            <p className="text-xs text-slate-400 mt-2">Applied to all exchanges</p>
          </div>
          <Link href="/admin/bonus" className="text-sm font-semibold text-blue-600">Edit Bonus Rule</Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <h2 className="font-bold text-lg mb-4">Bonus Rules</h2>
          <div className="space-y-3">
            {[
              "New user welcome bonus",
              "Weekend VIP bonus",
              "High volume reward",
            ].map((rule) => (
              <div key={rule} className="p-4 border border-gray-100 rounded-2xl premium-card">
                <p className="font-semibold text-slate-900">{rule}</p>
                <Link href="/admin/bonus" className="text-xs font-semibold text-blue-600 mt-2">Configure</Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}








