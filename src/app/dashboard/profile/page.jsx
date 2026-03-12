"use client";
import Link from "next/link";
import {
  Camera,
  ShieldCheck,
  Mail,
  LayoutDashboard,
  Repeat,
  ArrowDownLeft,
  Wallet,
  BadgeCheck,
  LifeBuoy,
} from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function ProfilePage() {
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
      title="Profile"
      subtitle="Dashboard"
      user={{ name: "Mahfuj" }}
      navItems={navItems}
      actions={[
        { label: "Save Changes", href: "/dashboard/profile", variant: "primary" },
        { label: "Cancel", href: "/dashboard" },
      ]}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-6 fade-up">
        <div className="bg-white rounded-3xl p-6 shadow-sm space-y-6 premium-card">
          <div className="flex items-center gap-4">
            <div className="h-20 w-20 rounded-3xl bg-slate-100 flex items-center justify-center">
              <Camera size={26} className="text-slate-400" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Mahfuj</p>
              <p className="text-sm text-slate-500">Premium User</p>
            </div>
            <button className="ml-auto text-sm font-semibold text-blue-600">Change Photo</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
              <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="Mahfuj Rahman" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Phone</label>
              <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="+880 1XXXXXXX" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</label>
              <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="mahfuj@example.com" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Country</label>
              <input className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm" defaultValue="Bangladesh" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/profile" className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold">
              Save Changes
            </Link>
            <Link href="/dashboard" className="px-6 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold">
              Cancel
            </Link>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
              <ShieldCheck size={14} /> Security
            </div>
            <p className="font-semibold text-slate-900">Account Protection</p>
            <p className="text-sm text-slate-500 mt-2">Enable two-factor authentication for extra security.</p>
            <Link href="/dashboard/profile" className="mt-4 text-sm font-semibold text-blue-600 inline-flex">
              Enable 2FA
            </Link>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm premium-card">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
              <Mail size={14} /> Notifications
            </div>
            <p className="font-semibold text-slate-900">Email Alerts</p>
            <p className="text-sm text-slate-500 mt-2">Get updates on exchange status and approvals.</p>
            <Link href="/dashboard/profile" className="mt-4 text-sm font-semibold text-blue-600 inline-flex">
              Manage Alerts
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

