"use client";
import { useMemo, useState } from "react";
import { ArrowRightLeft, ArrowUpRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { useExchangeRatesQuery } from "@/components/exchange/useExchangeRatesQuery";

const internationalMethods = [
  { id: "skrill", label: "Skrill" },
  { id: "neteller", label: "Neteller" },
  { id: "moneygo", label: "MoneyGo" },
  { id: "icash", label: "Icash.one" },
  { id: "wise", label: "Wise" },
  { id: "payeer", label: "Payeer" },
  { id: "perfectmoney", label: "Perfect Money" },
];

const localMethods = [
  { id: "bkash", label: "bKash" },
  { id: "nagad", label: "Nagad" },
  { id: "rocket", label: "Rocket" },
  { id: "bank", label: "Bank Transfer" },
];

const DEFAULT_RATE = { rate: 117.0, fee: 2 };

const normalizeToken = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

export default function ExchangeForm() {
  const [fromMethod, setFromMethod] = useState(internationalMethods[0].id);
  const [toMethod, setToMethod] = useState(localMethods[0].id);
  const [amount, setAmount] = useState("100");
  const { data } = useExchangeRatesQuery();

  const rateByMethod = useMemo(() => {
    const items = data?.items || [];
    const map = {};
    items.forEach((item) => {
      const pair = String(item.pair || "");
      const [, quote] = pair.split("/");
      const quoteKey = normalizeToken(quote);
      if (!quoteKey) return;
      map[quoteKey] = {
        rate: Number(item.rate || 0),
        fee: Number(item.fee ?? DEFAULT_RATE.fee),
      };
    });
    return map;
  }, [data]);

  const selectedMethodKey = useMemo(() => {
    const selected = localMethods.find((item) => item.id === toMethod);
    return normalizeToken(selected?.label || toMethod);
  }, [toMethod]);

  const numericAmount = Number(amount) || 0;
  const selectedRate = rateByMethod[selectedMethodKey] || DEFAULT_RATE;
  const rate = Number(selectedRate.rate || 0);
  const receive = numericAmount * rate;
  const feePercent = Number(selectedRate.fee ?? DEFAULT_RATE.fee);
  const fee = receive * (feePercent / 100);
  const finalAmount = receive - fee;

  const fromLabel = useMemo(
    () => internationalMethods.find((item) => item.id === fromMethod)?.label || "",
    [fromMethod]
  );
  const toLabel = useMemo(
    () => localMethods.find((item) => item.id === toMethod)?.label || "",
    [toMethod]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-slate-400">Exchange Calculator</p>
          <h2 className="text-2xl font-black text-slate-900">Send money instantly</h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={14} className="text-emerald-500" />
          Protected by smart risk rules
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-100 premium-card">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">From</label>
              <select
                value={fromMethod}
                onChange={(event) => setFromMethod(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              >
                {internationalMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">To</label>
              <select
                value={toMethod}
                onChange={(event) => setToMethod(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              >
                {localMethods.map((method) => (
                  <option key={method.id} value={method.id}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Amount (USD)</label>
              <input
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
                placeholder="100"
                inputMode="decimal"
              />
              <p className="text-xs text-slate-400 mt-2">Min $10 | Max $5000</p>
            </div>

            <button className="w-full bg-slate-900 text-white font-semibold py-3 rounded-2xl flex items-center justify-center gap-2">
              <ArrowRightLeft size={16} /> Start Exchange
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-100 premium-card space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-700">Live Summary</p>
            <BadgeCheck size={18} className="text-emerald-500" />
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Send via</span>
              <span className="font-semibold text-slate-900">{fromLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Receive via</span>
              <span className="font-semibold text-slate-900">{toLabel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Exchange rate</span>
              <span className="font-semibold text-slate-900">{rate.toFixed(2)} BDT</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Fee ({feePercent.toFixed(2)}%)</span>
              <span className="font-semibold text-slate-900">{fee.toFixed(2)} BDT</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 text-white p-4">
            <p className="text-xs text-white/70">You will receive</p>
            <p className="text-2xl font-black">{finalAmount.toFixed(2)} BDT</p>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Avg. payout: 5-15 min</span>
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <ArrowUpRight size={14} /> High trust score
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
