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
      { id: "USD-BDT", pair: "USD ? BDT", rate: 117.6 },
      { id: "USD-INR", pair: "USD ? INR", rate: 82.5 },
      { id: "USD-PKR", pair: "USD ? PKR", rate: 303.5 },
    ],
    users: [
      { id: "U-1", name: "Ayesha Khan", status: "Active", email: "ayesha@example.com" },
      { id: "U-2", name: "John Doe", status: "Blocked", email: "john@example.com" },
      { id: "U-3", name: "Rahim", status: "Active", email: "rahim@example.com" },
    ],
  };

  return NextResponse.json(payload);
}
