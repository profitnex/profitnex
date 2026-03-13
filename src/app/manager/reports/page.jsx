"use client";
import { Users, ClipboardCheck, TrendingUp, CalendarCheck, BadgeCheck, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function ManagerReportsPage() {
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
      title="Operations Reports"
      subtitle="Manager"
      user={{ name: "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Generate Report", href: "/manager/reports", variant: "primary" },
        { label: "Download PDF", href: "/manager/reports" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm space-y-4 premium-card fade-up">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">Weekly Summary</h2>
          <span className="text-xs text-slate-400">Updated today</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Avg Approval Time", value: "12m" },
            { label: "SLA Compliance", value: "97.2%" },
            { label: "Escalations", value: "4" },
          ].map((item) => (
            <div key={item.label} className="border border-slate-100 rounded-2xl p-4 premium-card">
              <p className="text-xs text-gray-400">{item.label}</p>
              <p className="text-xl font-black text-slate-900">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

