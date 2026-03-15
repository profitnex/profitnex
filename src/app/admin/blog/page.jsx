"use client";
import Link from "next/link";
import { Users, Wallet, TrendingUp, Settings, Home, BadgePercent, Newspaper, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";

export default function AdminBlogPage() {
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
      title="Blog Posts"
      subtitle="Admin"
      user={{ name: "ExonPay" }}
      navItems={navItems}
      actions={[
        { label: "New Post", href: "/admin/blog", variant: "primary" },
        { label: "Drafts", href: "/admin/blog" },
      ]}
    >
      <div className="bg-white rounded-3xl p-6 shadow-sm premium-card fade-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-lg">Content Queue</h2>
          <input className="px-4 py-2 rounded-full border border-slate-200 text-sm" placeholder="Search posts" />
        </div>
        <div className="space-y-3">
          {[
            { title: "How ExonPay keeps your transfers safe", status: "Draft" },
            { title: "Top payment methods in 2026", status: "Review" },
            { title: "Wise-style calculator explained", status: "Published" },
          ].map((post) => (
            <div key={post.title} className="flex items-center justify-between p-4 border border-gray-100 rounded-2xl premium-card">
              <div>
                <p className="font-semibold text-slate-900">{post.title}</p>
                <p className="text-xs text-gray-400">Status: {post.status}</p>
              </div>
              <Link href="/admin/blog" className="text-xs font-semibold text-blue-600">Edit</Link>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}




