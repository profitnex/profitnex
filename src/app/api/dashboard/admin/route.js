import { NextResponse } from "next/server";

export async function GET() {
  const payload = {
    stats: {
      totalUsers: 12450,
      totalTransactions: 23780,
      profit: 32450,
      pending: 85,
    },
    dailyTransactions: [120, 180, 150, 210, 260, 240, 300],
    rates: [
      { id: "USD-BDT", pair: "USD -> BDT", rate: 117.6 },
      { id: "USD-INR", pair: "USD -> INR", rate: 82.5 },
      { id: "USD-PKR", pair: "USD -> PKR", rate: 303.5 },
    ],
    controlCards: [
      { id: "users", label: "Users", detail: "Block or activate access", value: "12,450" },
      { id: "transactions", label: "Transactions", detail: "Approve or reject", value: "85 pending" },
      { id: "rates", label: "Exchange Rates", detail: "Live pricing control", value: "12 pairs" },
      { id: "bonus", label: "Bonus", detail: "Marketing incentives", value: "2.5% active" },
      { id: "blog", label: "Blog Posts", detail: "Publish updates", value: "6 drafts" },
      { id: "homepage", label: "Homepage", detail: "Hero + sections", value: "Last updated 2d" },
    ],
    queue: [
      { id: "Q-1", title: "High value transfer", meta: "USD -> BDT | $50,000", status: "Review" },
      { id: "Q-2", title: "User verification", meta: "KYC pending | 12 users", status: "Approve" },
      { id: "Q-3", title: "Rate override request", meta: "USD -> INR | 1.2%", status: "Review" },
    ],
    users: [
      { id: "U-1", name: "Ayesha Khan", status: "Active", email: "ayesha@example.com" },
      { id: "U-2", name: "John Doe", status: "Blocked", email: "john@example.com" },
      { id: "U-3", name: "Rahim", status: "Active", email: "rahim@example.com" },
    ],
  };

  return NextResponse.json(payload);
}
