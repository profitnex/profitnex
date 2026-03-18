"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, Pencil, Trash2, History, MessageSquare, Plus, Save, FileClock } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import RateEditorModal from "@/components/rates/RateEditorModal";
import RateHistoryModal from "@/components/rates/RateHistoryModal";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";

async function fetchRates() {
  const res = await fetch("/api/rates");
  if (!res.ok) {
    throw new Error("Failed to load rates");
  }
  return res.json();
}

async function fetchSettings() {
  const res = await fetch("/api/dashboard/settings");
  if (!res.ok) {
    throw new Error("Failed to load settings");
  }
  return res.json();
}

async function saveSettings(payload) {
  const res = await fetch("/api/dashboard/settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to save gateway board.");
  }
  return data;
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

function createGatewayItem() {
  return {
    id: `gateway-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    logo: "",
    buy: 0,
    sell: 0,
  };
}

export default function AdminRatesPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [activeRate, setActiveRate] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [gatewayDraft, setGatewayDraft] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["rates"],
    queryFn: fetchRates,
  });

  const { data: settingsData } = useQuery({
    queryKey: ["dashboard-settings"],
    queryFn: fetchSettings,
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
      queryClient.invalidateQueries({ queryKey: ["public-home"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: updateRate,
    onSuccess: () => {
      setActiveRate(null);
      queryClient.invalidateQueries({ queryKey: ["rates"] });
      queryClient.invalidateQueries({ queryKey: ["public-home"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rates"] });
      queryClient.invalidateQueries({ queryKey: ["public-home"] });
    },
  });

  const rollbackMutation = useMutation({
    mutationFn: rollbackRate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rates"] });
      queryClient.invalidateQueries({ queryKey: ["rates", "history", historyTarget?._id] });
      queryClient.invalidateQueries({ queryKey: ["public-home"] });
    },
  });

  const gatewayMutation = useMutation({
    mutationFn: (gatewayBoard) => saveSettings({ gatewayBoard }),
    onSuccess: () => {
      setGatewayDraft(null);
      queryClient.invalidateQueries({ queryKey: ["dashboard-settings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["public-home"] });
    },
  });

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

  const rates = useMemo(() => data?.items || [], [data]);
  const gatewayBoard = gatewayDraft || settingsData?.item?.payload?.gatewayBoard || [];

  const handleSave = (payload) => {
    if (activeRate?._id) {
      updateMutation.mutate({ id: activeRate._id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const updateGatewayRow = (index, field, value) => {
    const next = JSON.parse(JSON.stringify(gatewayBoard));
    next[index] = { ...next[index], [field]: value };
    setGatewayDraft(next);
  };

  const addGatewayRow = () => setGatewayDraft([...(gatewayBoard || []), createGatewayItem()]);
  const removeGatewayRow = (index) => setGatewayDraft((gatewayBoard || []).filter((_, itemIndex) => itemIndex !== index));

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const errorMessage = (createMutation.error || updateMutation.error)?.message;
  const history = historyData?.items || [];

  return (
    <DashboardLayout
      role="admin"
      title="Rate Control"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Add Pair", href: "/admin/rates", variant: "primary" },
        { label: "Back To Dashboard", href: "/admin" },
      ]}
    >
      <div className="space-y-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-lg">Live Pair Rate Manager</h2>
              <p className="text-xs text-slate-500">Manage real-time currency pairs and fees.</p>
            </div>
            <button onClick={() => setActiveRate({})} className="text-sm font-semibold text-blue-600">Add new rate</button>
          </div>

          {isError ? <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{error?.message || "Unable to load rates."}</div> : null}

          {isLoading ? (
            <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
          ) : (
            <div className="space-y-3">
              {rates.map((row) => (
                <div key={row._id} className="flex flex-wrap items-center justify-between gap-4 p-4 border border-gray-100 rounded-2xl premium-card">
                  <div>
                    <p className="font-semibold text-slate-900">{row.pair}</p>
                    <p className="text-xs text-gray-400">Fee {row.fee || 0}% | {row.active ? "Active" : "Paused"}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">{row.rate}</span>
                    <button onClick={() => setActiveRate(row)} className="text-xs font-semibold text-blue-600 flex items-center gap-1"><Pencil size={14} /> Edit</button>
                    <button onClick={() => setHistoryTarget(row)} className="text-xs font-semibold text-slate-600 flex items-center gap-1"><History size={14} /> History</button>
                    <button onClick={() => { if (window.confirm("Delete this rate?")) { deleteMutation.mutate(row._id); } }} className="text-xs font-semibold text-rose-500 flex items-center gap-1"><Trash2 size={14} /> Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-bold text-lg">Gateway Rate Board</h2>
              <p className="text-xs text-slate-500">This board is shown on admin dashboard, user dashboard, and homepage.</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={addGatewayRow} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"><Plus size={15} /> Add Row</button>
              <button type="button" onClick={() => gatewayMutation.mutate(gatewayBoard)} disabled={gatewayMutation.isPending} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-70"><Save size={15} /> {gatewayMutation.isPending ? "Saving..." : "Save Board"}</button>
            </div>
          </div>

          {(gatewayMutation.error?.message) ? <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{gatewayMutation.error.message}</div> : null}

          <div className="space-y-3">
            {(gatewayBoard || []).map((item, index) => (
              <div key={item.id || index} className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 p-4 xl:grid-cols-[1fr_1.2fr_0.8fr_0.8fr_auto]">
                <input value={item.logo || ""} onChange={(event) => updateGatewayRow(index, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Logo URL" />
                <input value={item.label || ""} onChange={(event) => updateGatewayRow(index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Gateway" />
                <input value={item.buy ?? 0} onChange={(event) => updateGatewayRow(index, "buy", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Buy" />
                <input value={item.sell ?? 0} onChange={(event) => updateGatewayRow(index, "sell", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Sell" />
                <button type="button" onClick={() => removeGatewayRow(index)} className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"><Trash2 size={13} /> Remove</button>
              </div>
            ))}
          </div>
        </div>

        <GatewayRatesTable items={gatewayBoard || []} />
      </div>

      <RateEditorModal open={Boolean(activeRate)} rate={activeRate} onClose={() => setActiveRate(null)} onSubmit={handleSave} isSubmitting={isSubmitting} errorMessage={errorMessage} />
      <RateHistoryModal open={Boolean(historyTarget)} history={history} onClose={() => setHistoryTarget(null)} onRollback={(versionId) => rollbackMutation.mutate({ id: historyTarget._id, versionId })} isRollingBack={rollbackMutation.isPending} />
    </DashboardLayout>
  );
}



