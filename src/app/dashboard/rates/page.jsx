"use client";
import { BarChart3, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";
import GatewayRatesTable from "@/components/exchange/GatewayRatesTable";

function money(value) {
  return Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

export default function DashboardRatesPage() {
  const { data } = useUserDashboardQuery();
  const navItems = getUserDashboardNavItems();
  const gatewayRates = data?.exchangeConfig?.gatewayRates || [];
  const topRate = gatewayRates[0];

  return (
    <DashboardLayout
      role="user"
      title="Current Rate"
      subtitle="Gateway Market Board"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "Deposit", href: "/dashboard/deposit", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_0.8fr] fade-up">
        <GatewayRatesTable title="Gateway Rate" items={gatewayRates} />

        <div className="space-y-6">
          <div className="premium-card rounded-[2rem] p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
              <TrendingUp size={14} /> Admin live board
            </div>
            <div className="mt-5 rounded-[1.5rem] bg-slate-950 p-5 text-white">
              <p className="text-xs text-white/60">Featured gateway</p>
              <p className="mt-2 text-3xl font-black">{topRate?.label || "Gateway"}</p>
              <p className="mt-3 text-sm text-white/72">Buy: {money(topRate?.buy)} | Sell: {money(topRate?.sell)}</p>
            </div>
          </div>

          <div className="premium-card rounded-[2rem] p-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-slate-400">
              <BarChart3 size={14} /> Rate notes
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">This current rate page shows the same gateway board configured from the admin dashboard.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Buy and sell values are updated from admin rate control settings.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Use deposit, withdraw, or send money from the dashboard actions as needed.</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
