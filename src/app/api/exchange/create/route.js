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
  const category = String(body?.category || "exchange").trim();
  const direction = String(body?.direction || "sell").trim();
  const platform = String(body?.platform || "").trim();
  const from = body?.from || platform || null;
  const to = body?.to || body?.localMethod || null;
  const sendOptionId = String(body?.sendOptionId || "").trim();
  const receiveOptionId = String(body?.receiveOptionId || "").trim();
  const account = String(body?.account || body?.walletAddress || "").trim() || null;
  const email = body?.email || null;
  const currency = body?.currency || "USD";
  const localMethod = String(body?.localMethod || "").trim();
  const payoutNumber = String(body?.payoutNumber || "").trim();
  const payoutAccountType = String(body?.payoutAccountType || "").trim();
  const transactionId = String(body?.transactionId || "").trim();
  const walletAddress = String(body?.walletAddress || "").trim();
  const screenshotUrl = String(body?.screenshotUrl || "").trim();
  const note = String(body?.note || "").trim();
  const adminAccountSnapshot = body?.adminAccountSnapshot || null;

  if (!from || !to || !amount || !rate || !platform || !localMethod || !payoutNumber || !transactionId) {
    return NextResponse.json({ error: "Missing exchange information." }, { status: 400 });
  }

  if (direction === "buy" && !walletAddress) {
    return NextResponse.json({ error: "Wallet or receive details are required." }, { status: 400 });
  }

  if (screenshotUrl && screenshotUrl.length > 2_000_000) {
    return NextResponse.json({ error: "Screenshot proof is too large." }, { status: 400 });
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
    category,
    direction,
    platform,
    from,
    to,
    sendOptionId,
    receiveOptionId,
    amount,
    currency,
    rate,
    fee: feePercent,
    receive,
    account,
    walletAddress,
    email,
    localMethod,
    payoutNumber,
    payoutAccountType,
    transactionId,
    screenshotUrl,
    note,
    adminAccountSnapshot,
    status: "Pending",
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDb();
  await db.collection("transactions").insertOne(doc);

  return NextResponse.json({ ok: true, referenceId });
}
