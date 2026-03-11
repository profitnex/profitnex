"use client";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ArrowDownLeft,
  BadgeCheck,
  Wallet,
  ArrowRightLeft,
  User,
  LayoutDashboard,
  Repeat,
  LifeBuoy,
  LogOut,
  Bell,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import { signOut } from "next-auth/react";

async function fetchUserDashboard() {
  const res = await fetch("/api/dashboard/user");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function UserDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard", "user"], queryFn: fetchUserDashboard });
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

  const { user, todayRates, stats, recentTransactions } = data;

  const handleComingSoon = (label) => {
    Swal.fire({
      title: "Coming soon",
      text: `${label} is under construction.`,
      icon: "info",
      confirmButtonText: "Ok",
    });
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="relative overflow-hidden">
        <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-blue-200/50 blur-3xl"></div>
        <div className="absolute top-40 -left-24 h-80 w-80 rounded-full bg-indigo-200/50 blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
          <aside className="bg-slate-900 text-white rounded-3xl p-6 space-y-8 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <User size={22} />
              </div>
              <div>
                <p className="text-sm text-white/70">Welcome</p>
                <p className="font-bold text-lg">{user.name}</p>
              </div>
            </div>

            <nav className="space-y-2 text-sm font-semibold">
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10">
                <span className="flex items-center gap-2"><LayoutDashboard size={16} /> Dashboard</span>
                <ArrowUpRight size={16} />
              </button>
              <button
                onClick={() => router.push("/exchange")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10 transition"
              >
                <span className="flex items-center gap-2"><Repeat size={16} /> New Exchange</span>
                <ArrowRightLeft size={16} />
              </button>
              <button
                onClick={() => router.push("/dashboard/transactions")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10 transition"
              >
                <span className="flex items-center gap-2"><ArrowDownLeft size={16} /> Transactions</span>
              </button>
              <button
                onClick={() => router.push("/dashboard/wallet")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10 transition"
              >
                <span className="flex items-center gap-2"><Wallet size={16} /> Reserved</span>
              </button>
              <button
                onClick={() => router.push("/dashboard/profile")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10 transition"
              >
                <span className="flex items-center gap-2"><BadgeCheck size={16} /> Profile</span>
              </button>
              <button
                onClick={() => router.push("/contact")}
                className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10 transition"
              >
                <span className="flex items-center gap-2"><LifeBuoy size={16} /> Support</span>
              </button>
            </nav>

            <div className="bg-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/70">
                <ShieldCheck size={14} /> Account Status
              </div>
              <p className="text-sm text-white/80">Verified • Bonus {user.bonusRate}% active</p>
            </div>

            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 transition font-semibold"
            >
              <span className="flex items-center gap-2"><LogOut size={16} /> Logout</span>
            </button>
          </aside>

          <section className="space-y-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm text-slate-500">Dashboard</p>
                <h1 className="text-3xl font-black text-slate-900">Your Exchange Overview</h1>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => router.push("/dashboard")}
                  className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-semibold shadow-sm"
                >
                  User Dashboard
                </button>
                <button
                  onClick={() => router.push("/admin")}
                  className="px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold"
                >
                  Admin Dashboard
                </button>
                <button
                  onClick={() => router.push("/manager")}
                  className="px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold"
                >
                  Manager Dashboard
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1.4fr_1fr] gap-6">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6 shadow-lg">
                <div>
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Sparkles size={16} />
                    Bonus Offer
                  </div>
                  <h2 className="text-2xl font-black mt-2">Get {user.bonusRate}% Bonus on All Transactions</h2>
                  <p className="text-sm text-white/80 mt-1">Limited-time reward on every exchange.</p>
                </div>
                <button
                  onClick={() => router.push("/exchange")}
                  className="bg-white text-blue-700 font-bold px-6 py-3 rounded-2xl"
                >
                  Start Exchange
                </button>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm">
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
                    onClick={() => router.push("/rates")}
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
                    onClick={() => router.push("/contact")}
                    className="rounded-2xl border border-slate-100 p-4 text-left hover:border-blue-200 hover:shadow-sm transition"
                  >
                    <p className="text-xs text-slate-400">Help</p>
                    <p className="font-bold text-slate-900">Support</p>
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Today&apos;s Rates</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {todayRates.map((rate) => (
                    <div key={rate.pair} className="border border-gray-100 rounded-2xl p-4">
                      <p className="text-xs text-gray-400">{rate.pair}</p>
                      <p className="text-2xl font-black text-slate-900">{rate.rate}</p>
                      <p className="text-xs text-emerald-500 font-semibold mt-2">Updated just now</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-400">Total Balance</p>
                  <p className="text-2xl font-black text-slate-900">${stats.balance.toLocaleString()}</p>
                </div>
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-400">Transactions</p>
                  <p className="text-2xl font-black text-slate-900">{stats.transactions}</p>
                </div>
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-400">Reserved</p>
                  <p className="text-2xl font-black text-slate-900">${stats.reserved}</p>
                </div>
                <div className="bg-white rounded-3xl p-5 shadow-sm">
                  <p className="text-xs text-gray-400">Bonus Earned</p>
                  <p className="text-2xl font-black text-slate-900">${stats.bonus}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Recent Transactions</h3>
                <button onClick={() => handleComingSoon("All transactions")} className="text-sm font-semibold text-blue-600">
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="font-semibold text-slate-900">{tx.from} → {tx.to}</p>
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
          </section>
        </div>
      </div>
    </div>
  );
}
