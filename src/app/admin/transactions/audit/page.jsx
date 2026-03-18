"use client";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import AuditToolbar from "@/components/transactions/AuditToolbar";
import TransactionsPagination from "@/components/transactions/TransactionsPagination";

const ACTION_VALUES = {
  All: "",
  approved: "approved",
  rejected: "rejected",
  reviewed: "reviewed",
};

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

async function fetchAudit({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams(params);
  const res = await fetch(`/api/transactions/audit?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to load audit log");
  }
  return res.json();
}

export default function AdminTransactionAuditPage() {
  const [action, setAction] = useState("All");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const { data: session } = useSession();

  const params = useMemo(() => {
    const output = { page: String(page), limit: "20" };
    if (action !== "All") output.action = ACTION_VALUES[action] || "";
    if (search) output.q = search;
    if (dateFrom) output.from = dateFrom;
    if (dateTo) output.to = dateTo;
    return output;
  }, [action, search, dateFrom, dateTo, page]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["audit", "admin", params],
    queryFn: fetchAudit,
    placeholderData: (previous) => previous,
  });

  const items = data?.items || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Reserve", href: "/admin/reserve", icon: FileClock },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Offers", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const handleActionChange = (value) => {
    setAction(value);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleReset = () => {
    setAction("All");
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const handleDateFromChange = (value) => {
    setDateFrom(value);
    setPage(1);
  };

  const handleDateToChange = (value) => {
    setDateTo(value);
    setPage(1);
  };

  return (
    <DashboardLayout
      role="admin"
      title="Transaction Audit"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Back to Transactions", href: "/admin/transactions", variant: "primary" },
        { label: "Export", href: "/admin/transactions/audit" },
      ]}
    >
      <AuditToolbar
        action={action}
        onActionChange={handleActionChange}
        search={search}
        onSearchChange={handleSearchChange}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={handleDateFromChange}
        onDateToChange={handleDateToChange}
        onReset={handleReset}
      />

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load audit log."}
          </div>
        ) : null}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Latest Actions</h2>
          <span className="text-sm font-semibold text-slate-500">
            {(meta.total ?? items.length)} total
          </span>
        </div>
        {isLoading ? (
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
        ) : (
          <div className="space-y-3">
            {items.map((entry) => (
              <div key={`${entry.transactionId}-${entry.audit?.at}`} className="border border-slate-100 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {entry.from} {"->"} {entry.to}
                    </p>
                    <p className="text-xs text-slate-400">
                      {entry.referenceId} Â· {entry.amount} {entry.currency}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{entry.audit?.action}</p>
                    <p className="text-xs text-slate-400">{formatDate(entry.audit?.at)}</p>
                  </div>
                </div>
                {entry.audit?.note ? (
                  <p className="text-xs text-slate-500 mt-3">Note: {entry.audit.note}</p>
                ) : null}
                <p className="text-xs text-slate-400 mt-2">
                  By: {entry.audit?.by?.email || entry.audit?.by?.role || "system"}
                </p>
              </div>
            ))}
            {!items.length ? (
              <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
                <p className="text-lg font-semibold text-slate-700">No audit events</p>
                <p className="text-sm mt-2">Actions on transactions will appear here.</p>
              </div>
            ) : null}
          </div>
        )}
        <TransactionsPagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      </div>
    </DashboardLayout>
  );
}






