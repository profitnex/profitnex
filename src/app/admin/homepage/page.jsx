"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useMemo, useState } from "react";
import { BadgePercent, FileClock, Home, MessageSquare, Plus, Save, Settings, Trash2, TrendingUp, Users, Wallet } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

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
    throw new Error(data?.error || "Failed to save settings");
  }
  return data;
}

function clone(value, fallback) {
  return JSON.parse(JSON.stringify(value ?? fallback));
}

function createSupportLink() {
  return { label: "", value: "", href: "" };
}

function createProcessStep() {
  return "";
}

function createLivePost() {
  return "";
}

function createPayoutMethod() {
  return {
    id: `method-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    type: "Mobile Banking",
    eta: "5-15 min",
    logo: "",
    accountName: "",
    accountNumber: "",
    note: "",
  };
}

function createPlatform() {
  return {
    id: `platform-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: "",
    badge: "",
    region: "",
    logo: "",
  };
}

function createCategory() {
  return {
    id: `category-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    defaultSelected: false,
    platforms: [createPlatform()],
  };
}

function createReserveItem() {
  return {
    id: `reserve-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    logo: "",
    totalReserved: "0",
    currency: "BDT",
  };
}

function createGatewayItem() {
  return {
    id: `gateway-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: "",
    logo: "",
    buy: "0",
    sell: "0",
  };
}

function makeForm(payload = {}) {
  const livePosts = clone(
    payload.content?.livePosts?.length ? payload.content.livePosts : payload.content?.tickerText ? [payload.content.tickerText] : [],
    []
  );

  return {
    welcomePrefix: payload.content?.welcomePrefix || "",
    verifiedMessage: payload.content?.verifiedMessage || "",
    sponsorTitle: payload.content?.sponsorTitle || "",
    tickerText: payload.content?.tickerText || "",
    livePosts,
    sponsorDescription: payload.content?.sponsorDescription || "",
    introTitle: payload.content?.introTitle || "",
    introDescription: payload.content?.introDescription || "",
    promoTitle: payload.content?.promoTitle || "",
    promoImage: payload.content?.promoImage || "",
    calculatorTitle: payload.content?.calculatorTitle || "",
    bettingDepositRate: String(payload.exchangeRules?.betting?.depositRate ?? 1),
    bettingDepositFee: String(payload.exchangeRules?.betting?.depositFee ?? 2.5),
    bettingWithdrawRate: String(payload.exchangeRules?.betting?.withdrawRate ?? 1),
    bettingWithdrawFee: String(payload.exchangeRules?.betting?.withdrawFee ?? 1.5),
    cryptoBuyRate: String(payload.exchangeRules?.crypto?.buyRate ?? 120.9),
    cryptoBuyFee: String(payload.exchangeRules?.crypto?.buyFee ?? 1.2),
    cryptoSellRate: String(payload.exchangeRules?.crypto?.sellRate ?? 120.9),
    cryptoSellFee: String(payload.exchangeRules?.crypto?.sellFee ?? 1.2),
    supportLinks: clone(payload.supportLinks, []),
    payoutMethods: clone(payload.payoutMethods, []),
    exchangeCategories: clone(payload.exchangeCategories, []),
    processSteps: clone(payload.processSteps, []),
    reserveBoard: clone(payload.reserveBoard, []),
    gatewayBoard: clone(payload.gatewayBoard, []),
  };
}

function SectionTitle({ title, description }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}

export default function AdminHomepagePage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [draftForm, setDraftForm] = useState(null);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["dashboard-settings"],
    queryFn: fetchSettings,
  });

  const form = useMemo(() => draftForm || (data?.item?.payload ? makeForm(data.item.payload) : null), [draftForm, data]);

  const mutation = useMutation({
    mutationFn: saveSettings,
    onSuccess: () => {
      setDraftForm(null);
      queryClient.invalidateQueries({ queryKey: ["dashboard-settings"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "admin"] });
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
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const updateField = (key, value) => setDraftForm((current) => ({ ...(current || form || {}), [key]: value }));

  const updateListItem = (key, index, field, value) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next[key][index] = { ...next[key][index], [field]: value };
      return next;
    });
  };

  const addListItem = (key, factory) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next[key] = [...(next[key] || []), factory()];
      return next;
    });
  };

  const removeListItem = (key, index) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next[key] = (next[key] || []).filter((_, itemIndex) => itemIndex !== index);
      return next;
    });
  };

  const updateProcessStep = (index, value) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next.processSteps[index] = value;
      return next;
    });
  };

  const updateCategoryField = (categoryIndex, field, value) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next.exchangeCategories[categoryIndex] = { ...next.exchangeCategories[categoryIndex], [field]: value };
      return next;
    });
  };

  const updatePlatformField = (categoryIndex, platformIndex, field, value) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      const category = next.exchangeCategories[categoryIndex];
      category.platforms[platformIndex] = { ...category.platforms[platformIndex], [field]: value };
      return next;
    });
  };

  const addPlatform = (categoryIndex) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next.exchangeCategories[categoryIndex].platforms.push(createPlatform());
      return next;
    });
  };

  const removePlatform = (categoryIndex, platformIndex) => {
    setDraftForm((current) => {
      const next = clone(current || form || {}, {});
      next.exchangeCategories[categoryIndex].platforms = next.exchangeCategories[categoryIndex].platforms.filter((_, index) => index !== platformIndex);
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form) return;

    mutation.mutate({
      content: {
        welcomePrefix: form.welcomePrefix,
        verifiedMessage: form.verifiedMessage,
        sponsorTitle: form.sponsorTitle,
        tickerText: (form.livePosts || []).filter(Boolean).join(" | "),
        livePosts: (form.livePosts || []).map((item) => String(item || "").trim()).filter(Boolean),
        sponsorDescription: form.sponsorDescription,
        introTitle: form.introTitle,
        introDescription: form.introDescription,
        promoTitle: form.promoTitle,
        promoImage: form.promoImage,
        calculatorTitle: form.calculatorTitle,
      },
      exchangeRules: {
        betting: {
          depositRate: Number(form.bettingDepositRate || 1),
          depositFee: Number(form.bettingDepositFee || 0),
          withdrawRate: Number(form.bettingWithdrawRate || 1),
          withdrawFee: Number(form.bettingWithdrawFee || 0),
        },
        crypto: {
          buyRate: Number(form.cryptoBuyRate || 0),
          buyFee: Number(form.cryptoBuyFee || 0),
          sellRate: Number(form.cryptoSellRate || 0),
          sellFee: Number(form.cryptoSellFee || 0),
        },
      },
      supportLinks: (form.supportLinks || []).map((item) => ({
        label: item.label || "",
        value: item.value || "",
        href: item.href || "",
      })),
      payoutMethods: (form.payoutMethods || []).map((item) => ({
        ...item,
        label: item.label || "",
        type: item.type || "Mobile Banking",
        eta: item.eta || "",
        logo: item.logo || "",
        accountName: item.accountName || "",
        accountNumber: item.accountNumber || "",
        note: item.note || "",
      })),
      exchangeCategories: (form.exchangeCategories || []).map((category) => ({
        ...category,
        label: category.label || "",
        defaultSelected: Boolean(category.defaultSelected),
        platforms: (category.platforms || []).map((platform) => ({
          ...platform,
          name: platform.name || "",
          badge: platform.badge || "",
          region: platform.region || "",
          logo: platform.logo || "",
        })),
      })),
      processSteps: (form.processSteps || []).map((item) => String(item || "")),
      reserveBoard: (form.reserveBoard || []).map((item) => ({
        ...item,
        label: item.label || "",
        logo: item.logo || "",
        totalReserved: Number(item.totalReserved || 0),
        currency: item.currency || "BDT",
      })),
      gatewayBoard: (form.gatewayBoard || []).map((item) => ({
        ...item,
        label: item.label || "",
        logo: item.logo || "",
        buy: Number(item.buy || 0),
        sell: Number(item.sell || 0),
      })),
    });
  };

  return (
    <DashboardLayout
      role="admin"
      title="User Dashboard Control"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      actions={[
        { label: "Save Settings", href: "/admin/homepage", variant: "primary" },
        { label: "Preview Home", href: "/" },
      ]}
    >
      <form onSubmit={handleSubmit} className="space-y-6 fade-up">
        {isError ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{error?.message || "Unable to load settings."}</div> : null}
        {(mutation.error?.message) ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">{mutation.error.message}</div> : null}

        {isLoading || !form ? (
          <div className="rounded-3xl bg-white p-8 shadow-sm premium-card">
            <div className="h-24 animate-pulse rounded-2xl bg-slate-100"></div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
                <SectionTitle title="Hero And Homepage Content" description="Dashboard header, live post ticker, and homepage promo section are controlled here." />
                {[
                  ["welcomePrefix", "Welcome Prefix"],
                  ["verifiedMessage", "Verified Message"],
                  ["sponsorTitle", "Sponsor Title"],
                  ["introTitle", "Intro Title"],
                  ["promoTitle", "Promo Title"],
                  ["promoImage", "Promo Image URL"],
                  ["calculatorTitle", "Calculator Title"],
                ].map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</label>
                    <input value={form[key]} onChange={(event) => updateField(key, event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                  </div>
                ))}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Live Posts</label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftForm((current) => ({
                          ...(current || form || {}),
                          livePosts: [...(current?.livePosts || form?.livePosts || []), createLivePost()],
                        }))
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                    >
                      <Plus size={14} /> Add News
                    </button>
                  </div>
                  {(form.livePosts || []).length ? (
                    (form.livePosts || []).map((item, index) => (
                      <div key={`${index}-${item}`} className="flex items-start gap-3 rounded-2xl border border-slate-200 p-4">
                        <span className="mt-3 text-sm font-bold text-slate-400">{index + 1}</span>
                        <textarea
                          value={item || ""}
                          onChange={(event) => {
                            const nextPosts = [...(form.livePosts || [])];
                            nextPosts[index] = event.target.value;
                            updateField("livePosts", nextPosts);
                          }}
                          className="min-h-24 flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                          placeholder="Write one live post"
                        />
                        <button
                          type="button"
                          onClick={() => updateField("livePosts", (form.livePosts || []).filter((_, itemIndex) => itemIndex !== index))}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">
                      No live post yet. Click `Add News` to create one.
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Sponsor Description</label>
                  <textarea value={form.sponsorDescription} onChange={(event) => updateField("sponsorDescription", event.target.value)} className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Intro Description</label>
                  <textarea value={form.introDescription} onChange={(event) => updateField("introDescription", event.target.value)} className="mt-2 min-h-28 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                </div>
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
                <SectionTitle title="Exchange Rule Control" description="Betting deposit and withdraw rates plus crypto buy and sell charges are controlled here." />
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ["bettingDepositRate", "Betting Deposit Rate"],
                    ["bettingDepositFee", "Betting Deposit Fee %"],
                    ["bettingWithdrawRate", "Betting Withdraw Rate"],
                    ["bettingWithdrawFee", "Betting Withdraw Fee %"],
                    ["cryptoBuyRate", "Crypto Buy Rate"],
                    ["cryptoBuyFee", "Crypto Buy Fee %"],
                    ["cryptoSellRate", "Crypto Sell Rate"],
                    ["cryptoSellFee", "Crypto Sell Fee %"],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</label>
                      <input value={form[key]} onChange={(event) => updateField(key, event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <SectionTitle title="Support Links" description="Shown on user dashboard and support page." />
                  <button type="button" onClick={() => addListItem("supportLinks", createSupportLink)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                    <Plus size={15} /> Add Link
                  </button>
                </div>
                {(form.supportLinks || []).map((item, index) => (
                  <div key={`${item.label}-${index}`} className="rounded-2xl border border-slate-200 p-4">
                    <div className="mb-3 flex justify-end">
                      <button type="button" onClick={() => removeListItem("supportLinks", index)} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <input value={item.label || ""} onChange={(event) => updateListItem("supportLinks", index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Label" />
                      <input value={item.value || ""} onChange={(event) => updateListItem("supportLinks", index, "value", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Display value" />
                      <input value={item.href || ""} onChange={(event) => updateListItem("supportLinks", index, "href", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Link" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <SectionTitle title="Process Steps" description="Used in exchange help and step section." />
                  <button type="button" onClick={() => setDraftForm((current) => ({ ...(current || form || {}), processSteps: [...(current?.processSteps || form?.processSteps || []), createProcessStep()] }))} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                    <Plus size={15} /> Add Step
                  </button>
                </div>
                {(form.processSteps || []).map((item, index) => (
                  <div key={`${index}-${item}`} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-4">
                    <span className="text-sm font-semibold text-slate-400">{index + 1}</span>
                    <input value={item || ""} onChange={(event) => updateProcessStep(index, event.target.value)} className="flex-1 rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Step text" />
                    <button type="button" onClick={() => removeListItem("processSteps", index)} className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
              <div className="flex items-center justify-between gap-3">
                <SectionTitle title="Payment Methods" description="These methods are used in exchange forms and reserve display." />
                <button type="button" onClick={() => addListItem("payoutMethods", createPayoutMethod)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                  <Plus size={15} /> Add Method
                </button>
              </div>
              <div className="space-y-4">
                {(form.payoutMethods || []).map((item, index) => (
                  <div key={item.id || index} className="rounded-2xl border border-slate-200 p-4">
                    <div className="mb-4 flex justify-end">
                      <button type="button" onClick={() => removeListItem("payoutMethods", index)} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                      <input value={item.id || ""} onChange={(event) => updateListItem("payoutMethods", index, "id", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Method id" />
                      <input value={item.label || ""} onChange={(event) => updateListItem("payoutMethods", index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Label" />
                      <select value={item.type || "Mobile Banking"} onChange={(event) => updateListItem("payoutMethods", index, "type", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm">
                        <option value="Mobile Banking">Mobile Banking</option>
                        <option value="Bank">Bank</option>
                        <option value="Wallet">Wallet</option>
                        <option value="Crypto">Crypto</option>
                      </select>
                      <input value={item.eta || ""} onChange={(event) => updateListItem("payoutMethods", index, "eta", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="ETA" />
                      <input value={item.logo || ""} onChange={(event) => updateListItem("payoutMethods", index, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Logo URL or /public path" />
                      <input value={item.accountName || ""} onChange={(event) => updateListItem("payoutMethods", index, "accountName", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Account name" />
                      <input value={item.accountNumber || ""} onChange={(event) => updateListItem("payoutMethods", index, "accountNumber", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm xl:col-span-2" placeholder="Account number / wallet address" />
                      <input value={item.note || ""} onChange={(event) => updateListItem("payoutMethods", index, "note", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm xl:col-span-3" placeholder="Admin note" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
              <div className="flex items-center justify-between gap-3">
                <SectionTitle title="Exchange Categories And Platforms" description="All betting and crypto platform data is controlled here." />
                <button type="button" onClick={() => addListItem("exchangeCategories", createCategory)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                  <Plus size={15} /> Add Category
                </button>
              </div>
              <div className="space-y-4">
                {(form.exchangeCategories || []).map((category, categoryIndex) => (
                  <div key={category.id || categoryIndex} className="rounded-2xl border border-slate-200 p-4">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-3">
                        <input value={category.id || ""} onChange={(event) => updateCategoryField(categoryIndex, "id", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Category id" />
                        <input value={category.label || ""} onChange={(event) => updateCategoryField(categoryIndex, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Category label" />
                        <label className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700">
                          <input type="checkbox" checked={Boolean(category.defaultSelected)} onChange={(event) => updateCategoryField(categoryIndex, "defaultSelected", event.target.checked)} />
                          Default selected
                        </label>
                      </div>
                      <button type="button" onClick={() => removeListItem("exchangeCategories", categoryIndex)} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="space-y-3 rounded-2xl bg-slate-50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">Platforms</p>
                        <button type="button" onClick={() => addPlatform(categoryIndex)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700">
                          <Plus size={13} /> Add Platform
                        </button>
                      </div>
                      {(category.platforms || []).map((platform, platformIndex) => (
                        <div key={platform.id || platformIndex} className="rounded-2xl border border-slate-200 bg-white p-4">
                          <div className="mb-3 flex justify-end">
                            <button type="button" onClick={() => removePlatform(categoryIndex, platformIndex)} className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
                            <input value={platform.id || ""} onChange={(event) => updatePlatformField(categoryIndex, platformIndex, "id", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Platform id" />
                            <input value={platform.name || ""} onChange={(event) => updatePlatformField(categoryIndex, platformIndex, "name", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Name" />
                            <input value={platform.badge || ""} onChange={(event) => updatePlatformField(categoryIndex, platformIndex, "badge", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Badge" />
                            <input value={platform.region || ""} onChange={(event) => updatePlatformField(categoryIndex, platformIndex, "region", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Region" />
                            <input value={platform.logo || ""} onChange={(event) => updatePlatformField(categoryIndex, platformIndex, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm xl:col-span-1" placeholder="Logo URL" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div id="reserve-board" className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
              <div className="flex items-center justify-between gap-3">
                <SectionTitle title="Reserve Table Control" description="This controls the reserve table shown on both admin and user dashboards." />
                <button type="button" onClick={() => addListItem("reserveBoard", createReserveItem)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                  <Plus size={15} /> Add Reserve Row
                </button>
              </div>
              <div className="space-y-3">
                {(form.reserveBoard || []).map((item, index) => (
                  <div key={item.id || index} className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 p-4 xl:grid-cols-[1fr_1.2fr_1fr_0.8fr_auto]">
                    <input value={item.logo || ""} onChange={(event) => updateListItem("reserveBoard", index, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Logo URL" />
                    <input value={item.label || ""} onChange={(event) => updateListItem("reserveBoard", index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Method name" />
                    <input value={item.totalReserved ?? ""} onChange={(event) => updateListItem("reserveBoard", index, "totalReserved", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Reserved amount" />
                    <input value={item.currency || "BDT"} onChange={(event) => updateListItem("reserveBoard", index, "currency", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Currency" />
                    <button type="button" onClick={() => removeListItem("reserveBoard", index)} className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div id="gateway-board" className="rounded-3xl bg-white p-6 shadow-sm premium-card space-y-4">
              <div className="flex items-center justify-between gap-3">
                <SectionTitle title="Gateway Rate Board Control" description="This controls the gateway rate table used across dashboard screens." />
                <button type="button" onClick={() => addListItem("gatewayBoard", createGatewayItem)} className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
                  <Plus size={15} /> Add Gateway Row
                </button>
              </div>
              <div className="space-y-3">
                {(form.gatewayBoard || []).map((item, index) => (
                  <div key={item.id || index} className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 p-4 xl:grid-cols-[1fr_1.2fr_0.8fr_0.8fr_auto]">
                    <input value={item.logo || ""} onChange={(event) => updateListItem("gatewayBoard", index, "logo", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Logo URL" />
                    <input value={item.label || ""} onChange={(event) => updateListItem("gatewayBoard", index, "label", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Gateway" />
                    <input value={item.buy ?? ""} onChange={(event) => updateListItem("gatewayBoard", index, "buy", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Buy" />
                    <input value={item.sell ?? ""} onChange={(event) => updateListItem("gatewayBoard", index, "sell", event.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Sell" />
                    <button type="button" onClick={() => removeListItem("gatewayBoard", index)} className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600">
                      <Trash2 size={13} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button disabled={mutation.isPending} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-70">
                <Save size={16} /> {mutation.isPending ? "Saving..." : "Save User Dashboard Settings"}
              </button>
            </div>
          </>
        )}
      </form>
    </DashboardLayout>
  );
}






