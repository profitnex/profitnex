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

export async function POST(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateId = toObjectId(resolvedParams?.id);
  if (!rateId) {
    return NextResponse.json({ error: "Invalid rate id" }, { status: 400 });
  }

  const body = await request.json();
  const versionId = toObjectId(body?.versionId);
  if (!versionId) {
    return NextResponse.json({ error: "Invalid version id" }, { status: 400 });
  }

  const db = await getDb();
  const history = await db.collection("rates_history").findOne({ _id: versionId, rateId });
  if (!history) {
    return NextResponse.json({ error: "Version not found" }, { status: 404 });
  }

  const current = await db.collection("rates").findOne({ _id: rateId });
  if (!current) {
    return NextResponse.json({ error: "Rate not found" }, { status: 404 });
  }

  const update = {
    $set: {
      pair: history.pair,
      rate: history.rate,
      fee: history.fee,
      active: history.active,
      updatedAt: new Date(),
    },
  };

  await db.collection("rates").updateOne({ _id: rateId }, update);

  await db.collection("rates_history").insertOne({
    rateId,
    pair: current.pair,
    rate: current.rate,
    fee: current.fee,
    active: current.active,
    action: "rollback",
    fromVersionId: versionId,
    createdAt: new Date(),
    by: { id: token.id || null, email: token.email || null },
  });

  return NextResponse.json({ ok: true });
}
