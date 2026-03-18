"use client";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare, Star } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

async function fetchReviews({ queryKey }) {
  const [, params] = queryKey;
  const query = new URLSearchParams(params);
  const res = await fetch(`/api/reviews?${query.toString()}`);
  if (!res.ok) {
    throw new Error("Failed to load reviews");
  }
  return res.json();
}

async function approveReview(id) {
  const res = await fetch(`/api/reviews/${id}/approve`, { method: "PATCH" });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error?.error || "Unable to approve review.");
  }
  return res.json();
}

export default function AdminReviewsPage() {
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);

  const params = useMemo(() => ({ status, page: String(page), limit: "10" }), [status, page]);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["reviews", params],
    queryFn: fetchReviews,
    placeholderData: (previous) => previous,
  });

  const approveMutation = useMutation({
    mutationFn: approveReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
  });

  const navItems = [
    { label: "Dashboard", href: "/admin", icon: TrendingUp },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Transactions", href: "/admin/transactions", icon: Wallet },
    { label: "Reserve", href: "/admin/reserve", icon: FileClock },
    { label: "Exchange Rates", href: "/admin/rates", icon: Settings },
    { label: "Reviews", href: "/admin/reviews", icon: MessageSquare },
    { label: "Bonus", href: "/admin/bonus", icon: BadgePercent },
    { label: "Offers", href: "/admin/blog", icon: Newspaper },
    { label: "Homepage", href: "/admin/homepage", icon: Home },
  ];

  const items = data?.items || [];
  const meta = data?.meta || { page: 1, totalPages: 1, total: 0 };

  return (
    <DashboardLayout
      role="admin"
      title="User Reviews"
      subtitle="Admin"
      user={{ name: session?.user?.name || "Admin" }}
      navItems={navItems}
      
    >
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Pending", value: "pending" },
          { label: "Approved", value: "approved" },
          { label: "All", value: "all" },
        ].map((item) => (
          <button
            key={item.value}
            onClick={() => {
              setStatus(item.value);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-full text-sm font-semibold border ${
              status === item.value
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Review Queue</h2>
          <span className="text-sm font-semibold text-slate-500">{meta.total ?? items.length} total</span>
        </div>

        {isError ? (
          <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50 p-4 text-sm text-rose-600">
            {error?.message || "Unable to load reviews."}
          </div>
        ) : null}

        {isLoading ? (
          <div className="h-24 rounded-2xl bg-slate-100 animate-pulse"></div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="border border-slate-100 rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.user?.name}</p>
                    <p className="text-xs text-slate-500">{item.user?.email || item.referenceId}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(5)].map((_, index) => (
                      <Star key={index} size={14} className={index < item.review.rating ? "fill-amber-400" : "text-slate-200"} />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-600">{item.review.comment || "No comment"}</p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(item.review.tags || []).map((tag) => (
                      <span key={tag} className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                  {item.review.approved ? (
                    <span className="text-xs font-semibold text-emerald-600">Approved</span>
                  ) : (
                    <button
                      onClick={() => approveMutation.mutate(item.id)}
                      className="px-4 py-2 rounded-full text-xs font-semibold bg-slate-900 text-white"
                      disabled={approveMutation.isPending}
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))}
            {!items.length ? (
              <div className="border border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500">
                <p className="text-lg font-semibold text-slate-700">No reviews found</p>
                <p className="text-sm mt-2">New reviews will appear here for approval.</p>
              </div>
            ) : null}
          </div>
        )}

        <div className="flex items-center justify-between mt-6 text-sm">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={meta.page <= 1}
            className="px-3 py-2 rounded-full border border-slate-200 disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-slate-500">Page {meta.page} of {meta.totalPages}</span>
          <button
            onClick={() => setPage((prev) => Math.min(meta.totalPages, prev + 1))}
            disabled={meta.page >= meta.totalPages}
            className="px-3 py-2 rounded-full border border-slate-200 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}







