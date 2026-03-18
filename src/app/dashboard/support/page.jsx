"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";

export default function DashboardSupportPage() {
  const { data } = useUserDashboardQuery();
  const navItems = getUserDashboardNavItems();
  const support = data?.supportCenter;

  return (
    <DashboardLayout
      role="user"
      title="Support"
      subtitle="Help & Contact"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "New Exchange", href: "/dashboard/exchange", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[0.9fr_1.1fr] fade-up">
        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Support status</p>
          <h2 className="mt-3 text-3xl font-black text-slate-900">{support?.status}</h2>
          <p className="mt-2 text-sm text-slate-600">{support?.responseTime}</p>
          <div className="mt-6 space-y-3 text-sm text-slate-600">
            <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Contact support before sending money to the wrong account.</div>
            <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Always include your transaction ID and screenshot when asking for help.</div>
            <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Reserve release and failed payout issues are handled from this support desk.</div>
          </div>
        </div>

        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Channels</p>
          <div className="mt-5 space-y-3">
            {(support?.links || []).map((link) => (
              <a key={link.label} href={link.href} className="block rounded-[1.3rem] border border-slate-100 bg-white/80 p-5 transition hover:border-blue-200">
                <p className="font-bold text-slate-900">{link.label}</p>
                <p className="mt-2 text-sm text-slate-500">{link.value}</p>
              </a>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
