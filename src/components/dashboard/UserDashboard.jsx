"use client";
import { useQuery } from "@tanstack/react-query";
import { ArrowDownLeft, BadgeCheck, Wallet, LayoutDashboard, Repeat, LifeBuoy, Bell, Sparkles, ShieldCheck, Timer } from "lucide-react";
import Sparkline from "@/components/dashboard/Sparkline";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

async function fetchUserDashboard() {
  const res = await fetch("/api/dashboard/user");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function UserDashboard() {
  const { data, isLoading, isError, error } = useQuery({ queryKey: ["dashboard", "user"], queryFn: fetchUserDashboard });
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const shouldWelcome = searchParams?.get("welcome") === "1";
    if (shouldWelcome) {
      Swal.fire({
        title: "Welcome!",
        text: "You are now logged in.",
        icon: "success",
        confirmButtonText: "Continue",
      }).then(() => router.replace("/dashboard"));
    }
  }, [searchParams, router]);

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-10">
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
          {error?.message || "Unable to load dashboard data."}
        </div>
      </div>
    );
  }

  const { user, todayRates, stats, recentTransactions } = data;

  const statusCards = [
    {
      label: "Available Balance",
      value: `$${stats.balance.toLocaleString()}`,
      note: "Withdrawable now",
      trend: [12, 14, 16, 18, 20, 22, 24],
      icon: Wallet,
      accent: "from-emerald-500 to-emerald-300",
    },
    {
      label: "Pending Release",
      value: `$${stats.reserved}`,
      note: "Awaiting settlement",
      trend: [6, 7, 8, 7, 9, 10, 12],
      icon: Timer,
      accent: "from-amber-500 to-amber-300",
    },
    {
      label: "Rewards Earned",
      value: `$${stats.bonus}`,
      note: `Bonus ${user.bonusRate}% active`,
      trend: [2, 3, 4, 6, 7, 8, 10],
      icon: Sparkles,
      accent: "from-blue-600 to-blue-400",
    },
  ];

  const handleComingSoon = (label) => {
    Swal.fire({
      title: "Coming soon",
      text: `${label} is under construction.`,
      icon: "info",
      confirmButtonText: "Ok",
    });
  };

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Live Rates", href: "/dashboard/rates", icon: ArrowDownLeft },
    { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
    { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
  ];

  return (
    <DashboardLayout
      role="user"
      title="Your Exchange Overview"
      subtitle="Dashboard"
      user={user}
      navItems={navItems}
      statusCards={statusCards}
      actions={[
        { label: "Start Exchange", href: "/dashboard/exchange", variant: "primary" },
        { label: "Live Rates", href: "/dashboard/rates" },
      ]}
    >
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 premium-card fade-up">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400">
          <ShieldCheck size={14} /> Account Status
        </div>
        <p className="text-sm text-slate-600 mt-2">Verified | Bonus {user.bonusRate}% active</p>
      </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-6 fade-up">
              <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-blue-900 text-white rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-xl premium-card">
                <div>
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Sparkles size={16} />
                    Bonus Offer
                  </div>
                  <h2 className="text-2xl font-black mt-2">Get {user.bonusRate}% Bonus on All Transactions</h2>
                  <p className="text-sm text-white/80 mt-1">Limited-time reward on every exchange.</p>
                </div>
                <button
                  onClick={() => router.push("/dashboard/exchange")}
                  className="bg-white text-blue-700 font-bold px-6 py-3 rounded-2xl"
                >
                  Start Exchange
                </button>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Quick Actions</h3>
                  <Bell size={18} className="text-slate-400" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => router.push("/exchange")}
                    className="rounded-2xl border border-slate-100 p-4 text-left hover:border-blue-200 hover:shadow-sm transition"
                  >
                    <p className="text-xs text-slate-400">Action</p>
                    <p className="font-bold text-slate-900">New Exchange</p>
                  </button>
                  <button
                  onClick={() => router.push("/dashboard/rates")}
                    className="rounded-2xl border border-slate-100 p-4 text-left hover:border-blue-200 hover:shadow-sm transition"
                  >
                    <p className="text-xs text-slate-400">View</p>
                    <p className="font-bold text-slate-900">Live Rates</p>
                  </button>
                <button
                  onClick={() => router.push("/dashboard/wallet")}
                  className="rounded-2xl border border-slate-100 p-4 text-left hover:border-blue-200 hover:shadow-sm transition"
                >
                    <p className="text-xs text-slate-400">Manage</p>
                    <p className="font-bold text-slate-900">Wallet</p>
                  </button>
                  <button
                  onClick={() => router.push("/dashboard/support")}
                    className="rounded-2xl border border-slate-100 p-4 text-left hover:border-blue-200 hover:shadow-sm transition"
                  >
                    <p className="text-xs text-slate-400">Help</p>
                    <p className="font-bold text-slate-900">Support</p>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6 fade-up">
              <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
                <h3 className="font-bold text-lg mb-4">Today&apos;s Rates</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {todayRates.map((rate) => (
                    <div key={rate.pair} className="border border-gray-100 rounded-2xl p-4 premium-card">
                      <p className="text-xs text-gray-400">{rate.pair}</p>
                      <p className="text-2xl font-black text-slate-900">{rate.rate}</p>
                      <p className="text-xs text-emerald-500 font-semibold mt-2">Updated just now</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Total Balance", value: `$${stats.balance.toLocaleString()}`, trend: [12, 14, 16, 15, 18, 20, 22] },
                  { label: "Transactions", value: stats.transactions, trend: [42, 50, 56, 62, 68, 72, 80] },
                  { label: "Reserved", value: `$${stats.reserved}`, trend: [6, 7, 8, 7, 9, 10, 12] },
                  { label: "Bonus Earned", value: `$${stats.bonus}`, trend: [2, 3, 4, 6, 7, 8, 10] },
                ].map((card) => (
                  <div key={card.label} className="bg-white rounded-3xl p-5 shadow-sm premium-card">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-gray-400">{card.label}</p>
                        <p className="text-2xl font-black text-slate-900">{card.value}</p>
                      </div>
                      <Sparkline data={card.trend} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Recent Transactions</h3>
                <button onClick={() => router.push("/dashboard/transactions")} className="text-sm font-semibold text-blue-600">
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
                    <div>
                      <p className="font-semibold text-slate-900">{`${tx.from} -> ${tx.to}`}</p>
                      <p className="text-xs text-gray-400">{tx.amount} {tx.currency}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{tx.receive.toLocaleString()} BDT</p>
                      <span className={`text-xs font-semibold ${tx.status === "Completed" ? "text-green-600" : "text-orange-500"}`}>
                        {tx.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
    </DashboardLayout>
  );
}
