import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

const DEFAULT_RATES = [
  { pair: "USD/BDT", rate: 120, fee: 2, active: true },
];

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const rates = await db
    .collection("rates")
    .find({ active: true })
    .sort({ updatedAt: -1, _id: -1 })
    .toArray();

  const items = (rates?.length ? rates : DEFAULT_RATES).map((rate) => ({
    id: rate._id?.toString() || rate.pair,
    pair: rate.pair || "USD/BDT",
    rate: Number(rate.rate || 0),
    fee: Number(rate.fee || 0),
    active: Boolean(rate.active ?? true),
    updatedAt: rate.updatedAt || rate.createdAt || null,
  }));

  return NextResponse.json({ items });
}
