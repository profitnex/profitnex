import { NextResponse } from "next/server";

export async function GET() {
  const payload = {
    user: {
      name: "Mahfuj",
      avatar: "/images/avatar.png",
      bonusRate: 2.5,
    },
    todayRates: [
      { pair: "USD/BDT", rate: 117.6 },
      { pair: "USD/INR", rate: 82.3 },
      { pair: "USD/PKR", rate: 305.5 },
    ],
    stats: {
      balance: 12450,
      transactions: 128,
      reserved: 350,
      bonus: 275,
    },
    recentTransactions: [
      { id: "TX-1001", from: "Skrill", to: "bKash", amount: 100, currency: "USD", receive: 11760, status: "Completed" },
      { id: "TX-1002", from: "Neteller", to: "Nagad", amount: 50, currency: "USD", receive: 5880, status: "Pending" },
      { id: "TX-1003", from: "MoneyGo", to: "Bank", amount: 200, currency: "USD", receive: 23400, status: "Completed" },
    ],
  };

  return NextResponse.json(payload);
}
