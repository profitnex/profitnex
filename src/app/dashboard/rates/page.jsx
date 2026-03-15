"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import RatesTable from "@/components/rates/RatesTable";
import RateCalculator from "@/components/rates/RateCalculator";
import RatesUpdateInfo from "@/components/rates/RatesUpdateInfo";
import { LayoutDashboard, Repeat, ArrowDownLeft, Wallet, BadgeCheck, LifeBuoy } from "lucide-react";

export default function DashboardRatesPage() {
  const { data } = useUserDashboardQuery();
  const displayName = data?.user?.name || "Member";
  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
    { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
    { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
    { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
  ];

  return (
    <DashboardLayout
      role="user"
      title="Live Exchange Rates"
      subtitle="Dashboard"
      user={{ name: displayName }}
      navItems={navItems}
      actions={[
        { label: "Start Exchange", href: "/dashboard/exchange", variant: "primary" },
        { label: "Refresh Rates", href: "/dashboard/rates" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <RatesUpdateInfo />
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <RatesTable />
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <RateCalculator />
      </div>
    </DashboardLayout>
  );
}

