"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";

function money(value) {
  return `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export default function WalletPage() {
  const { data } = useUserDashboardQuery();
  const navItems = getUserDashboardNavItems();
  const reserve = data?.reserveSummary;

  return (
    <DashboardLayout
      role="user"
      title="Total Reserve"
      subtitle="Admin Managed Reserve Board"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Current Rate", href: "/dashboard/rates" },
        { label: "Deposit", href: "/dashboard/deposit", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.95fr_1.05fr] fade-up">
        <div className="space-y-6">
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Admin reserve total</p>
            <h2 className="mt-2 text-3xl font-black text-slate-900">{money(reserve?.total)}</h2>
            <p className="mt-3 text-sm text-slate-600">This value comes from the admin reserve board.</p>
          </div>
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Reserve info</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Your pending reserve: {money(reserve?.userReserved)}</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Pending reserve orders: {reserve?.pendingOrders || 0}</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Reserve board values are controlled from the admin reserve panel.</div>
            </div>
          </div>
        </div>

        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Reserve board</p>
          <div className="mt-5 space-y-3">
            {(reserve?.methods || []).map((item) => (
              <div key={item.id} className="flex items-center justify-between rounded-[1.3rem] border border-slate-100 bg-white/80 p-4">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{item.label}</p>
                  <p className="text-sm text-slate-500">Admin configured reserve amount</p>
                </div>
                <p className="text-lg font-black text-slate-900">{money(item.totalReserved)} {item.currency}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
