"use client";
import Link from "next/link";
import { Users, ClipboardCheck, TrendingUp, CalendarCheck, BadgeCheck, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function ManagerApprovalsPage() {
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
      title="Approvals Queue"
      subtitle="Manager"
      user={{ name: "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Bulk Approve", href: "/manager/approvals", variant: "primary" },
        { label: "Export", href: "/manager/approvals" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Pending Approvals</h2>
          <input className="px-4 py-2 rounded-full border border-slate-200 text-sm" placeholder="Search case" />
        </div>
        <div className="space-y-3">
          {[
            { id: "AP-9011", title: "Large transfer approval", meta: "USD -> BDT | 50,000" },
            { id: "AP-9012", title: "Manual rate override", meta: "USD -> INR | 1.5% adjustment" },
            { id: "AP-9013", title: "High-risk flag review", meta: "Neteller -> Bank | 3,200 USD" },
          ].map((item) => (
            <div key={item.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-xs text-gray-400">{item.meta}</p>
              </div>
              <div className="flex items-center gap-3">
                <Link href="/manager/approvals" className="text-xs font-semibold text-blue-600">Review</Link>
                <Link href="/manager/approvals" className="text-xs font-semibold text-green-600">Approve</Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

