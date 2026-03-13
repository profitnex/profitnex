"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import {
  ArrowDownLeft,
  LayoutDashboard,
  Repeat,
  Wallet,
  BadgeCheck,
  LifeBuoy,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import TransactionsToolbar from "@/components/transactions/TransactionsToolbar";
import TransactionsStats from "@/components/transactions/TransactionsStats";
import TransactionsList from "@/components/transactions/TransactionsList";
import TransactionsPagination from "@/components/transactions/TransactionsPagination";
import TransactionReviewModal from "@/components/transactions/TransactionReviewModal";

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

async function submitReview(payload) {
  const res = await fetch("/api/transactions/review", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Failed to submit review");
  }
  return res.json();
}

export default function TransactionsPage() {
  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [activeReview, setActiveReview] = useState(null);
  const queryClient = useQueryClient();
  const { data: session } = useSession();

  const params = useMemo(() => {
    const output = { page: String(page), limit: "10" };
    if (status && status !== "All") {
      output.status = STATUS_VALUES[status] || "";
    }
    if (search) output.q = search;
    if (dateFrom) output.from = dateFrom;
    if (dateTo) output.to = dateTo;
    return output;
  }, [status, search, dateFrom, dateTo, page]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["transactions", params],
    queryFn: fetchTransactions,
    placeholderData: (previous) => previous,
  });

  const reviewMutation = useMutation({
    mutationFn: submitReview,
    onSuccess: () => {
      setActiveReview(null);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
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
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
    { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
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

  const handleReviewSubmit = (payload) => {
    if (!activeReview) return;
    reviewMutation.mutate({
      recordId: activeReview.recordId,
      rating: payload.rating,
      tags: payload.tags,
      comment: payload.comment,
    });
  };

  const handleExport = () => {
    const exportParams = new URLSearchParams({ ...params, page: "1", limit: "1000", format: "csv" });
    window.open(`/api/transactions?${exportParams.toString()}`, "_blank", "noopener,noreferrer");
  };

  const handleCloseReview = () => {
    setActiveReview(null);
    if (reviewMutation.reset) {
      reviewMutation.reset();
    }
  };

  return (
    <DashboardLayout
      role="user"
      title="Transactions"
      subtitle="Dashboard"
      user={{ name: session?.user?.name || "Member" }}
      navItems={navItems}
    >
      <TransactionsToolbar
        status={status}
        onStatusChange={handleStatusChange}
        search={search}
        onSearchChange={handleSearchChange}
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
        <TransactionsList isLoading={isLoading} items={items} onReview={setActiveReview} />
        <TransactionsPagination
          page={meta.page}
          totalPages={meta.totalPages}
          onPageChange={setPage}
        />
      </div>

      <TransactionReviewModal
        open={Boolean(activeReview)}
        transaction={activeReview}
        onClose={handleCloseReview}
        onSubmit={handleReviewSubmit}
        isSubmitting={reviewMutation.isPending}
        errorMessage={reviewMutation.isError ? reviewMutation.error?.message : ""}
      />
    </DashboardLayout>
  );
}
