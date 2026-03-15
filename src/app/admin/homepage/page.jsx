"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminHomepagePage() {
  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Blog Posts", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  return (
    <DashboardLayout
      role="admin"
      title="Homepage Content"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "Edit Hero", href: "/admin/homepage", variant: "primary" },
        { label: "Preview", href: "/" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm space-y-4 premium-card">
          <h2 className="font-bold text-lg">Sections</h2>
          {[
            "Hero Banner",
            "Exchange Calculator",
            "Payment Gateways",
            "Connected Platforms",
            "Workflow",
            "Partners",
            "Reviews",
            "Blog",
          ].map((section) => (
            <div key={section} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <p className="font-semibold text-slate-900">{section}</p>
              <Link href="/admin/homepage" className="text-xs font-semibold text-blue-600">Edit</Link>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
          <h2 className="font-bold text-lg mb-4">Status</h2>
          <div className="space-y-3">
            {[
              { label: "Last publish", value: "2 days ago" },
              { label: "Active campaigns", value: "3" },
              { label: "Hero A/B test", value: "Running" },
            ].map((item) => (
              <div key={item.label} className="p-4 border border-gray-100 rounded-2xl premium-card">
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="text-lg font-bold text-slate-900">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}




