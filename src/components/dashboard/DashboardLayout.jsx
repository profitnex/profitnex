"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";
import Sparkline from "@/components/dashboard/Sparkline";

export default function DashboardLayout({
  role = "user",
  title,
  subtitle,
  user,
  navItems = [],
  actions = [],
  statusCards,
  children,
}) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const displayName = user?.name || "ExonPay";
  const displayRole = role.charAt(0).toUpperCase() + role.slice(1);
  const dashboardTitle = title || `${displayRole} Dashboard`;

  const defaultCards = [
    {
      label: "Trust Score",
      value: "98.7%",
      note: "Based on compliance + SLA",
      trend: [72, 76, 78, 82, 85, 90, 98],
      accent: "from-emerald-500 to-emerald-300",
    },
    {
      label: "Avg. Settlement",
      value: "7m",
      note: "International payouts",
      trend: [18, 14, 12, 9, 8, 7, 7],
      accent: "from-blue-500 to-blue-300",
    },
    {
      label: "Risk Alerts",
      value: "Low",
      note: "No flags in 24h",
      trend: [22, 18, 14, 12, 9, 7, 6],
      accent: "from-amber-500 to-amber-300",
    },
  ];

  const cardsToRender = statusCards?.length ? statusCards : defaultCards;

  return (
    <div className="min-h-screen bg-[#f2f5fb]">
      <div className="relative overflow-hidden">
        <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-blue-200/50 blur-3xl"></div>
        <div className="absolute top-40 -left-24 h-80 w-80 rounded-full bg-indigo-200/40 blur-3xl"></div>
        <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-slate-900/10 to-transparent"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between lg:hidden mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{displayRole}</p>
            <p className="text-lg font-black text-slate-900">{dashboardTitle}</p>
          </div>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="h-11 w-11 rounded-2xl bg-white shadow-sm border border-slate-200 flex items-center justify-center"
          >
            <Menu size={20} />
          </button>
        </div>

        {isSidebarOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            ></div>
            <aside className="relative h-full w-[82%] max-w-sm bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white p-6 shadow-2xl border-r border-white/10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-white/60">{displayRole} Portal</p>
                  <p className="font-bold text-lg">{displayName}</p>
                </div>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-xs text-white/60">Status</p>
                <p className="text-sm font-semibold">Verified - Secure Access</p>
                <p className="text-xs text-white/60 mt-2">Last sign-in: 2 minutes ago</p>
              </div>
              <nav className="space-y-2 text-sm font-semibold mt-6">
                {navItems.map((item) => {
                  const isActive = pathname === item.href || pathname?.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsSidebarOpen(false)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition border ${
                        isActive ? "bg-white/10 border-white/20" : "border-transparent hover:bg-white/10"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {item.icon ? <item.icon size={16} /> : null}
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </nav>
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full mt-6 flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 transition font-semibold"
              >
                <span className="flex items-center gap-2">
                  <LogOut size={16} /> Logout
                </span>
              </button>
            </aside>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
          <aside className="hidden lg:flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-900 text-white rounded-[2.5rem] p-6 shadow-2xl min-h-[calc(100vh-5rem)] border border-white/10 sticky top-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center font-black">
                {displayName.slice(0, 1)}
              </div>
              <div>
                <p className="text-xs text-white/60 uppercase tracking-[0.2em]">{displayRole} Portal</p>
                <p className="font-bold text-lg">{displayName}</p>
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 mt-8">
              <p className="text-xs text-white/60">Status</p>
              <p className="text-sm font-semibold">Verified - Secure Access</p>
              <p className="text-xs text-white/60 mt-2">Last sign-in: 2 minutes ago</p>
            </div>

            <nav className="space-y-2 text-sm font-semibold mt-6 flex-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href || pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition border ${
                      isActive
                        ? "bg-white/10 border-white/20 shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
                        : "border-transparent hover:bg-white/10"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {item.icon ? <item.icon size={16} /> : null}
                      {item.label}
                    </span>
                  </Link>
                );
              })}
            </nav>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full mt-6 flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 transition font-semibold"
            >
              <span className="flex items-center gap-2">
                <LogOut size={16} /> Logout
              </span>
            </button>
          </aside>

          <section className="space-y-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                {subtitle ? <p className="text-xs uppercase tracking-[0.28em] text-slate-400">{subtitle}</p> : null}
                {title ? <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">{title}</h1> : null}
                <p className="text-sm text-slate-500 mt-3">Premium-grade exchange operations with full control.</p>
              </div>
              {actions?.length ? (
                <div className="flex flex-wrap gap-3">
                  {actions.map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      className={
                        action.variant === "primary"
                          ? "px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold shadow-md"
                          : "px-5 py-2.5 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold"
                      }
                    >
                      {action.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
              {cardsToRender.map((item) => (
                <div key={item.label} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-400">
                        {item.icon ? (
                          <span className={`h-8 w-8 rounded-2xl bg-gradient-to-br ${item.accent || "from-slate-500 to-slate-300"} text-white flex items-center justify-center`}>
                            <item.icon size={14} />
                          </span>
                        ) : null}
                        <span>{item.label}</span>
                      </div>
                      <p className="text-2xl font-black text-slate-900 mt-2">{item.value}</p>
                      {item.note ? <p className="text-xs text-slate-500 mt-2">{item.note}</p> : null}
                    </div>
                    {item.trend ? <Sparkline data={item.trend} /> : null}
                  </div>
                </div>
              ))}
            </div>

            {children}
          </section>
        </div>
      </div>
    </div>
  );
}
