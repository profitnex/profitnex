"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import ExchangeForm from "@/components/exchange/ExchangeForm";
import ExchangeInfo from "@/components/exchange/ExchangeInfo";
import RecentExchanges from "@/components/exchange/RecentExchanges";
import ExchangeSecurity from "@/components/exchange/ExchangeSecurity";
import { LayoutDashboard, Repeat, ArrowDownLeft, Wallet, BadgeCheck, LifeBuoy } from "lucide-react";

export default function DashboardExchangePage() {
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
      title="Create New Exchange"
      subtitle="Dashboard"
      user={{ name: displayName }}
      navItems={navItems}
      actions={[
        { label: "Start Exchange", href: "/dashboard/exchange", variant: "primary" },
        { label: "View Transactions", href: "/dashboard/transactions" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <ExchangeForm />
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <ExchangeInfo />
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <ExchangeSecurity />
      </div>
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <RecentExchanges />
      </div>
    </DashboardLayout>
  );
}

