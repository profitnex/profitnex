"use client";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Home, MessageSquare, Newspaper, Plus, Save, Settings, Trash2, TrendingUp, Users, Wallet, BadgePercent, FileClock } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import ReserveMethodsTable from "@/components/exchange/ReserveMethodsTable";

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
    throw new Error(data?.error || "Failed to save reserve board");
  }
  return data;
}

function createReserveItem() {
  return {
    id: `reserve-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    logo: "",
    totalReserved: 0,
    currency: "BDT",
  };
}

export default function AdminReservePage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard-settings"],
    queryFn: fetchSettings,
  });

  const reserveBoard = data?.item?.payload?.reserveBoard || [];
  const [draft, setDraft] = useState(null);
  const board = draft || reserveBoard;

  const mutation = useMutation({
    mutationFn: (nextBoard) => saveSettings({ reserveBoard: nextBoard }),
    onSuccess: () => {
      setDraft(null);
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

  const updateRow = (index, field, value) => {
    const next = JSON.parse(JSON.stringify(board));
    next[index] = { ...next[index], [field]: value };
    setDraft(next);
  };

  const addRow = () => setDraft([...(board || []), createReserveItem()]);
  const removeRow = (index) => setDraft((board || []).filter((_, itemIndex) => itemIndex !== index));

  return (
    <DashboardLayout
      role="admin"
      title="Reserve Control"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Add Reserve Row", href: "/admin/reserve", variant: "primary" },
        { label: "Back To Dashboard", href: "/admin" },
      ]}
    >
      <div className="space-y-6 fade-up">
        {isError ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{error?.message || "Unable to load reserve board."}</div> : null}
        {(mutation.error?.message) ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{mutation.error.message}</div> : null}

        <div className="rounded-3xl bg-white p-6 shadow-sm premium-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Reserve Table Manager</h2>
              <p className="text-xs text-slate-500">This reserve table is reused on admin dashboard, user dashboard, and homepage.</p>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={addRow} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                <Plus size={15} /> Add Row
              </button>
              <button type="button" onClick={() => mutation.mutate(board)} disabled={mutation.isPending} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                <Save size={15} /> {mutation.isPending ? "Saving..." : "Save Reserve"}
              </button>
            </div>
          </div>
        </div>

        {isLoading ? <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div> : null}

        <div className="space-y-3">
          {(board || []).map((item, index) => (
            <div key={item.id || index} className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm premium-card xl:grid-cols-[1fr_1.2fr_1fr_0.8fr_auto]">
              <input value={item.logo || ""} onChange={(event) => updateRow(index, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Logo URL" />
              <input value={item.label || ""} onChange={(event) => updateRow(index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Method name" />
              <input value={item.totalReserved ?? 0} onChange={(event) => updateRow(index, "totalReserved", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Reserved amount" />
              <input value={item.currency || "BDT"} onChange={(event) => updateRow(index, "currency", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Currency" />
              <button type="button" onClick={() => removeRow(index)} className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                <Trash2 size={13} /> Remove
              </button>
            </div>
          ))}
        </div>

        <ReserveMethodsTable items={board || []} />
      </div>
    </DashboardLayout>
  );
}



