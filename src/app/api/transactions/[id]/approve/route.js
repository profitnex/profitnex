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
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const recordId = toObjectId(resolvedParams?.id);
  if (!recordId) {
    return NextResponse.json({ error: "Invalid transaction id" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const note = body?.note?.trim() || "";

  const db = await getDb();
  const collection = db.collection("transactions");

  const update = {
    $set: {
      status: "Completed",
      approvedAt: new Date(),
      updatedAt: new Date(),
    },
    $push: {
      audit: {
        action: "approved",
        note,
        by: {
          id: token.id || null,
          role: token.role || "admin",
          email: token.email || null,
        },
        at: new Date(),
      },
    },
  };

  const result = await collection.updateOne({ _id: recordId, status: "Pending" }, update);

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Transaction not found or not pending." }, { status: 409 });
  }

  return NextResponse.json({ ok: true });
}
