"use client";
import { useQuery } from "@tanstack/react-query";
import { Users, ClipboardCheck, TrendingUp, CalendarCheck, BadgeCheck, ArrowUpRight, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Link from "next/link";
import Sparkline from "@/components/dashboard/Sparkline";

async function fetchManagerDashboard() {
  const res = await fetch("/api/dashboard/manager");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function ManagerDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard", "manager"], queryFn: fetchManagerDashboard });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  const { stats, approvals, team, targets } = data;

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
      title="Operations Overview"
      subtitle="Manager"
      user={{ name: "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Create Task", href: "/manager/approvals", variant: "primary" },
        { label: "Download Report", href: "/manager/reports" },
      ]}
    >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 fade-up">
              {stats.map((item, index) => (
                <div key={item.label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-400">{item.label}</p>
                      <p className="text-2xl font-black text-slate-900">{item.value}</p>
                      <p className={`text-xs font-semibold mt-2 ${item.delta.startsWith("+") ? "text-emerald-600" : "text-rose-500"}`}>
                        {item.delta} this week
                      </p>
                    </div>
                    <Sparkline data={[10 + index, 12 + index, 16 + index, 18 + index, 20 + index, 22 + index, 24 + index]} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 fade-up">
              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <h3 className="font-bold text-lg mb-4">Pending Approvals</h3>
                <div className="space-y-3">
                  {approvals.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-gray-400">{item.meta}</p>
                      </div>
                      <Link href="/manager/approvals" className="text-xs font-semibold text-blue-600">Review</Link>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <h3 className="font-bold text-lg mb-4">Team Performance</h3>
                <div className="space-y-4">
                  {team.map((member) => (
                    <div key={member.name} className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900">{member.name}</p>
                        <p className="text-xs text-gray-400">{member.role}</p>
                      </div>
                      <span className="text-sm font-bold text-slate-700">{member.score}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Monthly Targets</h3>
                <BadgeCheck size={18} className="text-emerald-500" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {targets.map((target) => (
                  <div key={target.label} className="border border-gray-100 rounded-2xl p-4">
                    <p className="text-xs text-gray-400">{target.label}</p>
                    <p className="text-xl font-black text-slate-900">{target.value}</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${target.progress}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">{target.progress}% achieved</p>
                  </div>
                ))}
              </div>
              <Link href="/manager/reports" className="mt-6 text-sm font-semibold text-blue-600 inline-flex items-center gap-1">
                View full report <ArrowUpRight size={16} />
              </Link>
            </div>
    </DashboardLayout>
  );
}

