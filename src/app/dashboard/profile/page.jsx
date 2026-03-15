"use client";
import { useMemo, useState } from "react";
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
import { useMutation } from "@tanstack/react-query";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";

async function saveProfile(payload) {
  const res = await fetch("/api/users/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to save profile.");
  }
  return res.json();
}

export default function ProfilePage() {
  const { data } = useUserDashboardQuery();
  const user = data?.user || {};
  const displayName = user.name || "Member";

  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [country, setCountry] = useState(user.country || "");

  const mutation = useMutation({ mutationFn: saveProfile });

  const navItems = useMemo(
    () => [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "New Exchange", href: "/dashboard/exchange", icon: Repeat },
      { label: "Transactions", href: "/dashboard/transactions", icon: ArrowDownLeft },
      { label: "Reserved", href: "/dashboard/wallet", icon: Wallet },
      { label: "Profile", href: "/dashboard/profile", icon: BadgeCheck },
      { label: "Support", href: "/dashboard/support", icon: LifeBuoy },
    ],
    []
  );

  const handleSave = async () => {
    try {
      await mutation.mutateAsync({ name, phone, country });
      await Swal.fire({
        title: "Profile updated",
        text: "Your profile has been saved.",
        icon: "success",
        confirmButtonText: "Done",
      });
    } catch (err) {
      await Swal.fire({
        title: "Save failed",
        text: err?.message || "Unable to save profile.",
        icon: "error",
        confirmButtonText: "Ok",
      });
    }
  };

  return (
    <DashboardLayout
      role="user"
      title="Profile"
      subtitle="Dashboard"
      user={{ name: displayName }}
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
              <p className="font-bold text-slate-900">{displayName}</p>
              <p className="text-sm text-slate-500">Premium User</p>
            </div>
            <button className="ml-auto text-sm font-semibold text-blue-600">Change Photo</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Full Name</label>
              <input
                className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Phone</label>
              <input
                className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Email</label>
              <input
                className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm"
                value={user.email || ""}
                readOnly
              />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Country</label>
              <input
                className="mt-2 w-full rounded-2xl border border-slate-100 px-4 py-3 text-sm"
                value={country}
                onChange={(event) => setCountry(event.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSave}
              disabled={mutation.isPending}
              className="px-6 py-3 rounded-2xl bg-blue-600 text-white text-sm font-semibold disabled:opacity-70"
            >
              {mutation.isPending ? "Saving..." : "Save Changes"}
            </button>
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
