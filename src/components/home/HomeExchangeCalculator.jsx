"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowRightLeft, BadgePercent, ShieldCheck, Sparkles } from "lucide-react";
import ExchangeLogo from "@/components/exchange/ExchangeLogo";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";

const modeButtons = [
  { id: "deposit", label: "Deposit" },
  { id: "withdraw", label: "Withdraw" },
  { id: "exchange", label: "Exchange" },
];

function formatAmount(value) {
  return Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function mapGatewayItems(items = []) {
  return items.map((item) => ({
    id: item.id,
    label: item.label,
    logo: item.logo,
    buy: Number(item.buy || 0),
    sell: Number(item.sell || 0),
    kind: "gateway",
  }));
}

function mapBettingItems(items = []) {
  return items.map((item) => ({
    id: item.id,
    label: item.name,
    logo: item.logo,
    badge: item.badge || item.region || "Betting",
    kind: "betting",
  }));
}

function mapLocalItems(items = []) {
  return items
    .filter((item) => item.type === "Mobile Banking" || item.type === "Bank")
    .map((item) => ({
      id: item.id,
      label: item.label,
      logo: item.logo,
      kind: "local",
    }));
}

function OptionGrid({ label, options = [], value, onChange }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {options.map((item) => {
          const isActive = item.id === value;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={
                isActive
                  ? "rounded-[1.4rem] border border-[#df1620] bg-rose-50 px-3 py-3 text-left shadow-[0_12px_30px_rgba(223,22,32,0.12)]"
                  : "rounded-[1.4rem] border border-slate-200 bg-white px-3 py-3 text-left hover:border-rose-200 hover:bg-rose-50/50"
              }
            >
              <div className="flex items-center gap-3">
                <ExchangeLogo src={item.logo} alt={item.label} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500">{item.badge || (item.kind === "local" ? "Local" : "Live")}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function HomeExchangeCalculator({
  content,
  payoutMethods,
  exchangeCategories,
  gatewayBoard,
  exchangeRules,
}) {
  const settingsContent = content || DEFAULT_DASHBOARD_SETTINGS.content;
  const rules = exchangeRules || DEFAULT_DASHBOARD_SETTINGS.exchangeRules;
  const localItems = useMemo(() => mapLocalItems(payoutMethods || DEFAULT_DASHBOARD_SETTINGS.payoutMethods), [payoutMethods]);
  const bettingItems = useMemo(() => {
    const source = (exchangeCategories || DEFAULT_DASHBOARD_SETTINGS.exchangeCategories).find((item) => item.id === "betting")?.platforms || [];
    return mapBettingItems(source);
  }, [exchangeCategories]);
  const gatewayItems = useMemo(() => mapGatewayItems(gatewayBoard || DEFAULT_DASHBOARD_SETTINGS.gatewayBoard), [gatewayBoard]);

  const [mode, setMode] = useState("deposit");
  const [amount, setAmount] = useState("1000");
  const [selectedSendId, setSelectedSendId] = useState("");
  const [selectedReceiveId, setSelectedReceiveId] = useState("");

  const optionsByMode = useMemo(
    () => ({
      deposit: {
        send: localItems,
        receive: bettingItems,
      },
      withdraw: {
        send: bettingItems,
        receive: localItems,
      },
      exchange: {
        send: gatewayItems,
        receive: localItems,
      },
    }),
    [bettingItems, gatewayItems, localItems]
  );

  const activeOptions = useMemo(() => optionsByMode[mode] || { send: [], receive: [] }, [mode, optionsByMode]);

  const selectedSend = activeOptions.send.find((item) => item.id === selectedSendId) || activeOptions.send[0];
  const selectedReceive = activeOptions.receive.find((item) => item.id === selectedReceiveId) || activeOptions.receive[0];
  const numericAmount = Number(amount) || 0;

  const summary = useMemo(() => {
    if (mode === "deposit") {
      const rate = Number(rules?.betting?.depositRate ?? 1);
      const bonusPercent = Number(rules?.betting?.depositFee ?? 2.5);
      const baseAmount = numericAmount * rate;
      const bonusAmount = baseAmount * (bonusPercent / 100);
      return {
        sendLabel: "Pay With",
        receiveLabel: "Deposit To",
        title: "Betting Deposit Bonus",
        rateLabel: `${rate.toFixed(2)}x`,
        bonusPercent,
        bonusAmount,
        finalAmount: baseAmount + bonusAmount,
        resultSuffix: "BDT Balance",
        actionHref: "/dashboard/deposit",
        actionText: "Start Deposit",
      };
    }

    if (mode === "withdraw") {
      const rate = Number(rules?.betting?.withdrawRate ?? 1);
      const bonusPercent = Number(rules?.betting?.withdrawFee ?? 1.5);
      const baseAmount = numericAmount * rate;
      const bonusAmount = baseAmount * (bonusPercent / 100);
      return {
        sendLabel: "Withdraw From",
        receiveLabel: "Receive In",
        title: "Withdraw Bonus Preview",
        rateLabel: `${rate.toFixed(2)}x`,
        bonusPercent,
        bonusAmount,
        finalAmount: baseAmount + bonusAmount,
        resultSuffix: "BDT",
        actionHref: "/dashboard/withdraw",
        actionText: "Start Withdraw",
      };
    }

    const sellRate = Number(selectedSend?.sell || rules?.crypto?.sellRate || 120.9);
    const buyRate = Number(selectedSend?.buy || rules?.crypto?.buyRate || 120.9);
    const finalAmount = numericAmount * sellRate;
    return {
      sendLabel: "Send",
      receiveLabel: "Receive",
      title: "Gateway Exchange Preview",
      rateLabel: `Buy ${buyRate.toFixed(2)} | Sell ${sellRate.toFixed(2)}`,
      bonusPercent: 0,
      bonusAmount: 0,
      finalAmount,
      resultSuffix: "BDT",
      actionHref: "/dashboard/exchange",
      actionText: "Start Exchange",
    };
  }, [mode, numericAmount, rules, selectedSend]);

  return (
    <div className="rounded-[2rem] border border-white/80 bg-white/85 p-5 shadow-[0_24px_70px_rgba(15,23,42,0.12)] backdrop-blur md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-slate-400">Smart Calculator</p>
          <h3 className="mt-2 text-xl font-black text-slate-950 md:text-2xl">
            {settingsContent?.calculatorTitle || "Exchange Calculator"}
          </h3>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
          <ShieldCheck size={14} />
          Admin controlled bonus
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-[1.4rem] bg-slate-100 p-1.5">
        {modeButtons.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              const nextOptions = optionsByMode[item.id] || { send: [], receive: [] };
              setMode(item.id);
              setSelectedSendId(nextOptions.send[0]?.id || "");
              setSelectedReceiveId(nextOptions.receive[0]?.id || "");
            }}
            className={
              mode === item.id
                ? "rounded-[1rem] bg-[#df1620] px-3 py-3 text-sm font-bold text-white shadow-[0_12px_28px_rgba(223,22,32,0.24)]"
                : "rounded-[1rem] px-3 py-3 text-sm font-bold text-slate-600"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-5">
        <OptionGrid label={summary.sendLabel} options={activeOptions.send} value={selectedSend?.id || ""} onChange={setSelectedSendId} />

        <div className="flex justify-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#df1620] text-white shadow-[0_12px_26px_rgba(223,22,32,0.24)]">
            <ArrowRightLeft size={18} />
          </div>
        </div>

        <OptionGrid label={summary.receiveLabel} options={activeOptions.receive} value={selectedReceive?.id || ""} onChange={setSelectedReceiveId} />

        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
          <label className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">Amount</label>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="w-full bg-transparent text-3xl font-black text-slate-950 outline-none"
            />
            <span className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-500 shadow-sm">
              {mode === "exchange" ? "USD" : "BDT"}
            </span>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-[1.4rem] border border-rose-100 bg-rose-50/80 p-4">
            <div className="flex items-center gap-2 text-[#df1620]">
              <Sparkles size={15} />
              <p className="text-[11px] font-bold uppercase tracking-[0.22em]">{summary.title}</p>
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-700">Rate: {summary.rateLabel}</p>
            <p className="mt-1 text-sm text-slate-600">
              {summary.bonusPercent > 0 ? `Bonus: ${summary.bonusPercent.toFixed(2)}%` : "Live gateway conversion"}
            </p>
          </div>

          <div className="rounded-[1.4rem] border border-slate-200 bg-slate-900 p-4 text-white">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/70">Estimated Receive</p>
            <p className="mt-3 text-3xl font-black">{formatAmount(summary.finalAmount)}</p>
            <p className="mt-1 text-sm text-white/70">{summary.resultSuffix}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border border-slate-200 bg-white p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
              {summary.bonusPercent > 0 ? "Bonus amount" : "Selected route"}
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">
              {summary.bonusPercent > 0
                ? `${formatAmount(summary.bonusAmount)} ${summary.resultSuffix}`
                : `${selectedSend?.label || "Gateway"} to ${selectedReceive?.label || "Wallet"}`}
            </p>
          </div>

          <Link
            href={summary.actionHref}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#df1620] px-6 py-3 text-sm font-bold text-white shadow-[0_16px_36px_rgba(223,22,32,0.22)]"
          >
            {summary.actionText}
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Selected by admin homepage rules</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#df1620]">
            <BadgePercent size={14} />
            Bonus & live rate synced
          </span>
        </div>
      </div>
    </div>
  );
}
