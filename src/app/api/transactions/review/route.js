import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getToken } from "next-auth/jwt";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const recordId = body?.recordId;
  const rating = Number(body?.rating || 0);
  const tags = Array.isArray(body?.tags) ? body.tags.filter(Boolean) : [];
  const comment = body?.comment?.trim() || "";

  if (!recordId) {
    return NextResponse.json({ error: "Transaction recordId is required." }, { status: 400 });
  }

  if (rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be between 1 and 5." }, { status: 400 });
  }

  const db = await getDb();
  const collection = db.collection("transactions");
  const userId = token?.id ? toObjectId(token.id) : null;
  const filter = { _id: toObjectId(recordId) };

  if (userId) {
    filter.userId = userId;
  }

  const update = {
    $set: {
      review: {
        rating,
        tags,
        comment,
        approved: false,
        approvedAt: null,
        approvedBy: null,
        createdAt: new Date(),
        reviewerId: userId,
      },
      updatedAt: new Date(),
    },
    $push: {
      audit: {
        action: "reviewed",
        note: comment,
        by: { id: token.id || null, email: token.email || null },
        at: new Date(),
      },
    },
  };

  const result = await collection.updateOne(filter, update);

  if (result.matchedCount === 0) {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}


