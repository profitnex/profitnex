"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useMemo, useState } from "react";
import { BadgePercent, Home, ImagePlus, LoaderCircle, MessageSquare, Newspaper, Plus, Save, Settings, Trash2, TrendingUp, Users, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

async function fetchOffers() {
  const res = await fetch("/api/offers");
  if (!res.ok) {
    throw new Error("Failed to load offers");
  }
  return res.json();
}

async function createOffer(payload) {
  const res = await fetch("/api/offers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to create offer");
  }
  return data;
}

async function updateOffer({ id, ...payload }) {
  const res = await fetch(`/api/offers/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to update offer");
  }
  return data;
}

async function deleteOffer(id) {
  const res = await fetch(`/api/offers/${id}`, { method: "DELETE" });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to delete offer");
  }
  return data;
}

async function uploadImage(file) {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch("/api/upload/image", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Failed to upload image");
  }
  return data;
}

function createDraft() {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: "",
    description: "",
    badge: "",
    image: "",
    ctaLabel: "",
    ctaHref: "",
    status: "draft",
    order: 0,
    isDraft: true,
  };
}

export default function AdminOffersPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState([]);
  const [busyId, setBusyId] = useState("");

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["offers", "admin"],
    queryFn: fetchOffers,
  });

  const createMutation = useMutation({
    mutationFn: createOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      setBusyId("");
    },
    onError: () => setBusyId(""),
  });

  const updateMutation = useMutation({
    mutationFn: updateOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      setBusyId("");
    },
    onError: () => setBusyId(""),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOffer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["offers", "admin"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
      setBusyId("");
    },
    onError: () => setBusyId(""),
  });

  const uploadMutation = useMutation({
    mutationFn: uploadImage,
  });

  const offers = useMemo(() => [...(data?.items || []), ...drafts], [data, drafts]);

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

  const setOfferValue = (id, key, value) => {
    setDrafts((current) => {
      const existingDraft = current.find((item) => item.id === id);
      if (existingDraft) {
        return current.map((item) => (item.id === id ? { ...item, [key]: value } : item));
      }
      const source = data?.items?.find((item) => item.id === id);
      if (!source) return current;
      return [...current, { ...source, [key]: value, isDraft: false }];
    });
  };

  const getOffer = (id) => drafts.find((item) => item.id === id) || data?.items?.find((item) => item.id === id);

  const handleAdd = () => {
    setDrafts((current) => [...current, createDraft()]);
  };

  const handleSave = (id) => {
    const offer = getOffer(id);
    if (!offer) return;
    setBusyId(id);
    if (offer.isDraft) {
      createMutation.mutate(offer, {
        onSuccess: () => {
          setDrafts((current) => current.filter((item) => item.id !== id));
          setBusyId("");
          queryClient.invalidateQueries({ queryKey: ["offers", "admin"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
        },
      });
    } else {
      updateMutation.mutate(offer, {
        onSuccess: () => {
          setDrafts((current) => current.filter((item) => item.id !== id));
          setBusyId("");
          queryClient.invalidateQueries({ queryKey: ["offers", "admin"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
          queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
        },
      });
    }
  };

  const handleDelete = (id) => {
    const offer = getOffer(id);
    if (!offer) return;
    if (offer.isDraft) {
      setDrafts((current) => current.filter((item) => item.id !== id));
      return;
    }
    setBusyId(id);
    deleteMutation.mutate(id);
  };

  const handleUpload = async (id, file) => {
    if (!file) return;
    setBusyId(id);
    try {
      const result = await uploadMutation.mutateAsync(file);
      setOfferValue(id, "image", result.displayUrl || result.url || "");
    } finally {
      setBusyId("");
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Offers"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Add Offer", href: "/admin/blog", variant: "primary" },
        { label: "User Preview", href: "/dashboard/bonus" },
      ]}
    >
      <div className="space-y-6 fade-up">
        {isError ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{error?.message || "Unable to load offers."}</div> : null}
        {(createMutation.error?.message || updateMutation.error?.message || deleteMutation.error?.message) ? (
          <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {createMutation.error?.message || updateMutation.error?.message || deleteMutation.error?.message}
          </div>
        ) : null}

        <div className="rounded-3xl bg-white p-6 shadow-sm premium-card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Offer Overview Section</h2>
              <p className="text-xs text-slate-500">Full CRUD with status, ordering, image upload, and button controls.</p>
            </div>
            <button type="button" onClick={handleAdd} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
              <Plus size={15} /> Add Offer
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-3xl bg-white p-8 shadow-sm premium-card">
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100"></div>
          </div>
        ) : null}

        <div className="space-y-5">
          {offers.map((offer, index) => (
            <div key={offer.id} className="rounded-3xl bg-white p-6 shadow-sm premium-card">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Offer {index + 1}</p>
                  <h3 className="mt-1 text-lg font-bold text-slate-900">{offer.title || "Untitled Offer"}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => handleSave(offer.id)} disabled={busyId === offer.id} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-70">
                    {busyId === offer.id ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />} Save
                  </button>
                  <button type="button" onClick={() => handleDelete(offer.id)} disabled={busyId === offer.id} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-600 disabled:opacity-70">
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Title</label>
                    <input value={offer.title || ""} onChange={(event) => setOfferValue(offer.id, "title", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Badge</label>
                      <input value={offer.badge || ""} onChange={(event) => setOfferValue(offer.id, "badge", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Display Order</label>
                      <input value={offer.order ?? 0} onChange={(event) => setOfferValue(offer.id, "order", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" inputMode="numeric" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Description</label>
                    <textarea value={offer.description || ""} onChange={(event) => setOfferValue(offer.id, "description", event.target.value)} className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Status</label>
                      <select value={offer.status || "draft"} onChange={(event) => setOfferValue(offer.id, "status", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Button Label</label>
                      <input value={offer.ctaLabel || ""} onChange={(event) => setOfferValue(offer.id, "ctaLabel", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Button Link</label>
                    <input value={offer.ctaHref || ""} onChange={(event) => setOfferValue(offer.id, "ctaHref", event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="/dashboard/exchange" />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Image URL</label>
                    <div className="relative mt-2">
                      <input value={offer.image || ""} onChange={(event) => setOfferValue(offer.id, "image", event.target.value)} className="w-full rounded-2xl border border-slate-200 px-4 py-3 pr-10 text-sm" placeholder="https://..." />
                      <ImagePlus size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2"><ImagePlus size={16} /> Upload image</span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">IMGBB</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(event) => handleUpload(offer.id, event.target.files?.[0])} />
                  </label>
                  {offer.image ? <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 break-all">{offer.image}</div> : null}
                </div>
              </div>
            </div>
          ))}

          {!offers.length && !isLoading ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500 premium-card">
              <p className="text-lg font-semibold text-slate-900">No offers yet</p>
              <p className="mt-2 text-sm">Add the first offer and publish it to the dashboard.</p>
            </div>
          ) : null}
        </div>
      </div>
    </DashboardLayout>
  );
}


