"use client";
import { useQuery } from "@tanstack/react-query";
import {
  Briefcase,
  Users,
  ClipboardCheck,
  TrendingUp,
  CalendarCheck,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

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

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          <aside className="bg-slate-900 text-white rounded-3xl p-6 space-y-8 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <Briefcase size={22} />
              </div>
              <div>
                <p className="text-sm text-white/70">Manager Panel</p>
                <p className="font-bold text-lg">Operations</p>
              </div>
            </div>

            <nav className="space-y-3 text-sm font-semibold">
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10">
                <span>Dashboard</span>
                <TrendingUp size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Approvals</span>
                <ClipboardCheck size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Team</span>
                <Users size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Targets</span>
                <CalendarCheck size={16} />
              </button>
            </nav>
          </aside>

          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {stats.map((item) => (
                <div key={item.label} className="bg-white rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-400">{item.label}</p>
                  <p className="text-2xl font-black text-slate-900">{item.value}</p>
                  <p className={`text-xs font-semibold mt-2 ${item.delta.startsWith("+") ? "text-emerald-600" : "text-rose-500"}`}>
                    {item.delta} this week
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Pending Approvals</h3>
                <div className="space-y-3">
                  {approvals.map((item) => (
                    <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl">
                      <div>
                        <p className="font-semibold text-slate-900">{item.title}</p>
                        <p className="text-xs text-gray-400">{item.meta}</p>
                      </div>
                      <button className="text-xs font-semibold text-blue-600">Review</button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm">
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

            <div className="bg-white rounded-3xl p-6 shadow-sm">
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
              <button className="mt-6 text-sm font-semibold text-blue-600 inline-flex items-center gap-1">
                View full report <ArrowUpRight size={16} />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
