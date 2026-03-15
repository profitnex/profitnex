"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, Pencil, Trash2, History, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import RateEditorModal from "@/components/rates/RateEditorModal";
import RateHistoryModal from "@/components/rates/RateHistoryModal";

async function fetchRates() {
  const res = await fetch("/api/rates");
  if (!res.ok) {
    throw new Error("Failed to load rates");
  }
  return res.json();
}

async function fetchRateHistory(rateId) {
  const res = await fetch(`/api/rates/${rateId}/history`);
  if (!res.ok) {
    throw new Error("Failed to load history");
  }
  return res.json();
}

async function createRate(payload) {
  const res = await fetch("/api/rates", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to create rate.");
  }
  return res.json();
}

async function updateRate({ id, ...payload }) {
  const res = await fetch(`/api/rates/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to update rate.");
  }
  return res.json();
}

async function deleteRate(id) {
  const res = await fetch(`/api/rates/${id}`, { method: "DELETE" });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to delete rate.");
  }
  return res.json();
}

async function rollbackRate({ id, versionId }) {
  const res = await fetch(`/api/rates/${id}/rollback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ versionId }),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to rollback rate.");
  }
  return res.json();
}

export default function AdminRatesPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [activeRate, setActiveRate] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["rates"],
    queryFn: fetchRates,
  });

  const { data: historyData } = useQuery({
    queryKey: ["rates", "history", historyTarget?._id],
    queryFn: () => fetchRateHistory(historyTarget._id),
    enabled: Boolean(historyTarget?._id),
  });

  const createMutation = useMutation({
    mutationFn: createRate,
    onSuccess: () => {
      setActiveRate(null);
      queryClient.invalidateQueries({ queryKey: ["rates"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateRate,
    onSuccess: () => {
      setActiveRate(null);
      queryClient.invalidateQueries({ queryKey: ["rates"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rates"] });
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: rollbackRate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rates"] });
      queryClient.invalidateQueries({ queryKey: ["rates", "history", historyTarget?._id] });
    },
  });

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Blog Posts", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const rates = useMemo(() => data?.items || [], [data]);

  const handleSave = (payload) => {
    if (activeRate?._id) {
      updateMutation.mutate({ id: activeRate._id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const errorMessage = (createMutation.error || updateMutation.error)?.message;
  const history = historyData?.items || [];

  return (
    <DashboardLayout
      role="admin"
      title="Exchange Rates"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Add Pair", href: "/admin/rates", variant: "primary" },
        { label: "Upload CSV", href: "/admin/rates" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-lg">Live Rate Table</h2>
            <p className="text-xs text-slate-500">Manage real-time pairs and fees.</p>
          </div>
          <button
            onClick={() => setActiveRate({})}
            className="text-sm font-semibold text-blue-600"
          >
            Add new rate
          </button>
        </div>

        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load rates."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
        ) : (
          <div className="space-y-3">
            {rates.map((row) => (
              <div key={row._id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
                <div>
                  <p className="font-semibold text-slate-900">{row.pair}</p>
                  <p className="text-xs text-gray-400">Fee {row.fee || 0}% · {row.active ? "Active" : "Paused"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900">{row.rate}</span>
                  <button
                    onClick={() => setActiveRate(row)}
                    className="text-xs font-semibold text-blue-600 flex items-center gap-1"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                  <button
                    onClick={() => setHistoryTarget(row)}
                    className="text-xs font-semibold text-slate-600 flex items-center gap-1"
                  >
                    <History size={14} /> History
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm("Delete this rate?")) {
                        deleteMutation.mutate(row._id);
                      }
                    }}
                    className="text-xs font-semibold text-rose-500 flex items-center gap-1"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
            {!rates.length ? (
              <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
                <p className="text-lg font-semibold text-slate-700">No rates yet</p>
                <p className="text-sm mt-2">Add your first rate to publish live pricing.</p>
              </div>
            ) : null}
          </div>
        )}
      </div>

      <RateEditorModal
        open={Boolean(activeRate)}
        rate={activeRate}
        onClose={() => setActiveRate(null)}
        onSubmit={handleSave}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
      />

      <RateHistoryModal
        open={Boolean(historyTarget)}
        history={history}
        onClose={() => setHistoryTarget(null)}
        onRollback={(versionId) => rollbackMutation.mutate({ id: historyTarget._id, versionId })}
        isRollingBack={rollbackMutation.isPending}
      />
    </DashboardLayout>
  );
}



