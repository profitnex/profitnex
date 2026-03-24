"use client";
import Image from "next/image";
import { ArrowDownCircle, ArrowRightLeft, ArrowUpCircle, Send, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ExchangeLogo from "@/components/exchange/ExchangeLogo";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";
import ReserveMethodsTable from "@/components/exchange/ReserveMethodsTable";

function money(value, currency = "$") {
  return `${currency}${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;
}

const quickActions = [
  {
    label: "Deposit",
    href: "/dashboard/deposit",
    icon: ArrowDownCircle,
    description: "Go to betting deposit and crypto buy flow.",
    accent: "text-emerald-600",
  },
  {
    label: "Withdraw",
    href: "/dashboard/withdraw",
    icon: ArrowUpCircle,
    description: "Open betting withdraw and crypto sell section.",
    accent: "text-amber-600",
  },
  {
    label: "Send Money",
    href: "/dashboard/send-money",
    icon: Send,
    description: "Transfer balance to another user with user ID.",
    accent: "text-blue-600",
  },
];

export default function UserDashboard() {
  const { data, isLoading, isError, error } = useUserDashboardQuery();
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const shouldWelcome = searchParams?.get("welcome") === "1";
    if (shouldWelcome) {
      Swal.fire({ title: "Welcome", text: "Dashboard ready.", icon: "success", confirmButtonText: "Continue" }).then(() => router.replace("/dashboard"));
    }
  }, [searchParams, router]);

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="mb-4 h-8 w-48 animate-pulse rounded bg-gray-100" />
        <div className="h-40 animate-pulse rounded-[2rem] bg-gray-100" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-10">
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{error?.message || "Unable to load dashboard data."}</div>
      </div>
    );
  }

  const { user, hero, overviewCards, stats, recentTransactions, reserveSummary, supportCenter, exchangeConfig, dailyTransactions } = data;
  const navItems = getUserDashboardNavItems();
  const bettingHighlights = (exchangeConfig?.categories || []).find((item) => item.id === "betting")?.platforms?.slice(0, 3) || [];
  const maxDaily = Math.max(...(dailyTransactions || []).map((item) => item.value), 1);

  return (
    <DashboardLayout
      role="user"
      title="User Dashboard"
      subtitle="Overview"
      user={user}
      navItems={navItems}
      statusCards={overviewCards}
      actions={[
        { label: "Deposit", href: "/dashboard/deposit", variant: "primary" },
        { label: "Withdraw", href: "/dashboard/withdraw" },
        { label: "Send Money", href: "/dashboard/send-money" },
      ]}
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.1fr_0.9fr] fade-up">
        <div className="space-y-4">
          <div className="rounded-[1.75rem] bg-red-600 p-5 text-white shadow-sm sm:p-6">
            <p className="text-xs uppercase tracking-[0.22em] text-white/75">{hero.welcomePrefix}</p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">{hero.greeting}</h2>
            <p className="mt-2 text-sm text-white/85">{hero.verifiedMessage}</p>
            <div className="mt-5 rounded-[1.2rem] bg-white/10 px-4 py-3 text-sm text-white/90">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/70">Your user ID</p>
              <p className="mt-2 break-all text-lg font-black">{user.publicUserId}</p>
            </div>
          </div>
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{hero.sponsorTitle}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:px-4">
                    <Image src="/icash-one-logo.svg" alt="iCash.one" width={170} height={42} className="h-9 w-auto sm:h-10" priority />
                  </div>
                </div>
              </div>
              <ShieldCheck size={18} className="text-blue-600" />
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{hero.sponsorDescription}</p>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Quick Access</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Deposit, Withdraw, Send Money</h3>
            </div>
            <ArrowRightLeft size={18} className="text-emerald-600" />
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => router.push(item.href)}
                  className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:border-blue-300 hover:bg-white"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{item.label}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.description}</p>
                  </div>
                  <Icon size={20} className={item.accent} />
                </button>
              );
            })}
          </div>
          <div className="mt-5 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Available balance</span><span className="font-semibold text-slate-900">{money(stats.balance)}</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Bonus</span><span className="font-semibold text-slate-900">{money(stats.bonus)}</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Transfer access</span><span className="font-semibold text-slate-900">All logged-in users</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_1fr] fade-up">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Daily Overview</p>
              <h3 className="mt-2 text-lg font-bold text-slate-900">Daily Transaction Overview</h3>
            </div>
            <span className="text-sm font-semibold text-slate-500">{stats.transactions} total</span>
          </div>
          <div className="mt-6 grid h-44 grid-cols-7 items-end gap-3">
            {(dailyTransactions || []).map((item) => (
              <div key={item.label} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex w-full items-end rounded-2xl bg-slate-100 px-1">
                  <div className="w-full rounded-2xl bg-[linear-gradient(180deg,#2563eb,#10203a)]" style={{ height: `${Math.max((item.value / maxDaily) * 140, 16)}px` }}></div>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold text-slate-900">Platform Note</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="font-semibold text-slate-900">{hero.introTitle}</p>
              <p className="mt-2 leading-6">{hero.introDescription}</p>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Approved</span><span className="font-medium text-slate-900">{hero.approvedBy}</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Success Rate</span><span className="font-medium text-slate-900">{hero.successRate}%</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Total Orders</span><span className="font-medium text-slate-900">{hero.transactionCount}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.05fr_0.95fr] fade-up">
        <ReserveMethodsTable items={reserveSummary.methods || []} />
        <GatewayRatesTable title="Gateway Rate" items={exchangeConfig.gatewayRates || []} />
      </div>

      <div className="rounded-[1.85rem] border border-slate-200 bg-white p-5 shadow-sm fade-up sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Featured Platforms</p>
            <h3 className="mt-2 text-xl font-bold text-slate-900">Beautiful logo showcase</h3>
          </div>
          <ArrowRightLeft size={18} className="text-emerald-600" />
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {bettingHighlights.map((item) => (
            <div key={item.id} className="rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.98),rgba(241,245,249,0.95))] p-4 shadow-[0_12px_28px_rgba(15,23,42,0.06)]">
              <div className="flex items-center gap-3">
                <ExchangeLogo src={item.logo} alt={item.name} size="lg" />
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.badge}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm fade-up sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent Transactions</h3>
          <button onClick={() => router.push("/dashboard/deposit")} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            <ArrowDownCircle size={15} /> Deposit
          </button>
        </div>
        <div className="space-y-3">
          {recentTransactions.map((tx) => (
            <div key={tx.id} className="grid gap-3 rounded-[1.25rem] border border-slate-200 p-4 md:grid-cols-[1.4fr_1fr_1fr_auto] md:items-center">
              <div>
                <p className="font-semibold text-slate-900">{tx.platform}</p>
                <p className="text-sm text-slate-500">{tx.referenceId} | {tx.localMethod}</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">{tx.amount} {tx.currency}</p>
                <p className="text-xs text-slate-500">Receive {tx.receive.toLocaleString("en-US")} BDT</p>
              </div>
              <div>
                <p className="font-semibold text-slate-900">{tx.approvedBy}</p>
                <p className="text-xs text-slate-500">{tx.createdAt ? new Date(tx.createdAt).toLocaleDateString("en-US") : "-"}</p>
              </div>
              <div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tx.status === "Completed" ? "bg-emerald-50 text-emerald-600" : tx.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-rose-50 text-rose-600"}`}>{tx.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_1fr] fade-up">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold text-slate-900">Support</h3>
          <div className="mt-4 space-y-3">
            {supportCenter.links.map((link) => (
              <a key={link.label} href={link.href} className="block rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 transition hover:border-blue-300">
                <span className="font-medium text-slate-900">{link.label}</span>
                <span className="ml-2 text-slate-500">{link.value}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="text-lg font-bold text-slate-900">Status</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Account</span><span className="font-medium text-slate-900">Verified</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Reserve</span><span className="font-medium text-slate-900">{reserveSummary.releaseWindow}</span></div>
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3"><span>Response time</span><span className="font-medium text-slate-900">{supportCenter.responseTime}</span></div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
