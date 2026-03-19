import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getToken } from "next-auth/jwt";

const STATUS_MAP = {
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
};

function normalizeStatus(value) {
  if (!value) return null;
  const key = value.toLowerCase();
  return STATUS_MAP[key] || null;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function mapTransaction(doc) {
  return {
    recordId: doc._id?.toString(),
    referenceId: doc.referenceId || doc.id || doc._id?.toString(),
    category: doc.category || "betting",
    platform: doc.platform || doc.from?.provider || doc.from || doc.source || "Unknown",
    from: doc.from?.provider || doc.from || doc.source || "Unknown",
    to: doc.to?.provider || doc.to || doc.destination || "Unknown",
    localMethod: doc.localMethod || doc.to?.provider || doc.to || "Unknown",
    amount: Number(doc.amount || 0),
    currency: doc.currency || "USD",
    receive: Number(doc.receive || doc.payout || 0),
    rate: Number(doc.rate || 0),
    fee: Number(doc.fee || 0),
    status: doc.status || "Pending",
    payoutNumber: doc.payoutNumber || "",
    transactionId: doc.transactionId || "",
    screenshotUrl: doc.screenshotUrl || "",
    user: {
      id: doc.user?._id?.toString?.() || doc.userId?.toString?.() || "",
      name: doc.user?.name || "",
      email: doc.user?.email || doc.email || "",
    },
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    reviewed: Boolean(doc.review?.rating),
    review: doc.review
      ? {
          rating: doc.review.rating || null,
          tags: doc.review.tags || [],
          comment: doc.review.comment || "",
        }
      : null,
  };
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") || "10", 10)));
  const q = searchParams.get("q")?.trim();
  const status = normalizeStatus(searchParams.get("status"));
  const dateFrom = searchParams.get("from");
  const dateTo = searchParams.get("to");
  const userIdParam = searchParams.get("userId");
  const format = searchParams.get("format");

  const filter = {};
  const isPrivileged = ["admin", "manager"].includes(token.role);

  if (isPrivileged && userIdParam) {
    const userId = toObjectId(userIdParam);
    if (userId) {
      filter.userId = userId;
    }
  } else if (token?.id) {
    const userId = toObjectId(token.id);
    if (userId) {
      filter.userId = userId;
    }
  }

  if (status) {
    filter.status = status;
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [
      { referenceId: regex },
      { id: regex },
      { from: regex },
      { to: regex },
      { platform: regex },
      { localMethod: regex },
      { transactionId: regex },
      { payoutNumber: regex },
      { "from.provider": regex },
      { "to.provider": regex },
    ];
  }

  if (dateFrom || dateTo) {
    filter.createdAt = {};
    if (dateFrom) {
      filter.createdAt.$gte = new Date(dateFrom);
    }
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const db = await getDb();
  const collection = db.collection("transactions");
  const usersCollection = db.collection("users");
  const skip = (page - 1) * limit;

  const statsFilter = { ...filter };
  delete statsFilter.status;

  const [items, total, statusBuckets] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
    collection
      .aggregate([
        { $match: statsFilter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const stats = { completed: 0, pending: 0, failed: 0 };
  for (const bucket of statusBuckets) {
    if (bucket._id === "Completed") stats.completed = bucket.count;
    if (bucket._id === "Pending") stats.pending = bucket.count;
    if (bucket._id === "Failed") stats.failed = bucket.count;
  }

  const userIds = [...new Set(items.map((item) => item.userId?.toString?.()).filter(Boolean))];
  const users = userIds.length
    ? await usersCollection
        .find({ _id: { $in: userIds.map((id) => new ObjectId(id)) } })
        .project({ name: 1, email: 1 })
        .toArray()
    : [];
  const usersById = new Map(users.map((user) => [user._id.toString(), user]));

  const mapped = items.map((item) =>
    mapTransaction({
      ...item,
      user: usersById.get(item.userId?.toString?.()) || null,
    })
  );

  if (format === "csv") {
    const headers = [
      "Reference ID",
      "Category",
      "Platform",
      "Method",
      "Amount",
      "Currency",
      "Receive",
      "Status",
      "Transaction ID",
      "Created At",
    ];
    const rows = mapped.map((tx) => [
      tx.referenceId,
      tx.category,
      tx.platform,
      tx.localMethod,
      tx.amount,
      tx.currency,
      tx.receive,
      tx.status,
      tx.transactionId,
      tx.createdAt || "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="transactions-${Date.now()}.csv"`,
      },
    });
  }

  return NextResponse.json({
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    stats,
    items: mapped,
  });
}
