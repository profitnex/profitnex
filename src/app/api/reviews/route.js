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

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") || "pending";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "10", 10)));

  const filter = { "review.rating": { $gte: 1 } };
  if (status === "approved") {
    filter["review.approved"] = true;
  } else if (status === "pending") {
    filter["review.approved"] = { $ne: true };
  }

  const db = await getDb();
  const collection = db.collection("transactions");
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    collection
      .find(filter)
      .sort({ "review.createdAt": -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    collection.countDocuments(filter),
  ]);

  const userIds = items
    .map((doc) => (doc.userId ? toObjectId(doc.userId) || doc.userId : null))
    .filter(Boolean);

  const users = userIds.length
    ? await db
        .collection("users")
        .find({ _id: { $in: userIds } })
        .toArray()
    : [];

  const userMap = new Map(users.map((user) => [String(user._id), user]));

  const mapped = items.map((doc) => {
    const user = doc.userId ? userMap.get(String(doc.userId)) : null;
    return {
      id: doc._id?.toString(),
      referenceId: doc.referenceId || doc.id || doc._id?.toString(),
      user: {
        id: user?._id?.toString() || null,
        name: user?.name || "Unknown",
        email: user?.email || "",
      },
      review: {
        rating: doc.review?.rating || 0,
        tags: doc.review?.tags || [],
        comment: doc.review?.comment || "",
        approved: Boolean(doc.review?.approved),
        createdAt: doc.review?.createdAt || null,
        approvedAt: doc.review?.approvedAt || null,
      },
      createdAt: doc.createdAt || null,
    };
  });

  return NextResponse.json({
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    items: mapped,
  });
}
