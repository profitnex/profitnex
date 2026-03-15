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
  const action = searchParams.get("action") || "";

  const match = {};
  if (action) {
    match.action = action;
  }

  const db = await getDb();
  const collection = db.collection("user_audit");

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    collection.find(match).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(match),
  ]);

  return NextResponse.json({
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    items: items.map((entry) => ({
      id: entry._id?.toString(),
      userId: entry.userId?.toString() || null,
      action: entry.action,
      from: entry.from || null,
      to: entry.to || null,
      note: entry.note || "",
      by: entry.by || {},
      createdAt: entry.createdAt || null,
    })),
  });
}
