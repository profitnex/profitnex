"use client";
import { useQuery } from "@tanstack/react-query";
import { Shield, Users, Wallet, TrendingUp, Settings, CheckCircle } from "lucide-react";

async function fetchAdminDashboard() {
  const res = await fetch("/api/dashboard/admin");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ["dashboard", "admin"], queryFn: fetchAdminDashboard });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="h-8 w-48 bg-gray-100 rounded animate-pulse mb-4"></div>
        <div className="h-32 bg-gray-100 rounded-2xl animate-pulse"></div>
      </div>
    );
  }

  const { stats, dailyTransactions, rates, users } = data;

  return (
    <div className="min-h-screen bg-[#f7f9fd]">
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8">
          <aside className="bg-slate-900 text-white rounded-3xl p-6 space-y-8 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center">
                <Shield size={22} />
              </div>
              <div>
                <p className="text-sm text-white/70">Admin Panel</p>
                <p className="font-bold text-lg">ExonPay</p>
              </div>
            </div>

            <nav className="space-y-3 text-sm font-semibold">
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/10">
                <span>Dashboard</span>
                <TrendingUp size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Users</span>
                <Users size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Transactions</span>
                <Wallet size={16} />
              </button>
              <button className="w-full flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-white/10">
                <span>Exchange Rates</span>
                <Settings size={16} />
              </button>
            </nav>
          </aside>

          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="text-xs text-gray-400">Total Users</p>
                <p className="text-2xl font-black text-slate-900">{stats.totalUsers.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="text-xs text-gray-400">Total Transactions</p>
                <p className="text-2xl font-black text-slate-900">{stats.totalTransactions.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="text-xs text-gray-400">Profit</p>
                <p className="text-2xl font-black text-slate-900">${stats.profit.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-sm">
                <p className="text-xs text-gray-400">Pending</p>
                <p className="text-2xl font-black text-slate-900">{stats.pending}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
              <div className="bg-white rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Daily Transactions</h3>
                <div className="grid grid-cols-7 gap-3 items-end h-32">
                  {dailyTransactions.map((value, index) => (
                    <div key={index} className="bg-blue-100 rounded-xl flex items-end justify-center">
                      <div
                        className="w-full bg-blue-600 rounded-xl"
                        style={{ height: `${Math.max(value / 3, 20)}px` }}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-sm">
                <h3 className="font-bold text-lg mb-4">Manage Exchange Rate</h3>
                <div className="space-y-3">
                  {rates.map((rate) => (
                    <div key={rate.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-2xl">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{rate.pair}</p>
                        <p className="text-xs text-gray-400">{rate.rate}</p>
                      </div>
                      <button className="text-xs font-semibold text-blue-600">Edit</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-4">Users</h3>
              <div className="space-y-3">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl">
                    <div>
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold ${user.status === "Active" ? "text-green-600" : "text-red-500"}`}>
                        {user.status}
                      </span>
                      <button className="text-xs font-semibold text-blue-600">Manage</button>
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
