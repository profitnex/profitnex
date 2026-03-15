import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const limit = Math.min(12, Math.max(1, Number.parseInt(searchParams.get("limit") || "6", 10)));

  const db = await getDb();
  const collection = db.collection("transactions");

  const reviews = await collection
    .find({ "review.rating": { $gte: 1 }, "review.approved": true })
    .sort({ "review.approvedAt": -1, _id: -1 })
    .limit(limit)
    .toArray();

  const userIds = reviews
    .map((doc) => (doc.userId ? toObjectId(doc.userId) || doc.userId : null))
    .filter(Boolean);

  const users = userIds.length
    ? await db
        .collection("users")
        .find({ _id: { $in: userIds } })
        .toArray()
    : [];

  const userMap = new Map(users.map((user) => [String(user._id), user]));

  const items = reviews.map((doc) => {
    const user = doc.userId ? userMap.get(String(doc.userId)) : null;
    const name = user?.name || "Verified User";
    const image = user?.image || `https://i.pravatar.cc/150?u=${user?._id || doc._id}`;
    return {
      id: doc._id?.toString(),
      name,
      role: user?.role === "admin" ? "Admin" : "Member",
      location: user?.location || "Bangladesh",
      rating: doc.review?.rating || 0,
      comment: doc.review?.comment || "",
      tags: doc.review?.tags || [],
      image,
      approvedAt: doc.review?.approvedAt || null,
    };
  });

  return NextResponse.json({ items });
}
