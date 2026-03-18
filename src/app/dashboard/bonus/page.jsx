"use client";
import Image from "next/image";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";

function money(value) {
  return `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export default function BonusCenterPage() {
  const { data } = useUserDashboardQuery();
  const navItems = getUserDashboardNavItems();
  const bonus = data?.bonusCenter;

  return (
    <DashboardLayout
      role="user"
      title="Bonus Center"
      subtitle="Rewards & Offers"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "New Exchange", href: "/dashboard/exchange", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 fade-up">
        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Available bonus</p>
          <p className="mt-3 text-3xl font-black text-slate-900">{money(bonus?.availableBonus)}</p>
        </div>
        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Active rate</p>
          <p className="mt-3 text-3xl font-black text-slate-900">{bonus?.activeBonus}%</p>
        </div>
        <div className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Lifetime bonus</p>
          <p className="mt-3 text-3xl font-black text-slate-900">{money(bonus?.lifetimeBonus)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3 fade-up">
        {(bonus?.cards || []).map((card) => (
          <div key={card.title} className="premium-card rounded-[2rem] p-6">
            {card.image ? (
              <div className="relative mb-4 h-44 overflow-hidden rounded-[1.5rem]">
                <Image src={card.image} alt={card.title} fill unoptimized className="object-cover" />
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-black text-slate-900">{card.title}</h2>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{card.status}</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-600">{card.description}</p>
            {card.ctaLabel && card.ctaHref ? (
              <a href={card.ctaHref} className="mt-5 inline-flex rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white">
                {card.ctaLabel}
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
