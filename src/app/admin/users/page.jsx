"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminUsersPage() {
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
      title="User Management"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "Invite User", href: "/admin/users", variant: "primary" },
        { label: "Export", href: "/admin/users" },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
        {["Active", "Blocked", "Pending"].map((label) => (
          <div key={label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
            <p className="text-xs text-gray-400">{label} Users</p>
            <p className="text-2xl font-black text-slate-900">--</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">All Users</h2>
          <input
            className="px-4 py-2 rounded-full border border-slate-200 text-sm"
            placeholder="Search name or email"
          />
        </div>
        <div className="space-y-3">
          {[
            { name: "Ayesha Khan", email: "ayesha@example.com", status: "Active" },
            { name: "John Doe", email: "john@example.com", status: "Blocked" },
            { name: "Rahim", email: "rahim@example.com", status: "Active" },
          ].map((user) => (
            <div key={user.email} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{user.name}</p>
                <p className="text-xs text-gray-400">{user.email}</p>
              </div>
              <div className="flex items-center gap-3">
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

