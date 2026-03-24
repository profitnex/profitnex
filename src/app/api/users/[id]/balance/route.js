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

export async function PATCH(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const userId = toObjectId(resolvedParams?.id);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const balance = Number(body?.balance);
  const note = String(body?.note || "").trim();

  if (!Number.isFinite(balance) || balance < 0) {
    return NextResponse.json({ error: "Enter a valid balance." }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection("users");
  const target = await users.findOne({ _id: userId });

  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  await users.updateOne(
    { _id: userId },
    { $set: { balance, updatedAt: new Date() } }
  );

  await db.collection("user_audit").insertOne({
    userId,
    action: "balance_updated",
    from: Number(target.balance || 0),
    to: balance,
    note: note || "Admin balance edit",
    createdAt: new Date(),
    by: { id: token.id || null, email: token.email || null, role: token.role || null },
  });

  return NextResponse.json({ ok: true });
}
