import { NextResponse } from "next/server";

export async function GET() {
  const payload = {
    stats: [
      { label: "Total Exchanges", value: "1,248", delta: "+8%" },
      { label: "Avg. Approval Time", value: "12m", delta: "-3%" },
      { label: "Pending Reviews", value: "18", delta: "+2%" },
      { label: "Team SLA", value: "97.2%", delta: "+1.4%" },
    ],
    approvals: [
      { id: "AP-9011", title: "Large transfer approval", meta: "USD -> BDT | 50,000" },
      { id: "AP-9012", title: "Manual rate override", meta: "USD -> INR | 1.5% adjustment" },
      { id: "AP-9013", title: "High-risk flag review", meta: "Neteller -> Bank | 3,200 USD" },
    ],
    team: [
      { name: "Ayesha Khan", role: "Ops Lead", score: 94 },
      { name: "Md. Rahim", role: "Compliance", score: 91 },
      { name: "John Doe", role: "Support", score: 89 },
    ],
    targets: [
      { label: "Weekly Volume", value: "$420k", progress: 72 },
      { label: "Issue Resolution", value: "98%", progress: 88 },
      { label: "New Accounts", value: "320", progress: 64 },
    ],
  };

  return NextResponse.json(payload);
}
