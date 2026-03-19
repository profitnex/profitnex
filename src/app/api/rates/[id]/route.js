import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

function normalizePair(value) {
  return value?.toUpperCase().replace(/\s+/g, "").replace("->", "/");
}

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function PATCH(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const recordId = toObjectId(resolvedParams?.id);
  if (!recordId) {
    return NextResponse.json({ error: "Invalid rate id" }, { status: 400 });
  }

  const body = await request.json();
  const pair = body?.pair ? normalizePair(body.pair) : undefined;
  const rate = body?.rate !== undefined ? Number(body.rate) : undefined;
  const fee = body?.fee !== undefined ? Number(body.fee) : undefined;
  const active = body?.active !== undefined ? Boolean(body.active) : undefined;

  if (rate !== undefined && Number.isNaN(rate)) {
    return NextResponse.json({ error: "Rate must be a number." }, { status: 400 });
  }

  const update = {
    $set: {
      updatedAt: new Date(),
    },
  };

  if (pair) update.$set.pair = pair;
  if (rate !== undefined) update.$set.rate = rate;
  if (fee !== undefined) update.$set.fee = fee;
  if (active !== undefined) update.$set.active = active;

  const db = await getDb();
  if (pair) {
    const exists = await db.collection("rates").findOne({ pair, _id: { $ne: recordId } });
    if (exists) {
      return NextResponse.json({ error: "Pair already exists." }, { status: 409 });
    }
  }

  const current = await db.collection("rates").findOne({ _id: recordId });
  if (!current) {
    return NextResponse.json({ error: "Rate not found" }, { status: 404 });
  }

  await db.collection("rates_history").insertOne({
    rateId: recordId,
    pair: current.pair,
    rate: current.rate,
    fee: current.fee,
    active: current.active,
    action: "updated",
    createdAt: new Date(),
    by: { id: token.id || null, email: token.email || null },
  });

  const result = await db.collection("rates").updateOne({ _id: recordId }, update);

  if (!result.matchedCount) {
    return NextResponse.json({ error: "Rate not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const recordId = toObjectId(resolvedParams?.id);
  if (!recordId) {
    return NextResponse.json({ error: "Invalid rate id" }, { status: 400 });
  }

  const db = await getDb();
  const result = await db.collection("rates").deleteOne({ _id: recordId });

  if (!result.deletedCount) {
    return NextResponse.json({ error: "Rate not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
