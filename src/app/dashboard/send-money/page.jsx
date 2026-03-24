"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { getUserDashboardNavItems } from "@/components/dashboard/userDashboardConfig";
import { useUserDashboardQuery } from "@/components/dashboard/useUserDashboardQuery";

async function sendMoney(payload) {
  const res = await fetch("/api/send-money", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || "Unable to send money.");
  }
  return data;
}

function money(value) {
  return `$${Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

export default function SendMoneyPage() {
  const { data } = useUserDashboardQuery();
  const queryClient = useQueryClient();
  const navItems = getUserDashboardNavItems();
  const mutation = useMutation({
    mutationFn: sendMoney,
    onSuccess: async (response) => {
      queryClient.invalidateQueries({ queryKey: ["dashboard", "user"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      await Swal.fire({
        title: "Request submitted",
        html: `Recipient: <b>${response.recipientName}</b><br/>User ID: <b>${response.recipientPublicUserId}</b><br/>Reference: <b>${response.referenceId}</b><br/>This transfer will complete after admin approval.`,
        icon: "success",
      });
    },
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    try {
      await mutation.mutateAsync({
        recipientPublicUserId: String(formData.get("recipientPublicUserId") || ""),
        amount: Number(formData.get("amount") || 0),
        note: String(formData.get("note") || ""),
      });
      event.currentTarget.reset();
    } catch (error) {
      await Swal.fire({
        title: "Send failed",
        text: error?.message || "Unable to send money.",
        icon: "error",
      });
    }
  };

  return (
    <DashboardLayout
      role="user"
      title="Send Money"
      subtitle="User To User Transfer"
      user={data?.user}
      navItems={navItems}
      actions={[
        { label: "Deposit", href: "/dashboard/deposit" },
        { label: "Withdraw", href: "/dashboard/withdraw" },
        { label: "Send Money", href: "/dashboard/send-money", variant: "primary" },
      ]}
    >
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr] fade-up">
        <form onSubmit={handleSubmit} className="premium-card rounded-[2rem] p-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Transfer form</p>
          <h2 className="mt-3 text-2xl font-black text-slate-900">Send balance to another user</h2>
          <p className="mt-2 text-sm text-slate-600">Use the recipient user ID. The transfer request goes to admin, and balance moves only after approval.</p>

          <div className="mt-6 grid grid-cols-1 gap-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Recipient user ID</label>
              <input name="recipientPublicUserId" className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm uppercase" placeholder="USR-XXXXXX-XXXXXX" required />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Amount</label>
              <input name="amount" type="number" min="0.01" step="0.01" className="mt-2 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" placeholder="100" required />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Note</label>
              <textarea name="note" className="mt-2 min-h-24 w-full rounded-[1.2rem] border border-slate-200 px-4 py-3 text-sm" placeholder="Optional note" />
            </div>
          </div>

          <button type="submit" disabled={mutation.isPending} className="mt-6 rounded-[1.2rem] bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-70">
            {mutation.isPending ? "Sending..." : "Send money"}
          </button>
        </form>

        <div className="space-y-6">
          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Your balance</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{money(data?.stats?.balance)}</p>
            <p className="mt-2 text-sm text-slate-600">Only available balance can be sent to another logged-in user.</p>
          </div>

          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Your user ID</p>
            <p className="mt-3 break-all text-xl font-black text-slate-900">{data?.user?.publicUserId || "-"}</p>
            <p className="mt-2 text-sm text-slate-600">Share this ID if another user wants to send money to your account.</p>
          </div>

          <div className="premium-card rounded-[2rem] p-6">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">How it works</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Enter the exact recipient user ID.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">Add the amount you want to transfer from your available balance.</div>
              <div className="rounded-[1.2rem] border border-slate-100 bg-white/80 p-4">After submit, admin checks the balance and approves the request before the money is moved.</div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

