"use client";
import Link from "next/link";
import { Users, ClipboardCheck, TrendingUp, CalendarCheck, BadgeCheck, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function ManagerTeamPage() {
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
      title="Team Performance"
      subtitle="Manager"
      user={{ name: "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Add Member", href: "/manager/team", variant: "primary" },
        { label: "Export", href: "/manager/team" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Team Directory</h2>
          <input className="px-4 py-2 rounded-full border border-slate-200 text-sm" placeholder="Search name" />
        </div>
        <div className="space-y-3">
          {[
            { name: "Ayesha Khan", role: "Ops Lead", score: 94 },
            { name: "Md. Rahim", role: "Compliance", score: 91 },
            { name: "John Doe", role: "Support", score: 89 },
          ].map((member) => (
            <div key={member.name} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{member.name}</p>
                <p className="text-xs text-gray-400">{member.role}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-700">{member.score}%</span>
                <Link href="/manager/team" className="text-xs font-semibold text-blue-600">Manage</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

