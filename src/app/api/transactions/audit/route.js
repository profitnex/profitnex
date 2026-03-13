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

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "20", 10)));
  const action = searchParams.get("action");
  const q = searchParams.get("q")?.trim();
  const userIdParam = searchParams.get("userId");
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");

  const match = {};

  if (userIdParam) {
    const userId = toObjectId(userIdParam);
    if (userId) {
      match.userId = userId;
    }
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    match.$or = [
      { referenceId: regex },
      { id: regex },
      { "from.provider": regex },
      { "to.provider": regex },
    ];
  }

  const db = await getDb();
  const collection = db.collection("transactions");

  const pipeline = [{ $match: match }, { $unwind: "$audit" }];

  if (action) {
    pipeline.push({ $match: { "audit.action": action } });
  }

  if (dateFrom || dateTo) {
    const range = {};
    if (dateFrom) range.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      range.$lte = end;
    }
    pipeline.push({ $match: { "audit.at": range } });
  }

  pipeline.push(
    { $sort: { "audit.at": -1 } },
    {
      $project: {
        _id: 0,
        transactionId: "$_id",
        referenceId: { $ifNull: ["$referenceId", { $ifNull: ["$id", ""] }] },
        from: { $ifNull: ["$from.provider", "$from"] },
        to: { $ifNull: ["$to.provider", "$to"] },
        amount: "$amount",
        currency: "$currency",
        status: "$status",
        audit: "$audit",
      },
    }
  );

  const countPipeline = [...pipeline, { $count: "total" }];
  const skip = (page - 1) * limit;
  pipeline.push({ $skip: skip }, { $limit: limit });

  const [items, totalResult] = await Promise.all([
    collection.aggregate(pipeline).toArray(),
    collection.aggregate(countPipeline).toArray(),
  ]);

  const total = totalResult?.[0]?.total || 0;

  return NextResponse.json({
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    items: items.map((item) => ({
      ...item,
      transactionId: item.transactionId?.toString(),
    })),
  });
}
