"use client";
import { Users, ClipboardCheck, TrendingUp, CalendarCheck, BadgeCheck, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function ManagerTargetsPage() {
  const navItems = [
    { label: "Dashboard", href: "/manager", icon: TrendingUp },
    { label: "Approvals", href: "/manager/approvals", icon: ClipboardCheck },
    { label: "Transactions", href: "/manager/transactions", icon: Wallet },
    { label: "Users", href: "/manager/users", icon: Users },
    { label: "Team", href: "/manager/team", icon: Users },
    { label: "Targets", href: "/manager/targets", icon: CalendarCheck },
    { label: "Reports", href: "/manager/reports", icon: BadgeCheck },
  ];

  return (
    <DashboardLayout
      role="manager"
      title="Monthly Targets"
      subtitle="Manager"
      user={{ name: "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Update Targets", href: "/manager/targets", variant: "primary" },
        { label: "Export", href: "/manager/targets" },
      ]}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
        {[
          { label: "Weekly Volume", value: "$420k", progress: 72 },
          { label: "Issue Resolution", value: "98%", progress: 88 },
          { label: "New Accounts", value: "320", progress: 64 },
        ].map((target) => (
          <div key={target.label} className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <p className="text-xs text-gray-400">{target.label}</p>
            <p className="text-xl font-black text-slate-900">{target.value}</p>
            <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-blue-600" style={{ width: `${target.progress}%` }}></div>
            </div>
            <p className="text-xs text-slate-400 mt-2">{target.progress}% achieved</p>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}

