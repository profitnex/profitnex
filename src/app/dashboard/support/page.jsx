"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import ContactHeader from "@/components/contact/ContactHeader";
import ContactInfo from "@/components/contact/ContactInfo";
import ContactForm from "@/components/contact/ContactForm";
import SupportHelp from "@/components/contact/SupportHelp";
import { LayoutDashboard, Repeat, ArrowDownLeft, Wallet, BadgeCheck, LifeBuoy } from "lucide-react";

export default function DashboardSupportPage() {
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
      title="Support Center"
      subtitle="Dashboard"
      user={{ name: displayName }}
      navItems={navItems}
      actions={[
        { label: "Create Ticket", href: "/dashboard/support", variant: "primary" },
        { label: "Live Chat", href: "/dashboard/support" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <ContactHeader />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <ContactForm />
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <ContactInfo />
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <SupportHelp />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

