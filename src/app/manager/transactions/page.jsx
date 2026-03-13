"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  Users,
  ClipboardCheck,
  TrendingUp,
  CalendarCheck,
  BadgeCheck,
  Wallet,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import TransactionsToolbar from "@/components/transactions/TransactionsToolbar";
import TransactionsStats from "@/components/transactions/TransactionsStats";
import TransactionsList from "@/components/transactions/TransactionsList";
import TransactionsPagination from "@/components/transactions/TransactionsPagination";
import TransactionDecisionModal from "@/components/transactions/TransactionDecisionModal";

const STATUS_VALUES = {
  All: "all",
  Completed: "completed",
  Pending: "pending",
  Failed: "failed",
};

function formatDate(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

async function fetchTransactions({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams(params);
  const res = await fetch(`/api/transactions?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to load transactions");
  }
  return res.json();
}

async function approveTransaction({ recordId, note }) {
  const res = await fetch(`/api/transactions/${recordId}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to approve.");
  }
  return res.json();
}

async function rejectTransaction({ recordId, note }) {
  const res = await fetch(`/api/transactions/${recordId}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to reject.");
  }
  return res.json();
}

export default function ManagerTransactionsPage() {
  const [status, setStatus] = useState("Pending");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [userId, setUserId] = useState("");
  const [decision, setDecision] = useState(null);
  const [actionBusyId, setActionBusyId] = useState(null);
  const { data: session } = useSession();
  const queryClient = useQueryClient();

  const params = useMemo(() => {
    const output = { page: String(page), limit: "15" };
    if (status && status !== "All") {
      output.status = STATUS_VALUES[status] || "";
    }
    if (search) output.q = search;
    if (dateFrom) output.from = dateFrom;
    if (dateTo) output.to = dateTo;
    if (userId) output.userId = userId;
    return output;
  }, [status, search, dateFrom, dateTo, page, userId]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["transactions", "manager", params],
    queryFn: fetchTransactions,
    placeholderData: (previous) => previous,
  });

  const approveMutation = useMutation({
    mutationFn: approveTransaction,
    onSuccess: () => {
      setDecision(null);
      setActionBusyId(null);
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
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
    onError: () => {
      setActionBusyId(null);
    },
  });

  const items = useMemo(() => {
    return (data?.items || []).map((tx) => ({
      ...tx,
      dateLabel: formatDate(tx.createdAt),
    }));
  }, [data]);

  const stats = data?.stats || { completed: 0, pending: 0, failed: 0 };
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  const navItems = [
    { label: "Dashboard", href: "/manager", icon: TrendingUp },
    { label: "Approvals", href: "/manager/approvals", icon: ClipboardCheck },
    { label: "Transactions", href: "/manager/transactions", icon: Wallet },
    { label: "Users", href: "/manager/users", icon: Users },
    { label: "Team", href: "/manager/team", icon: Users },
    { label: "Targets", href: "/manager/targets", icon: CalendarCheck },
    { label: "Reports", href: "/manager/reports", icon: BadgeCheck },
  ];

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleReset = () => {
    setStatus("All");
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setUserId("");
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

  const handleUserIdChange = (value) => {
    setUserId(value);
    setPage(1);
  };

  const handleExport = () => {
    const exportParams = new URLSearchParams({ ...params, page: "1", limit: "2000", format: "csv" });
    window.open(`/api/transactions?${exportParams.toString()}`, "_blank", "noopener,noreferrer");
  };

  const handleApprove = (tx) => {
    setDecision({ type: "approve", tx });
  };

  const handleReject = (tx) => {
    setDecision({ type: "reject", tx });
  };

  const handleDecisionSubmit = ({ note }) => {
    if (!decision?.tx?.recordId) return;
    setActionBusyId(decision.tx.recordId);
    if (decision.type === "approve") {
      approveMutation.mutate({ recordId: decision.tx.recordId, note });
    } else {
      rejectMutation.mutate({ recordId: decision.tx.recordId, note });
    }
  };

  const handleDecisionClose = () => {
    setDecision(null);
    setActionBusyId(null);
    approveMutation.reset();
    rejectMutation.reset();
  };

  return (
    <DashboardLayout
      role="manager"
      title="Transactions Monitor"
      subtitle="Manager"
      user={{ name: session?.user?.name || "Operations" }}
      navItems={navItems}
      actions={[
        { label: "Approve Queue", href: "/manager/approvals", variant: "primary" },
        { label: "Export", href: "/manager/transactions" },
        { label: "Audit Log", href: "/manager/transactions/audit" },
      ]}
    >
      <TransactionsToolbar
        status={status}
        onStatusChange={handleStatusChange}
        search={search}
        onSearchChange={handleSearchChange}
        userId={userId}
        onUserIdChange={handleUserIdChange}
        showUserFilter
        dateFrom={dateFrom}
        dateTo={dateTo}
        onDateFromChange={handleDateFromChange}
        onDateToChange={handleDateToChange}
        onReset={handleReset}
        onExport={handleExport}
      />

      <TransactionsStats stats={stats} />

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load transactions."}
          </div>
        ) : null}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Recent Transactions</h2>
          <span className="text-sm font-semibold text-slate-500">
            {(meta.total ?? items.length)} total
          </span>
        </div>
        <TransactionsList
          isLoading={isLoading}
          items={items}
          showReview={false}
          onApprove={handleApprove}
          onReject={handleReject}
          actionBusyId={actionBusyId}
        />
        <TransactionsPagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      </div>

      <TransactionDecisionModal
        open={Boolean(decision)}
        type={decision?.type}
        transaction={decision?.tx}
        onClose={handleDecisionClose}
        onSubmit={handleDecisionSubmit}
        isSubmitting={approveMutation.isPending || rejectMutation.isPending}
        errorMessage={(approveMutation.error || rejectMutation.error)?.message}
      />
    </DashboardLayout>
  );
}
