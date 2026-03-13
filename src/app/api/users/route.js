import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10)));
  const q = searchParams.get("q")?.trim();

  const filter = {};
  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const db = await getDb();
  const usersCol = db.collection("users");

  const skip = (page - 1) * limit;
  const [items, total, statusBuckets] = await Promise.all([
    usersCol
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    usersCol.countDocuments(filter),
    usersCol
      .aggregate([
        { $match: filter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const stats = { active: 0, blocked: 0, pending: 0 };
  for (const bucket of statusBuckets) {
    if (bucket._id === "active") stats.active = bucket.count;
    if (bucket._id === "blocked") stats.blocked = bucket.count;
    if (bucket._id === "pending") stats.pending = bucket.count;
  }

  return NextResponse.json({
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    stats,
    items: items.map((user) => ({
      id: user._id?.toString(),
      name: user.name || "",
      email: user.email || "",
      role: user.role || "user",
      status: user.status || "active",
      createdAt: user.createdAt || null,
    })),
  });
}
