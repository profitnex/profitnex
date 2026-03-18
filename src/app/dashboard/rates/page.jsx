"use client";
import { Calculator, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";

function money(value) {
  return Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function DashboardRatesPage() {
  const { data } = useUserDashboardQuery();
  const navItems = getUserDashboardNavItems();
  const rates = data?.todayRates || [];
  const topRate = rates[0];

  return (
    <DashboardLayout
      role="user"
      title="Current Rate"
      subtitle="Live Exchange Board"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "New Exchange", href: "/dashboard/exchange", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_0.8fr] fade-up">
        <div className="premium-card rounded-[2rem] p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Admin dashboard rates</p>
              <h2 className="mt-2 text-2xl font-black text-slate-900">Beautiful current rate table</h2>
            </div>
            <TrendingUp className="text-emerald-500" size={20} />
          </div>
          <div className="mt-6 overflow-hidden rounded-[1.6rem] border border-slate-100">
            <table className="min-w-full bg-white/90 text-left text-sm">
              <thead className="bg-slate-950 text-white">
                <tr>
                  <th className="px-4 py-3">Pair</th>
                  <th className="px-4 py-3">Rate</th>
                  <th className="px-4 py-3">Fee</th>
                  <th className="px-4 py-3">Desk</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((rate) => (
                  <tr key={rate.pair} className="border-t border-slate-100">
                    <td className="px-4 py-4 font-semibold text-slate-900">{rate.pair}</td>
                    <td className="px-4 py-4 text-slate-700">{money(rate.rate)}</td>
                    <td className="px-4 py-4 text-slate-700">{rate.fee}%</td>
                    <td className="px-4 py-4 text-slate-500">{rate.delivery}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="premium-card rounded-[2rem] p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
              <Calculator size={14} /> Fast calculator
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-slate-950 p-5 text-white">
              <p className="text-xs text-white/60">Sample rate</p>
              <p className="mt-2 text-3xl font-black">{money(topRate?.rate)} BDT</p>
              <p className="mt-2 text-sm text-white/72">Use New Exchange to calculate the exact receive amount with method and fee.</p>
            </div>
          </div>

          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Rate notes</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">All rates are supplied from admin-managed rate records.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Final approval may adjust within the active fee and compliance window.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Reserve and bonus values update after the exchange is reviewed.</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
