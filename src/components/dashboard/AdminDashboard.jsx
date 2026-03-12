"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, ScrollText, Sparkles, Home, BadgePercent, Newspaper } from "lucide-react";
import Sparkline from "@/components/dashboard/Sparkline";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

async function fetchAdminDashboard() {
  const res = await fetch("/api/dashboard/admin");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard", "admin"], queryFn: fetchAdminDashboard });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  const { stats, dailyTransactions, rates, users, controlCards, queue } = data;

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
      title="System Control Center"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "Create Update", href: "/admin/blog", variant: "primary" },
        { label: "Export Report", href: "/admin/transactions" },
      ]}
    >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 fade-up">
              {[
                { label: "Total Users", value: stats.totalUsers.toLocaleString(), trend: [120, 140, 160, 180, 210, 230, 250] },
                { label: "Total Transactions", value: stats.totalTransactions.toLocaleString(), trend: [320, 360, 390, 420, 460, 520, 580] },
                { label: "Profit", value: `$${stats.profit.toLocaleString()}`, trend: [18, 20, 22, 26, 30, 32, 35] },
                { label: "Pending", value: stats.pending, trend: [90, 82, 88, 79, 85, 81, 78] },
              ].map((card) => (
                <div key={card.label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-400">{card.label}</p>
                      <p className="text-2xl font-black text-slate-900">{card.value}</p>
                    </div>
                    <Sparkline data={card.trend} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 fade-up">
              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <h3 className="font-bold text-lg mb-4">Daily Transactions</h3>
                <div className="grid grid-cols-7 gap-3 items-end h-32">
                  {dailyTransactions.map((value, index) => (
                    <div key={index} className="bg-blue-100 rounded-xl flex items-end justify-center">
                      <div
                        className="w-full bg-blue-600 rounded-xl"
                        style={{ height: `${Math.max(value / 3, 20)}px` }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <h3 className="font-bold text-lg mb-4">Manage Exchange Rate</h3>
                <div className="space-y-3">
                  {rates.map((rate) => (
                    <div key={rate.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-2xl premium-card">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{rate.pair}</p>
                        <p className="text-xs text-gray-400">{rate.rate}</p>
                      </div>
                      <Link href="/admin/rates" className="text-xs font-semibold text-blue-600">Edit</Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 fade-up">
              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">System Controls</h3>
                  <Sparkles size={18} className="text-blue-500" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {controlCards.map((card) => (
                    <div key={card.id} className="border border-slate-100 rounded-2xl p-4 premium-card">
                      <p className="text-xs text-slate-400">{card.label}</p>
                      <p className="text-lg font-black text-slate-900 mt-1">{card.value}</p>
                      <p className="text-xs text-slate-500 mt-2">{card.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Review Queue</h3>
                  <ScrollText size={18} className="text-slate-400" />
                </div>
                <div className="space-y-3">
                  {queue.map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-gray-400">{item.meta}</p>
                      </div>
                      <Link href="/admin/transactions" className="text-xs font-semibold text-blue-600">{item.status}</Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
              <h3 className="font-bold text-lg mb-4">Users</h3>
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
                    <div>
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${user.status === "Active" ? "text-green-600" : "text-red-500"}`}>
                        {user.status}
                      </span>
                      <Link href="/admin/users" className="text-xs font-semibold text-blue-600">Manage</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
    </DashboardLayout>
  );
}

