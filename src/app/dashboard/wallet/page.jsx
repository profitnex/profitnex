"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  Plus,
  CreditCard,
  LayoutDashboard,
  Repeat,
  Wallet,
  BadgeCheck,
  LifeBuoy,
  ArrowDownLeft,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";

async function fetchWalletActivity() {
  const res = await fetch("/api/transactions?limit=3");
  if (!res.ok) {
    throw new Error("Failed to load wallet activity");
  }
  return res.json();
}

export default function WalletPage() {
  const { data } = useUserDashboardQuery();
  const { data: activityData } = useQuery({
    queryKey: ["wallet", "activity"],
    queryFn: fetchWalletActivity,
    staleTime: 30 * 1000,
  });

  const displayName = data?.user?.name || "Member";
  const balance = Number(data?.stats?.balance || 0);
  const reserved = Number(data?.stats?.reserved || 0);
  const wallets = [
    { id: "W-1", label: "USD Wallet", balance, currency: "USD" },
    { id: "W-2", label: "BDT Wallet", balance: Math.round(balance * 120), currency: "BDT" },
    { id: "W-3", label: "Reserved", balance: reserved, currency: "USD" },
  ];

  const activity = (activityData?.items || []).map((tx) => ({
    id: tx.recordId,
    label: `${tx.from} ? ${tx.to}`,
    amount: tx.receive ? `+${tx.receive}` : `-${tx.amount}`,
    date: tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Today",
  }));

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
    { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
  ];

  return (
    <DashboardLayout
      role="user"
      title="Wallet"
      subtitle="Dashboard"
      user={{ name: displayName }}
      navItems={navItems}
      actions={[
        { label: "Add Funds", href: "/dashboard/exchange", variant: "primary" },
        { label: "Withdraw", href: "/dashboard/wallet" },
      ]}
    >
      <div className="flex flex-wrap gap-3 fade-up">
        <Link href="/dashboard/exchange" className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-semibold flex items-center gap-2">
          <Plus size={16} /> Add Funds
        </Link>
        <Link href="/dashboard/wallet" className="px-4 py-2 rounded-full border border-slate-200 bg-white text-slate-700 text-sm font-semibold flex items-center gap-2">
          <CreditCard size={16} /> Withdraw
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 fade-up">
        {wallets.map((wallet) => (
          <div key={wallet.id} className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <p className="text-xs text-gray-400">{wallet.label}</p>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {wallet.currency} {wallet.balance.toLocaleString()}
            </p>
            <div className="flex items-center gap-3 mt-4 text-sm text-slate-500">
              <ArrowUpRight size={16} />
              <span>Available</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <h2 className="font-bold text-lg mb-4">Recent Wallet Activity</h2>
          <div className="space-y-3">
            {activity.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
                <div>
                  <p className="font-semibold text-slate-900">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.date}</p>
                </div>
                <p className={`font-bold ${String(item.amount).startsWith("+") ? "text-emerald-600" : "text-rose-500"}`}>
                  {item.amount}
                </p>
              </div>
            ))}
            {!activity.length ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
                No wallet activity yet.
              </div>
            ) : null}
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <h2 className="font-bold text-lg mb-4">Linked Methods</h2>
          <div className="space-y-3">
            {["Skrill | Verified", "bKash | Primary", "Bank Account | Pending"].map((method) => (
              <div key={method} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
                <p className="text-sm font-semibold text-slate-900">{method}</p>
                <button className="text-xs font-semibold text-blue-600">Manage</button>
              </div>
            ))}
          </div>
          <button className="mt-4 text-sm font-semibold text-blue-600">Add new method</button>
        </div>
      </div>
    </DashboardLayout>
  );
}

