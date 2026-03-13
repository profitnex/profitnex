import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

function normalizePair(value) {
  return value?.toUpperCase().replace(/\s+/g, "").replace("->", "/");
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get("active") === "1";

  const db = await getDb();
  const rates = await db
    .collection("rates")
    .find(activeOnly ? { active: true } : {})
    .sort({ updatedAt: -1, _id: -1 })
    .toArray();

  return NextResponse.json({ items: rates });
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const pair = normalizePair(body?.pair);
  const rate = Number(body?.rate);
  const fee = Number(body?.fee || 0);
  const active = Boolean(body?.active ?? true);

  if (!pair || Number.isNaN(rate)) {
    return NextResponse.json({ error: "Pair and rate are required." }, { status: 400 });
  }

  const now = new Date();
  const doc = {
    pair,
    rate,
    fee,
    active,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  const existing = await db.collection("rates").findOne({ pair });
  if (existing) {
    return NextResponse.json({ error: "Pair already exists." }, { status: 409 });
  }

  const result = await db.collection("rates").insertOne(doc);
  await db.collection("rates_history").insertOne({
    rateId: result.insertedId,
    pair,
    rate,
    fee,
    active,
    action: "created",
    createdAt: now,
    by: { id: token.id || null, email: token.email || null },
  });

  return NextResponse.json({ ok: true, item: doc });
}
