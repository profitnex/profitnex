"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";

async function saveProfile(payload) {
  const res = await fetch("/api/users/me", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to save profile.");
  }
  return data;
}

export default function ProfilePage() {
  const { data } = useUserDashboardQuery();
  const user = data?.user || {};
  const summary = data?.profileSummary || {};
  const navItems = getUserDashboardNavItems();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: saveProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
    },
  });

  const handleSave = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    try {
      await mutation.mutateAsync({
        name: String(formData.get("name") || ""),
        phone: String(formData.get("phone") || ""),
        country: String(formData.get("country") || ""),
        bkashNumber: String(formData.get("bkashNumber") || ""),
        nagadNumber: String(formData.get("nagadNumber") || ""),
      });
      await Swal.fire({ title: "Profile updated", text: "Your profile has been saved.", icon: "success" });
    } catch (err) {
      await Swal.fire({ title: "Save failed", text: err?.message || "Unable to save profile.", icon: "error" });
    }
  };

  return (
    <DashboardLayout
      role="user"
      title="Profile"
      subtitle="Account Details"
      user={user}
      navItems={navItems}
      actions={[
        { label: "Overview", href: "/dashboard" },
        { label: "Send Money", href: "/dashboard/send-money" },
        { label: "Save Changes", href: "/dashboard/profile", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr] fade-up">
        <form onSubmit={handleSave} className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Profile form</p>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Full name</label>
              <input name="name" defaultValue={user.name || ""} className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Phone</label>
              <input name="phone" defaultValue={user.phone || ""} className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Email</label>
              <input value={user.email || ""} readOnly className="mt-2 w-full rounded-[1.2rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Country</label>
              <input name="country" defaultValue={user.country || ""} className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">bKash Number</label>
              <input name="bkashNumber" defaultValue={user.bkashNumber || ""} className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Nagad Number</label>
              <input name="nagadNumber" defaultValue={user.nagadNumber || ""} className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" placeholder="01XXXXXXXXX" />
            </div>
          </div>
          <button type="submit" disabled={mutation.isPending} className="mt-6 rounded-[1.2rem] bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
            {mutation.isPending ? "Saving..." : "Save profile"}
          </button>
        </form>

        <div className="space-y-6">
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Your user ID</p>
            <p className="mt-3 break-all text-2xl font-black text-slate-900">{user.publicUserId || "-"}</p>
            <p className="mt-2 text-sm text-slate-600">Share this ID to receive money from another logged-in user.</p>
          </div>
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Completion</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{summary.completion || 0}%</p>
            <p className="mt-2 text-sm text-slate-600">Verification: {summary.verification}</p>
            <p className="mt-2 text-xs text-slate-500">Complete name, phone, country, user ID, bKash and Nagad to unlock verified account.</p>
          </div>
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Support tier</p>
            <p className="mt-3 text-xl font-black text-slate-900">{summary.supportTier}</p>
            <p className="mt-2 text-sm text-slate-600">Profile details help support and approval teams process transactions faster.</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
