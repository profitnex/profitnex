"use client";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import TransactionsPagination from "@/components/transactions/TransactionsPagination";

async function fetchAudit({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams(params);
  const res = await fetch(`/api/users/audit?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to load audit log");
  }
  return res.json();
}

export default function AdminUserAuditPage() {
  const { data: session } = useSession();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState("");

  const params = useMemo(() => ({ page: String(page), limit: "20", action }), [page, action]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["user-audit", "admin", params],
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

  return (
    <DashboardLayout
      role="admin"
      title="User Audit"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Back to Users", href: "/admin/users", variant: "primary" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Audit Trail</h2>
          <select
            value={action}
            onChange={(event) => {
              setAction(event.target.value);
              setPage(1);
            }}
            className="text-xs font-semibold border border-slate-200 rounded-full px-3 py-2"
          >
            <option value="">All</option>
            <option value="role_updated">Role Updated</option>
            <option value="blocked">Blocked</option>
            <option value="unblocked">Unblocked</option>
          </select>
        </div>

        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load audit log."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
        ) : (
          <div className="space-y-3">
            {items.map((entry) => (
              <div key={entry.id} className="border border-slate-100 rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{entry.action}</p>
                    <p className="text-xs text-slate-400">User: {entry.userId}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    {entry.from} {"->"} {entry.to}
                  </div>
                </div>
                {entry.note ? <p className="text-xs text-slate-500 mt-2">{entry.note}</p> : null}
                <p className="text-xs text-slate-400 mt-2">By: {entry.by?.email || entry.by?.role || "system"}</p>
              </div>
            ))}
            {!items.length ? (
              <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
                <p className="text-lg font-semibold text-slate-700">No audit events</p>
                <p className="text-sm mt-2">User changes will appear here.</p>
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






