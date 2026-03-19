"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import {
  Users,
  Wallet,
  TrendingUp,
  Settings,
  ScrollText,
  Home,
  BadgePercent,
  ArrowUpRight,
  Activity,
  Clock,
  MessageSquare,
  BarChart3,
  PieChart,
  Layers3,
  LayoutDashboard,
  FileClock,
  CircleDollarSign,
  MonitorCog,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";
import ReserveMethodsTable from "@/components/exchange/ReserveMethodsTable";
import TransactionDecisionModal from "@/components/transactions/TransactionDecisionModal";

async function fetchAdminDashboard() {
  const res = await fetch("/api/dashboard/admin");
  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }
  return res.json();
}

async function updateUserRole({ id, role }) {
  const res = await fetch(`/api/users/${id}/role`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to update role.");
  }
  return data;
}

async function updateUserStatus({ id, status }) {
  const res = await fetch(`/api/users/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to update status.");
  }
  return data;
}

async function approveTransaction({ recordId, note }) {
  const res = await fetch(`/api/transactions/${recordId}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to approve.");
  }
  return data;
}

async function rejectTransaction({ recordId, note }) {
  const res = await fetch(`/api/transactions/${recordId}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to reject.");
  }
  return data;
}

function SectionCard({ title, description, actions }) {
  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm premium-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.href + action.label}
            href={action.href}
            className="group rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 transition hover:border-blue-200 hover:bg-white hover:shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm">
                  <action.icon size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{action.label}</p>
                  <p className="text-xs text-slate-500">{action.note}</p>
                </div>
              </div>
              <ArrowUpRight size={16} className="text-slate-400 transition group-hover:text-blue-600" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [decision, setDecision] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard", "admin"],
    queryFn: fetchAdminDashboard,
  });

  const updateRoleMutation = useMutation({
    mutationFn: updateUserRole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: updateUserStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const approveMutation = useMutation({
    mutationFn: approveTransaction,
    onSuccess: () => {
      setDecision(null);
      setActionBusyId(null);
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: () => {
      setActionBusyId(null);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: rejectTransaction,
    onSuccess: () => {
      setDecision(null);
      setActionBusyId(null);
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: () => {
      setActionBusyId(null);
    },
  });

  if (isLoading) {
    return (
      <div className="p-10">
        <div className="mb-4 h-8 w-48 animate-pulse rounded bg-gray-100"></div>
        <div className="h-32 animate-pulse rounded-2xl bg-gray-100"></div>
      </div>
    );
  }

  const currentUser = data?.currentUser || {};
  const stats = data?.stats || { totalUsers: 0, totalTransactions: 0, profit: 0, pending: 0 };
  const dailyTransactions = data?.dailyTransactions || [];
  const users = data?.users || [];
  const controlCards = data?.controlCards || [];
  const queue = data?.queue || [];
  const reserveMethods = data?.reserveMethods || [];
  const gatewayRates = data?.gatewayRates || [];
  const orderStats = data?.orderStats || { all: 0, pending: 0, completed: 0, failed: 0, betting: 0, crypto: 0 };
  const userStats = data?.userStats || { active: 0, blocked: 0, pending: 0 };
  const settingsSummary = data?.settingsSummary || { reserveTotal: 0, paymentMethods: 0, gateways: 0, supportLinks: 0 };
  const maxDaily = Math.max(...dailyTransactions.map((item) => item.value), 1);
  const queueItems = (data?.queue || []).map((item) => ({
    ...item,
    dateLabel: item.createdAt
      ? new Intl.DateTimeFormat("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }).format(new Date(item.createdAt))
      : "N/A",
    receive: item.amount || 0,
  }));

  if (isError) {
    return (
      <div className="p-10">
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
          {error?.message || "Unable to load admin dashboard."}
        </div>
      </div>
    );
  }

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Reserve", href: "/admin/reserve", icon: FileClock },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const summaryCards = [
    { label: "Total Users", value: stats.totalUsers.toLocaleString(), icon: Users, accent: "from-emerald-500/10 to-emerald-500/30" },
    { label: "Transactions", value: stats.totalTransactions.toLocaleString(), icon: Activity, accent: "from-blue-500/10 to-blue-500/30" },
    { label: "Profit", value: `$${stats.profit.toLocaleString()}`, icon: CircleDollarSign, accent: "from-amber-500/10 to-amber-500/30" },
    { label: "Pending", value: stats.pending.toLocaleString(), icon: Clock, accent: "from-rose-500/10 to-rose-500/30" },
  ];

  const managementSections = [
    {
      title: "Core Management",
      description: "Main operational areas for daily admin work.",
      actions: [
        { label: "Users", href: "/admin/users", note: `${userStats.active} active users`, icon: Users },
        { label: "Transactions", href: "/admin/transactions", note: `${orderStats.pending} pending approvals`, icon: Wallet },
        { label: "Reviews", href: "/admin/reviews", note: "Public feedback moderation", icon: MessageSquare },
      ],
    },
    {
      title: "Exchange Control",
      description: "Everything related to rates, reserve, and live exchange boards.",
      actions: [
        { label: "Reserve", href: "/admin/reserve", note: `${reserveMethods.length} reserve rows`, icon: FileClock },
        { label: "Rate", href: "/admin/rates", note: `${gatewayRates.length} gateway rows`, icon: TrendingUp },
        { label: "Homepage Data", href: "/admin/homepage", note: `${settingsSummary.paymentMethods} methods`, icon: MonitorCog },
      ],
    },
    {
      title: "Content Control",
      description: "Manage customer-facing bonus and homepage sections.",
      actions: [
        { label: "Bonus", href: "/admin/bonus", note: "Reward and bonus area", icon: BadgePercent },
        { label: "Homepage", href: "/admin/homepage", note: `${settingsSummary.supportLinks} support links`, icon: LayoutDashboard },
      ],
    },
  ];

  const orderCards = [
    { label: "All Orders", value: orderStats.all },
    { label: "Pending", value: orderStats.pending },
    { label: "Done", value: orderStats.completed },
    { label: "Failed", value: orderStats.failed },
    { label: "Betting", value: orderStats.betting },
    { label: "Crypto", value: orderStats.crypto },
  ];

  const userCards = [
    { label: "Active User", value: userStats.active },
    { label: "Blocked User", value: userStats.blocked },
    { label: "Pending User", value: userStats.pending },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Admin Control Hub"
      subtitle="Admin"
      user={{ name: currentUser.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Reserve", href: "/admin/reserve", variant: "primary" },
        { label: "Rate", href: "/admin/rates" },
      ]}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4 fade-up">
        {summaryCards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm premium-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{card.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.accent}`}>
                <card.icon size={20} className="text-slate-900" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr] fade-up">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Daily Transactions Graph</h3>
              <p className="text-xs text-slate-500">Last 7 days activity</p>
            </div>
            <BarChart3 size={18} className="text-slate-400" />
          </div>
          <div className="grid h-40 grid-cols-7 items-end gap-3">
            {dailyTransactions.map((item) => (
              <div key={item.label} className="flex h-full flex-col items-center justify-end gap-2">
                <div className="flex w-full items-end rounded-xl bg-slate-100 px-1">
                  <div className="w-full rounded-xl bg-slate-900" style={{ height: `${Math.max((item.value / maxDaily) * 120, 18)}px` }}></div>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Review Queue</h3>
            <ScrollText size={18} className="text-slate-400" />
          </div>
          <div className="space-y-3">
            {queueItems.map((item) => (
              <div key={item.id} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.meta}</p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                      {item.transactionId || item.referenceId}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDecision({ type: "approve", tx: item });
                        setActionBusyId(item.recordId);
                      }}
                      disabled={Boolean(actionBusyId && actionBusyId !== item.recordId)}
                      className="rounded-full border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDecision({ type: "reject", tx: item });
                        setActionBusyId(item.recordId);
                      }}
                      disabled={Boolean(actionBusyId && actionBusyId !== item.recordId)}
                      className="rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      Reject
                    </button>
                    <Link href="/admin/transactions" className="text-xs font-semibold text-blue-600">
                      {item.status}
                    </Link>
                  </div>
                </div>
              </div>
            ))}
            {!queueItems.length ? <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">No items in queue.</div> : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 fade-up">
        <div className="rounded-[1.75rem] border border-blue-100 bg-white p-6 shadow-sm premium-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600">Direct Control</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Reserve Section</h3>
              <p className="mt-2 text-sm text-slate-500">Manage reserve rows shown on admin dashboard, user dashboard, and homepage.</p>
            </div>
            <FileClock size={20} className="text-blue-600" />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/admin/reserve" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white">
              <FileClock size={16} /> Open Reserve
            </Link>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700">{reserveMethods.length} reserve rows</span>
          </div>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm premium-card">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-rose-600">Direct Control</p>
              <h3 className="mt-2 text-xl font-bold text-slate-900">Rate Section</h3>
              <p className="mt-2 text-sm text-slate-500">Manage live pair rates and the gateway rate board from one place.</p>
            </div>
            <TrendingUp size={20} className="text-rose-600" />
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/admin/rates" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
              <TrendingUp size={16} /> Open Rate
            </Link>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-4 py-3 text-sm font-medium text-slate-700">{gatewayRates.length} gateway rows</span>
          </div>
        </div>
      </div>

      <div className="space-y-6 fade-up">
        {managementSections.map((section) => (
          <SectionCard key={section.title} title={section.title} description={section.description} actions={section.actions} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_1fr] fade-up">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Order Overview</h3>
              <p className="text-xs text-slate-500">Clear breakdown of processing status and category volume.</p>
            </div>
            <Layers3 size={18} className="text-slate-400" />
          </div>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {orderCards.map((card) => (
              <div key={card.label} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{card.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">User Overview</h3>
              <p className="text-xs text-slate-500">User state and reserve summary.</p>
            </div>
            <PieChart size={18} className="text-slate-400" />
          </div>
          <div className="space-y-3">
            {userCards.map((card) => (
              <div key={card.label} className="flex items-center justify-between rounded-2xl border border-slate-100 p-4">
                <span className="text-sm font-medium text-slate-600">{card.label}</span>
                <span className="text-lg font-bold text-slate-900">{card.value}</span>
              </div>
            ))}
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Reserve Total</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{Number(settingsSummary.reserveTotal || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.7fr_0.95fr] fade-up">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Reserve Board</h3>
              <p className="text-xs text-slate-500">Preview of the reserve data shown to users and on homepage.</p>
            </div>
            <Link href="/admin/reserve" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">Manage Reserve</Link>
          </div>
          <ReserveMethodsTable title="Reserve" items={reserveMethods} />
        </div>
        <div>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">Gateway Board</h3>
              <p className="text-xs text-slate-500">Preview of the gateway rate board used site-wide.</p>
            </div>
            <Link href="/admin/rates" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">Manage Rate</Link>
          </div>
          <GatewayRatesTable title="Gateway Rate" items={gatewayRates} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] fade-up">
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Recent Users</h3>
            <Link href="/admin/users" className="text-xs font-semibold text-blue-600">Open full user panel</Link>
          </div>
          <div className="space-y-3">
            {users.map((user) => {
              const isSelf = user.id === currentUser.id;
              const roleBusy = updateRoleMutation.isPending && updateRoleMutation.variables?.id === user.id;
              const statusBusy = updateStatusMutation.isPending && updateStatusMutation.variables?.id === user.id;
              const isBlocked = user.status === "blocked";
              return (
                <div key={user.id} className="rounded-2xl border border-slate-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                      <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {user.role} · {user.status}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={user.role}
                        disabled={isSelf || roleBusy}
                        onChange={(event) => updateRoleMutation.mutate({ id: user.id, role: event.target.value })}
                        className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold"
                      >
                        <option value="user">User</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => updateStatusMutation.mutate({ id: user.id, status: isBlocked ? "active" : "blocked" })}
                        disabled={isSelf || user.role === "admin" || statusBusy}
                        className={`rounded-full border px-3 py-2 text-xs font-semibold ${isBlocked ? "border-emerald-200 text-emerald-600" : "border-rose-200 text-rose-600"}`}
                      >
                        {isBlocked ? "Make Active" : "Block User"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {!users.length ? <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">No users found.</div> : null}
            {(updateRoleMutation.error?.message || updateStatusMutation.error?.message) ? (
              <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
                {updateRoleMutation.error?.message || updateStatusMutation.error?.message}
              </div>
            ) : null}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm premium-card">
          <h3 className="mb-4 text-lg font-semibold text-slate-900">System Controls</h3>
          <div className="space-y-3">
            {controlCards.map((card) => (
              <div key={card.id} className="rounded-2xl border border-slate-100 p-4">
                <p className="text-xs text-slate-500">{card.label}</p>
                <p className="mt-1 text-lg font-semibold text-slate-900">{card.value}</p>
                <p className="mt-2 text-xs text-slate-500">{card.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <TransactionDecisionModal
        open={Boolean(decision)}
        type={decision?.type}
        transaction={decision?.tx}
        onClose={() => {
          setDecision(null);
          setActionBusyId(null);
          approveMutation.reset();
          rejectMutation.reset();
        }}
        onSubmit={({ note }) => {
          if (!decision?.tx?.recordId) return;
          if (decision.type === "approve") {
            approveMutation.mutate({ recordId: decision.tx.recordId, note });
          } else {
            rejectMutation.mutate({ recordId: decision.tx.recordId, note });
          }
        }}
        isSubmitting={approveMutation.isPending || rejectMutation.isPending}
        errorMessage={(approveMutation.error || rejectMutation.error)?.message}
      />
    </DashboardLayout>
  );
}


