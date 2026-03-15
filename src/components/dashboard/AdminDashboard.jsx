"use client";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Users, Wallet, TrendingUp, Settings, ScrollText, Home, BadgePercent, Newspaper, ArrowUpRight, Activity, ShieldCheck, Clock, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

async function fetchAdminDashboard() {
  const res = await fetch("/api/dashboard/admin");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function AdminDashboard() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: fetchAdminDashboard,
  });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-10">
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
          {error?.message || "Unable to load admin dashboard."}
        </div>
      </div>
    );
  }

  const stats = data?.stats || { totalUsers: 0, totalTransactions: 0, profit: 0, pending: 0 };
  const dailyTransactions = data?.dailyTransactions || [];
  const rates = data?.rates || [];
  const users = data?.users || [];
  const controlCards = data?.controlCards || [];
  const queue = data?.queue || [];

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Blog Posts", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const summaryCards = [
    {
      label: "Total Users",
      value: stats.totalUsers.toLocaleString(),
      icon: Users,
      accent: "from-emerald-500/10 to-emerald-500/30",
    },
    {
      label: "Transactions",
      value: stats.totalTransactions.toLocaleString(),
      icon: Activity,
      accent: "from-blue-500/10 to-blue-500/30",
    },
    {
      label: "Profit",
      value: `$${stats.profit.toLocaleString()}`,
      icon: TrendingUp,
      accent: "from-amber-500/10 to-amber-500/30",
    },
    {
      label: "Pending",
      value: stats.pending.toLocaleString(),
      icon: Clock,
      accent: "from-rose-500/10 to-rose-500/30",
    },
  ];

  const quickActions = [
    { label: "Manage Users", href: "/admin/users", desc: "Role & status control" },
    { label: "Approve Transactions", href: "/admin/transactions", desc: "Review queue" },
    { label: "Update Rates", href: "/admin/rates", desc: "Live pricing" },
    { label: "Approve Reviews", href: "/admin/reviews", desc: "Moderate feedback" },
    { label: "Edit Homepage", href: "/admin/homepage", desc: "Marketing content" },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Admin Control Hub"
      subtitle="Admin"
      user={{ name: "Profitnex" }}
      navItems={navItems}
      actions={[
        { label: "Create Update", href: "/admin/blog", variant: "primary" },
        { label: "Export Report", href: "/admin/transactions" },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 fade-up">
        {summaryCards.map((card) => (
          <div key={card.label} className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="text-2xl font-semibold text-slate-900 mt-1">{card.value}</p>
              </div>
              <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${card.accent} flex items-center justify-center`}>
                <card.icon size={20} className="text-slate-900" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-lg text-slate-900">Daily Transactions</h3>
              <p className="text-xs text-slate-500">Last 7 days activity</p>
            </div>
            <Link href="/admin/transactions" className="text-xs font-semibold text-blue-600 inline-flex items-center gap-1">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-7 gap-3 items-end h-32">
            {(dailyTransactions.length ? dailyTransactions : [12, 18, 20, 24, 16, 22, 26]).map((value, index) => (
              <div key={index} className="bg-slate-100 rounded-xl flex items-end justify-center">
                <div
                  className="w-full bg-slate-900 rounded-xl"
                  style={{ height: `${Math.max(value / 3, 20)}px` }}
                ></div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-slate-900">Quick Actions</h3>
            <ShieldCheck size={18} className="text-slate-400" />
          </div>
          <div className="space-y-3">
            {quickActions.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between rounded-2xl border border-slate-100 p-4 hover:border-blue-200 hover:shadow-sm transition"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <ArrowUpRight size={16} className="text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-slate-900">System Controls</h3>
            <Settings size={18} className="text-slate-400" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {controlCards.map((card) => (
              <div key={card.id} className="rounded-2xl border border-slate-100 p-4">
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="text-lg font-semibold text-slate-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-2">{card.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-slate-900">Review Queue</h3>
            <ScrollText size={18} className="text-slate-400" />
          </div>
          <div className="space-y-3">
            {queue.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl">
                <div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.meta}</p>
                </div>
                <Link href="/admin/transactions" className="text-xs font-semibold text-blue-600">
                  {item.status}
                </Link>
              </div>
            ))}
            {!queue.length ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                No items in queue.
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-lg text-slate-900 mb-4">Live Rates</h3>
          <div className="space-y-3">
            {rates.map((rate) => (
              <div key={rate.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-2xl">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{rate.pair}</p>
                  <p className="text-xs text-slate-500">Rate {rate.rate}</p>
                </div>
                <Link href="/admin/rates" className="text-xs font-semibold text-blue-600">
                  Edit
                </Link>
              </div>
            ))}
            {!rates.length ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                No rates configured yet.
              </div>
            ) : null}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
          <h3 className="font-semibold text-lg text-slate-900 mb-4">Recent Users</h3>
          <div className="space-y-3">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl">
                <div>
                  <p className="font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.email}</p>
                </div>
                <Link href="/admin/users" className="text-xs font-semibold text-blue-600">
                  Manage
                </Link>
              </div>
            ))}
            {!users.length ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                No users found.
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}





