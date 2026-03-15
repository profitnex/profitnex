import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function createReference() {
  return `EX-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const amount = Number(body?.amount || 0);
  const receive = Number(body?.receive || 0);
  const rate = Number(body?.rate || 0);
  const feePercent = Number(body?.fee || 0);
  const from = body?.from || null;
  const to = body?.to || null;
  const account = body?.account || null;
  const email = body?.email || null;
  const currency = body?.currency || "USD";

  if (!from || !to || !amount || !rate) {
    return NextResponse.json({ error: "Invalid exchange payload." }, { status: 400 });
  }

  const userId = toObjectId(token.id);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user" }, { status: 400 });
  }

  const now = new Date();
  const referenceId = createReference();
  const doc = {
    referenceId,
    userId,
    from,
    to,
    amount,
    currency,
    rate,
    fee: feePercent,
    receive,
    account,
    email,
    status: "Pending",
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  await db.collection("transactions").insertOne(doc);

  return NextResponse.json({ ok: true, referenceId });
}
