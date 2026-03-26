"use client";

import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ShieldCheck,
  Sparkles,
  TimerReset,
  Wallet,
} from "lucide-react";
import HomeExchangeCalculator from "@/components/home/HomeExchangeCalculator";
import { usePublicHomeQuery } from "@/components/home/usePublicHomeQuery";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";
import ReserveMethodsTable from "@/components/exchange/ReserveMethodsTable";
import ExchangeHowItWorks from "@/components/exchange/ExchangeHowItWorks";
import ExchangeSecurity from "@/components/exchange/ExchangeSecurity";
import ExchangeSupport from "@/components/exchange/ExchangeSupport";
import RecentExchanges from "@/components/exchange/RecentExchanges";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";

const trustStats = [
  { label: "Processing", value: "5-15 min", icon: TimerReset },
  { label: "Support", value: "24/7 active", icon: ShieldCheck },
  { label: "Routes", value: "Local + gateway", icon: Wallet },
];

export default function ExchangePage() {
  const { data, isLoading, isError } = usePublicHomeQuery();
  const pageData = data || DEFAULT_DASHBOARD_SETTINGS;
  const content = pageData?.content || DEFAULT_DASHBOARD_SETTINGS.content;
  const payoutMethods = pageData?.payoutMethods || DEFAULT_DASHBOARD_SETTINGS.payoutMethods;
  const exchangeCategories = pageData?.exchangeCategories || DEFAULT_DASHBOARD_SETTINGS.exchangeCategories;
  const gatewayBoard = pageData?.gatewayBoard || DEFAULT_DASHBOARD_SETTINGS.gatewayBoard;
  const reserveBoard = pageData?.reserveBoard || DEFAULT_DASHBOARD_SETTINGS.reserveBoard;
  const exchangeRules = pageData?.exchangeRules || DEFAULT_DASHBOARD_SETTINGS.exchangeRules;

  const pageIntro =
    content?.sponsorDescription ||
    "Use one full-screen exchange page to compare routes, preview rates, and continue with the right flow for deposit, withdraw, or gateway exchange.";

  return (
    <main className="min-h-screen bg-white">
      <section className="relative overflow-hidden border-b border-rose-100">
        <div className="absolute left-0 top-0 h-80 w-80 rounded-full bg-[#df1620]/10 blur-3xl" />
        <div className="absolute right-0 top-20 h-96 w-96 rounded-full bg-rose-200/50 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid items-start gap-10 xl:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-100 bg-white/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-[#df1620] shadow-sm">
                <Sparkles size={14} />
                Full Exchange Desk
              </div>

              <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
                A complete <span className="text-[#df1620]">exchange page</span> that feels ready for real users.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">{pageIntro}</p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/rates"
                  className="inline-flex items-center gap-2 rounded-full bg-[#df1620] px-6 py-3 text-sm font-bold text-white shadow-[0_18px_36px_rgba(223,22,32,0.22)]"
                >
                  View All Rates
                  <ArrowRight size={16} />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700"
                >
                  Contact Support
                </Link>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                {trustStats.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-[1.6rem] border border-white/90 bg-white/90 p-4 shadow-[0_16px_40px_rgba(15,23,42,0.06)]"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-[#df1620]">
                        <Icon size={18} />
                      </div>
                      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                      <p className="mt-1 text-lg font-black text-slate-950">{item.value}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="xl:sticky xl:top-24">
              <HomeExchangeCalculator
                content={content}
                payoutMethods={payoutMethods}
                exchangeCategories={exchangeCategories}
                gatewayBoard={gatewayBoard}
                exchangeRules={exchangeRules}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Live Snapshot</p>
            <h2 className="mt-3 text-3xl font-black text-slate-950 md:text-4xl">Rates and reserve in one clean section</h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
            <BadgeCheck size={14} />
            {isLoading ? "Loading board" : isError ? "Fallback data" : "Live homepage data"}
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <GatewayRatesTable title="Gateway Rate Board" items={gatewayBoard || []} />
          <ReserveMethodsTable title="Reserve Availability" items={reserveBoard || []} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_18px_50px_rgba(15,23,42,0.06)] md:p-8">
          <RecentExchanges />
        </div>
      </section>

      <ExchangeHowItWorks />
      <ExchangeSecurity />
      <ExchangeSupport />
    </main>
  );
}
