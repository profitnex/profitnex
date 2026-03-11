"use client";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, ArrowDownLeft, BadgeCheck, Wallet, ArrowRightLeft, User } from "lucide-react";

async function fetchUserDashboard() {
  const res = await fetch("/api/dashboard/user");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function UserDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard", "user"], queryFn: fetchUserDashboard });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  const { user, todayRates, stats, recentTransactions } = data;

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          <aside className="bg-slate-900 text-white rounded-3xl p-6 space-y-8 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <User size={22} />
              </div>
              <div>
                <p className="text-sm text-white/70">Welcome</p>
                <p className="font-bold text-lg">{user.name}</p>
              </div>
            </div>

            <nav className="space-y-3 text-sm font-semibold">
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10">
                <span>Dashboard</span>
                <ArrowUpRight size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Exchange</span>
                <ArrowRightLeft size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Transactions</span>
                <ArrowDownLeft size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Reserved</span>
                <Wallet size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Profile</span>
                <BadgeCheck size={16} />
              </button>
            </nav>
          </aside>

          <section className="space-y-6">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-3xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-lg">
              <div>
                <p className="text-sm text-white/80">Bonus Offer</p>
                <h2 className="text-2xl font-black">Get {user.bonusRate}% Bonus on All Transactions</h2>
                <p className="text-sm text-white/80">Limited time only</p>
              </div>
              <button className="bg-white text-blue-700 font-bold px-6 py-3 rounded-2xl">Start Exchange</button>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Today&apos;s Rates</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {todayRates.map((rate) => (
                  <div key={rate.pair} className="border border-gray-100 rounded-2xl p-4">
                    <p className="text-xs text-gray-400">{rate.pair}</p>
                    <p className="text-xl font-black text-slate-900">{rate.rate}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                <p className="text-xs text-gray-400">Bonus</p>
                <p className="text-2xl font-black text-slate-900">${stats.bonus}</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">Recent Transactions</h3>
                <button className="text-sm font-semibold text-blue-600">View All</button>
              </div>
              <div className="space-y-3">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="font-semibold text-slate-900">{tx.from} ? {tx.to}</p>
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
