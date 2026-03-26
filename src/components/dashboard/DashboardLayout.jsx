"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowDownCircle, ArrowRightLeft, ArrowUpCircle, Bell, LogOut, Menu, ShieldCheck, Wallet, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { useState } from "react";
import Sparkline from "@/components/dashboard/Sparkline";
import Image from "next/image";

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
  const displayName = user?.name || "iCash.one";
  const displayRole = role.charAt(0).toUpperCase() + role.slice(1);
  const completion = Number(user?.profileCompletion || 0);
  const isVerifiedAccount = user?.verificationStatus === "Verified" || completion >= 100;

  const defaultCards = [
    { label: "Trust Score", value: "98.7%", note: "Compliance", trend: [72, 76, 78, 82, 85, 90, 98], accent: "from-slate-700 to-slate-500" },
    { label: "Settlement", value: "7m", note: "Average", trend: [18, 14, 12, 9, 8, 7, 7], accent: "from-slate-700 to-slate-500" },
    { label: "Risk", value: "Low", note: "24h", trend: [22, 18, 14, 12, 9, 7, 6], accent: "from-slate-700 to-slate-500" },
  ];

  const cardsToRender = statusCards?.length ? statusCards : defaultCards;

  const cardIcons = {
    "Available Balance": Wallet,
    "Total Exchange": ArrowRightLeft,
    "Total Deposit": ArrowDownCircle,
    "Total Withdraw": ArrowUpCircle,
    "Pending Orders": Bell,
    "Success Rate": ShieldCheck,
  };

  const renderSidebar = (mobile = false) => (
    <aside className={`${mobile ? "relative h-full w-[86%] max-w-sm rounded-r-[2rem]" : "sticky top-6 min-h-[calc(100vh-3rem)] rounded-[2rem]"} glass-panel flex flex-col overflow-hidden p-0 text-slate-900`}>
      <div className="border-b border-slate-200/80 px-6 py-6">
        <div className="flex items-center justify-between gap-3">
          <div>
       <div className="flex items-center h-18">
  <Link href="/" className="flex items-center">
    <Image
      src="/profitnix3.png"
      alt="Profitnix"
      width={180}
      height={60}
      className="h-auto  w-auto object-contain"
      priority
    />
  </Link>
</div>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-blue-700">Control Panel</p>
          </div>
          {mobile ? (
            <button onClick={() => setIsSidebarOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white/80 text-slate-700">
              <X size={18} />
            </button>
          ) : null}
        </div>
      </div>

      <div className="px-6 pt-5">
        <div className="rounded-[1.35rem] border border-slate-200/80 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.92))] p-4 text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">{displayRole} Portal</p>
              <p className="mt-2 text-base font-bold text-white">{displayName}</p>
              <p className="mt-1 text-xs text-slate-300">{isVerifiedAccount ? "Verified account access" : "Secure exchange and payout access"}</p>
              <div className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-semibold ${isVerifiedAccount ? "bg-sky-400/15 text-sky-200" : "bg-white/10 text-slate-200"}`}>
                <ShieldCheck size={13} className={isVerifiedAccount ? "text-sky-300" : "text-slate-200"} />
                <span>{isVerifiedAccount ? "Verified Account" : "Unverified"}</span>
              </div>
              {!isVerifiedAccount ? <p className="mt-2 text-[11px] text-slate-300">Please complete verification</p> : null}
            </div>
            <span className={`flex h-10 w-10 items-center justify-center rounded-2xl ${isVerifiedAccount ? "bg-sky-400/15 text-sky-300" : "bg-white/10 text-white"}`}>
              <ShieldCheck size={18} />
            </span>
          </div>
        </div>
      </div>

      <nav className="mt-6 flex-1 space-y-1.5 px-4 pb-4 text-sm font-semibold">
        {navItems.map((item) => {
          const isRootDashboard = item.href === "/dashboard" && pathname === "/dashboard";
          const isActive = isRootDashboard || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsSidebarOpen(false)}
              className={`relative flex items-center gap-3 rounded-2xl px-4 py-3 transition ${isActive ? "bg-rose-50 text-rose-600 shadow-[inset_0_0_0_1px_rgba(244,63,94,0.12)]" : "text-slate-500 hover:bg-white/80 hover:text-slate-900"}`}
            >
              {isActive ? <span className="absolute left-0 top-2 bottom-2 w-1 rounded-full bg-rose-500" /> : null}
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${isActive ? "bg-white text-rose-600 shadow-sm" : "bg-slate-100 text-slate-500"}`}>
                {item.icon ? <item.icon size={17} /> : null}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-200/80 p-4">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 font-semibold text-slate-700 transition hover:bg-white"
        >
          <LogOut size={16} /> Logout
        </button>
      </div>
    </aside>
  );

  return (
    <div className="premium-shell min-h-screen text-slate-900">
      <div className="relative mx-auto max-w-[1480px] px-4 py-6 md:px-6 lg:px-8 lg:py-8">
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <div>
            {subtitle ? <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{subtitle}</p> : null}
            {title ? <h1 className="text-2xl font-black tracking-tight text-slate-900">{title}</h1> : null}
          </div>
          <button onClick={() => setIsSidebarOpen(true)} className="glass-panel flex h-11 w-11 items-center justify-center rounded-2xl">
            <Menu size={20} />
          </button>
        </div>

        {isSidebarOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" onClick={() => setIsSidebarOpen(false)} />
            {renderSidebar(true)}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr] xl:grid-cols-[320px_1fr]">
          <div className="hidden lg:block">{renderSidebar()}</div>

          <section className="space-y-6 lg:space-y-7">
            <div className="glass-panel rounded-[1.85rem] p-5 md:p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  {subtitle ? <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">{subtitle}</p> : null}
                  {title ? <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{title}</h1> : null}
                  <p className="mt-3 max-w-3xl text-sm text-slate-500">Trusted Bangladesh exchange dashboard with reserve visibility, live rates, and fast payout handling.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 md:inline-flex">
                    <Bell size={15} className="text-blue-600" /> Live operations
                  </div>
                  {actions?.length ? (
                    <div className="flex flex-wrap gap-3">
                      {actions.map((action) => (
                        <Link
                          key={action.label}
                          href={action.href}
                          className={
                            action.variant === "primary"
                              ? "rounded-full bg-[linear-gradient(90deg,#dc2626,#ef4444)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(220,38,38,0.18)]"
                              : "rounded-full border border-slate-200 bg-white/90 px-5 py-2.5 text-sm font-semibold text-slate-700"
                          }
                        >
                          {action.label}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-6 fade-up">
              {cardsToRender.map((item) => {
                const Icon = item.icon || cardIcons[item.label];
                return (
                <div key={item.label} className={item.highlight ? "rounded-[1.5rem] border border-blue-200 bg-[linear-gradient(135deg,#ffffff,rgba(239,246,255,0.96))] p-5 shadow-[0_18px_40px_rgba(37,99,235,0.14)]" : "premium-card rounded-[1.5rem] p-5"}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-slate-400">
                        {Icon ? (
                          <span className={`flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent || "from-slate-700 to-slate-500"} text-white shadow-sm`}>
                            <Icon size={14} />
                          </span>
                        ) : null}
                        <span>{item.label}</span>
                      </div>
                      <p className={`mt-3 text-2xl font-black ${item.highlight ? "text-blue-700" : "text-slate-900"}`}>{item.value}</p>
                      {item.note ? <p className={`mt-2 text-xs ${item.highlight ? "text-blue-600" : "text-slate-500"}`}>{item.note}</p> : null}
                    </div>
                    {item.trend ? <Sparkline data={item.trend} /> : null}
                  </div>
                </div>
              );})}
            </div>

            {children}
          </section>
        </div>
      </div>
    </div>
  );
}
