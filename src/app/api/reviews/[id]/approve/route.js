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

  const reviewId = toObjectId(resolvedParams?.id);
  if (!reviewId) {
    return NextResponse.json({ error: "Invalid review id" }, { status: 400 });
  }

  const db = await getDb();
  const collection = db.collection("transactions");

  const update = {
    $set: {
      "review.approved": true,
      "review.approvedAt": new Date(),
      "review.approvedBy": { id: token.id || null, email: token.email || null },
      updatedAt: new Date(),
    },
    $push: {
      audit: {
        action: "review_approved",
        note: "Review approved",
        by: { id: token.id || null, email: token.email || null },
        at: new Date(),
      },
    },
  };

  const result = await collection.updateOne({ _id: reviewId }, update);
  if (!result.matchedCount) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
