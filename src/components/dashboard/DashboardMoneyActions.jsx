"use client";

import Image from "next/image";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, ChevronDown, Copy, ImagePlus, LoaderCircle } from "lucide-react";
import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import ExchangeLogo from "@/components/exchange/ExchangeLogo";
import VisualOptionPicker from "@/components/exchange/VisualOptionPicker";

async function createExchange(payload) {
  const res = await fetch("/api/exchange/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to create request.");
  }
  return data;
}

async function uploadProof(file) {
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch("/api/upload/image", {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to upload image.");
  }
  return data;
}

function amountLabel(value, currency = "BDT") {
  return `${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })} ${currency}`;
}

function mapGatewayOptions(categories = []) {
  return categories.flatMap((category) =>
    (category.platforms || []).map((item) => ({
      id: item.id,
      name: item.name,
      logo: item.logo,
      sourceType: category.id,
      region: item.region,
      badge: item.badge,
      kind: "gateway",
    }))
  );
}

function mapLocalOptions(methods = []) {
  return methods
    .filter((item) => item.type === "Mobile Banking" || item.type === "Bank" || item.type === "Wallet")
    .map((item) => ({
      id: item.id,
      name: item.label,
      label: item.label,
      logo: item.logo,
      sourceType: item.type,
      region: item.eta,
      accountName: item.accountName,
      accountNumber: item.accountNumber,
      type: item.type,
      note: item.note,
      badge: item.type,
      kind: "method",
    }));
}

function SelectField({ label, value, onChange, options = [] }) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">{label}</label>
      <div className="relative mt-2">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition focus:border-blue-500"
        >
          {options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}

export default function DashboardMoneyActions({ forcedFlow = "all" }) {
  const { data } = useUserDashboardQuery();
  const queryClient = useQueryClient();
  const navItems = getUserDashboardNavItems();
  const categories = useMemo(() => data?.exchangeConfig?.categories ?? [], [data?.exchangeConfig?.categories]);
  const methods = useMemo(() => data?.exchangeConfig?.payoutMethods ?? [], [data?.exchangeConfig?.payoutMethods]);
  const gatewayOptions = useMemo(() => mapGatewayOptions(categories), [categories]);
  const localOptions = useMemo(() => mapLocalOptions(methods), [methods]);

  const [categoryMode, setCategoryMode] = useState("betting");
  const [combinedAction, setCombinedAction] = useState("deposit");
  const [sendOptionId, setSendOptionId] = useState("");
  const [receiveOptionId, setReceiveOptionId] = useState("");
  const [amount, setAmount] = useState("1000");
  const [step, setStep] = useState(1);
  const [paymentNumber, setPaymentNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [note, setNote] = useState("");
  const [proofName, setProofName] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [proofDisplayUrl, setProofDisplayUrl] = useState("");

  const isAllFlow = forcedFlow === "all";
  const isDepositFlow = forcedFlow === "deposit";
  const flowMode = isAllFlow ? combinedAction : isDepositFlow ? "deposit" : "withdraw";
  const isBetting = categoryMode === "betting";
  const bettingAction = flowMode;
  const cryptoAction = flowMode === "deposit" ? "buy" : "sell";
  const isBettingDeposit = isBetting && bettingAction === "deposit";
  const isCryptoBuy = !isBetting && cryptoAction === "buy";

  const bettingOptions = gatewayOptions.filter((item) => item.sourceType === "betting");
  const cryptoOptions = gatewayOptions.filter((item) => item.sourceType === "crypto");
  const sendOptions = isBetting ? (isBettingDeposit ? localOptions : bettingOptions) : isCryptoBuy ? localOptions : cryptoOptions;
  const receiveOptions = isBetting ? (isBettingDeposit ? bettingOptions : localOptions) : isCryptoBuy ? cryptoOptions : localOptions;
  const selectedSend = sendOptions.find((item) => item.id === sendOptionId) || sendOptions[0];
  const selectedReceive = receiveOptions.find((item) => item.id === receiveOptionId) || receiveOptions[0];
  const adminPaymentOption = (isBettingDeposit || isCryptoBuy)
    ? localOptions.find((item) => item.id === selectedSend?.id) || localOptions[0]
    : localOptions.find((item) => item.id === selectedReceive?.id) || localOptions[0];

  const savedNumbers = [
    data?.user?.bkashNumber ? { label: "Saved bKash", value: data.user.bkashNumber } : null,
    data?.user?.nagadNumber ? { label: "Saved Nagad", value: data.user.nagadNumber } : null,
  ].filter(Boolean);

  const activeRate = data?.todayRates?.[0];
  const rateRules = data?.exchangeConfig?.rateRules || {};
  const bettingRules = rateRules.betting || {};
  const cryptoRules = rateRules.crypto || {};
  const numericAmount = Number(amount || 0);
  const rateValue = isBetting
    ? Number(isBettingDeposit ? bettingRules.depositRate ?? 1 : bettingRules.withdrawRate ?? 1)
    : Number(isCryptoBuy ? cryptoRules.buyRate ?? activeRate?.rate ?? 120.9 : cryptoRules.sellRate ?? activeRate?.rate ?? 120.9);
  const feePercent = isBetting
    ? Number(isBettingDeposit ? bettingRules.depositFee ?? 2.5 : bettingRules.withdrawFee ?? 1.5)
    : Number(isCryptoBuy ? cryptoRules.buyFee ?? activeRate?.fee ?? 1.2 : cryptoRules.sellFee ?? activeRate?.fee ?? 1.2);
  const receiveCurrency = isBetting ? (isBettingDeposit ? "BDT Balance" : "BDT") : "BDT";
  const amountCurrency = isBetting ? "BDT" : "USD";
  const grossReceive = numericAmount * rateValue;
  const feeAmount = grossReceive * (feePercent / 100);
  const finalReceive = grossReceive - feeAmount;
  const modeLabel = isBetting ? (isBettingDeposit ? "Betting Deposit" : "Betting Withdraw") : isCryptoBuy ? "Crypto Buy" : "Crypto Sell";
  const sendLabel = isBetting ? (isBettingDeposit ? "Pay With" : "Withdraw From") : isCryptoBuy ? "Pay With" : "Send";
  const receiveLabel = isBetting ? (isBettingDeposit ? "Add To" : "Receive In") : isCryptoBuy ? "Receive In" : "Receive";

  const uploadMutation = useMutation({
    mutationFn: uploadProof,
    onSuccess: (result) => {
      setProofName(result.title || "Uploaded proof");
      setProofUrl(result.url || "");
      setProofDisplayUrl(result.displayUrl || result.url || "");
    },
  });

  const mutation = useMutation({
    mutationFn: createExchange,
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await Swal.fire({ title: "Submitted", html: `Reference ID: <b>${response.referenceId}</b>`, icon: "success", confirmButtonText: "Ok" });
      setStep(1);
      setPaymentNumber("");
      setTransactionId("");
      setWalletAddress("");
      setNote("");
      setProofName("");
      setProofUrl("");
      setProofDisplayUrl("");
    },
  });

  const handleCopy = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      await Swal.fire({ title: "Copied", text: value, icon: "success", timer: 1200, showConfirmButton: false });
    } catch {
      await Swal.fire({ title: "Copy failed", text: "Please copy manually.", icon: "error" });
    }
  };

  const handleStart = async () => {
    if (!selectedSend || !selectedReceive || !numericAmount) {
      await Swal.fire({ title: "Missing information", text: "Select send, receive, and amount.", icon: "warning" });
      return;
    }
    setStep(2);
  };

  const handleProofChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5_000_000) {
      await Swal.fire({ title: "Image too large", text: "Use an image under 5MB.", icon: "warning" });
      return;
    }
    setProofName(file.name);
    uploadMutation.mutate(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedSend || !selectedReceive || !adminPaymentOption) return;
    mutation.mutate({
      category: categoryMode,
      direction: isBetting ? bettingAction : cryptoAction,
      platform: selectedReceive?.name || selectedSend?.name,
      from: selectedSend.name,
      to: selectedReceive.name,
      sendOptionId: selectedSend.id,
      receiveOptionId: selectedReceive.id,
      localMethod: adminPaymentOption?.name || selectedReceive.name,
      payoutAccountType: adminPaymentOption.type,
      payoutNumber: paymentNumber,
      transactionId,
      walletAddress,
      account: walletAddress,
      amount: numericAmount,
      currency: amountCurrency,
      rate: rateValue,
      fee: feePercent,
      receive: Number(finalReceive.toFixed(2)),
      note,
      screenshotUrl: proofUrl,
      adminAccountSnapshot: adminPaymentOption,
    });
  };

  return (
    <DashboardLayout
      role="user"
      title={isAllFlow ? "Exchange" : isDepositFlow ? "Deposit" : "Withdraw"}
      subtitle={isAllFlow ? "Combined Deposit And Withdraw Page" : isDepositFlow ? "Betting Deposit & Crypto Buy" : "Betting Withdraw & Crypto Sell"}
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "Deposit", href: "/dashboard/deposit", variant: isDepositFlow ? "primary" : undefined },
        { label: "Withdraw", href: "/dashboard/withdraw", variant: !isAllFlow && !isDepositFlow ? "primary" : undefined },
        { label: "Send Money", href: "/dashboard/send-money" },
        { label: "Exchange", href: "/dashboard/exchange", variant: isAllFlow ? "primary" : undefined },
      ]}
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.35fr_0.85fr] fade-up">
        <div className="space-y-5">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SelectField
                label={isAllFlow ? "Category" : isDepositFlow ? "Deposit Type" : "Withdraw Type"}
                value={categoryMode}
                onChange={(value) => {
                  setCategoryMode(value);
                  setSendOptionId("");
                  setReceiveOptionId("");
                  setStep(1);
                }}
                options={[
                  { value: "betting", label: "Betting" },
                  { value: "crypto", label: "Crypto" },
                ]}
              />
              {isAllFlow ? (
                <SelectField
                  label="Action"
                  value={combinedAction}
                  onChange={(value) => {
                    setCombinedAction(value);
                    setSendOptionId("");
                    setReceiveOptionId("");
                    setStep(1);
                  }}
                  options={[
                    { value: "deposit", label: "Deposit" },
                    { value: "withdraw", label: "Withdraw" },
                  ]}
                />
              ) : (
                <div className="rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">{modeLabel}</span>
                  <span className="ml-2">This page is dedicated to the selected action.</span>
                </div>
              )}
            </div>

            <div className="mt-4 rounded-[1.3rem] border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm text-slate-600">
              <span className="font-semibold text-slate-900">{modeLabel}</span>
              <span className="ml-2">Choose the correct path and continue with your order.</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_auto_1fr] xl:items-start">
              <VisualOptionPicker label={sendLabel} value={selectedSend?.id || ""} onChange={setSendOptionId} options={sendOptions} />
              <div className="flex justify-center py-1 xl:pt-16">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600 text-white">
                  <ArrowRightLeft size={18} />
                </div>
              </div>
              <VisualOptionPicker label={receiveLabel} value={selectedReceive?.id || ""} onChange={setReceiveOptionId} options={receiveOptions} />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Amount</label>
                <input value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" inputMode="decimal" placeholder="Enter amount" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Estimated Receive</label>
                <input value={amountLabel(finalReceive, receiveCurrency)} readOnly className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm" />
              </div>
            </div>

            <button type="button" onClick={handleStart} className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white">
              {isAllFlow ? "Start Action" : isDepositFlow ? "Start Deposit" : "Start Withdraw"}
            </button>
          </div>

          {step >= 2 ? (
            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Order details</p>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">Confirm your request</h3>
                </div>
                <div className="flex items-center gap-3">
                  <ExchangeLogo src={selectedSend?.logo} alt={selectedSend?.name} size="md" />
                  <ArrowRightLeft size={16} className="text-slate-400" />
                  <ExchangeLogo src={selectedReceive?.logo} alt={selectedReceive?.name} size="md" />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">{sendLabel}</p><p className="mt-1 font-semibold text-slate-900">{selectedSend?.name}</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">{receiveLabel}</p><p className="mt-1 font-semibold text-slate-900">{selectedReceive?.name}</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">Rate</p><p className="mt-1 font-semibold text-slate-900">{amountLabel(rateValue, amountCurrency)}</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-400">Fee</p><p className="mt-1 font-semibold text-slate-900">{feePercent}%</p></div>
              </div>

              <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <ExchangeLogo src={adminPaymentOption?.logo} alt={adminPaymentOption?.label} size="lg" />
                    <div>
                      <p className="font-semibold text-slate-900">{adminPaymentOption?.label}</p>
                      <p className="text-sm text-slate-500">{adminPaymentOption?.accountName}</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => handleCopy(adminPaymentOption?.accountNumber || "")} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700">
                    <Copy size={15} /> Copy
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-white p-4"><p className="text-xs text-slate-400">Payment number</p><p className="mt-1 break-all text-lg font-bold text-slate-900">{adminPaymentOption?.accountNumber}</p></div>
                  <div className="rounded-2xl bg-white p-4"><p className="text-xs text-slate-400">You need to send</p><p className="mt-1 text-lg font-bold text-slate-900">{amountLabel(numericAmount, amountCurrency)}</p></div>
                </div>
              </div>
            </div>
          ) : null}

          {step >= 2 ? (
            <form onSubmit={handleSubmit} className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Submit information</p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Your number / payment info</label>
                  <input value={paymentNumber} onChange={(event) => setPaymentNumber(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="01XXXXXXXXX / account" />
                  {savedNumbers.length ? (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {savedNumbers.map((item) => (
                        <button key={item.label} type="button" onClick={() => setPaymentNumber(item.value)} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                          {item.label}: {item.value}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Transaction ID</label>
                  <input value={transactionId} onChange={(event) => setTransactionId(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Transaction ID" />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Wallet / account details</label>
                  <input value={walletAddress} onChange={(event) => setWalletAddress(event.target.value)} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Wallet address or betting account details" />
                </div>
              </div>

              <div className="mt-5">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Screenshot</label>
                <label className="mt-2 flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    {uploadMutation.isPending ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={16} />}
                    {uploadMutation.isPending ? "Uploading screenshot..." : proofName || "Upload screenshot"}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">IMGBB</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleProofChange} />
                </label>
                {proofDisplayUrl ? (
                  <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                    <div className="relative h-44 w-full overflow-hidden rounded-xl">
                      <Image src={proofDisplayUrl} alt="Uploaded screenshot proof" fill unoptimized className="object-cover" />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="mt-5">
                <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">Comment</label>
                <textarea value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" placeholder="Optional note" />
              </div>

              <button disabled={mutation.isPending || uploadMutation.isPending} className="mt-5 w-full rounded-2xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
                {mutation.isPending ? "Submitting..." : isAllFlow ? "Submit Request" : isDepositFlow ? "Submit Deposit" : "Submit Withdraw"}
              </button>
            </form>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h3 className="text-lg font-bold text-slate-900">Summary</h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Type</span><span className="font-semibold text-right text-slate-900">{isBetting ? "Betting" : "Crypto"}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Action</span><span className="font-semibold text-right text-slate-900">{modeLabel}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Send</span><span className="font-semibold text-right text-slate-900">{selectedSend?.name || "-"}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-slate-500">Receive</span><span className="font-semibold text-right text-slate-900">{selectedReceive?.name || "-"}</span></div>
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-slate-950 p-5 text-white">
              <p className="text-xs text-slate-400">Estimated receive</p>
              <p className="mt-2 text-3xl font-black">{amountLabel(finalReceive, receiveCurrency)}</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
