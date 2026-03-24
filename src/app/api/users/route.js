import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { ensureIndexes, withTransaction, getDb } from "@/lib/db";
import { hashPassword } from "@/lib/passwords";

const ALLOWED_ROLES = ["user", "manager", "admin"];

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
    currentUser: {
      id: token.id || null,
      name: token.name || "",
      email: token.email || "",
      role: token.role || "user",
    },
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
      publicUserId: user.publicUserId || "",
      balance: Number(user.balance || 0),
      createdAt: user.createdAt || null,
    })),
  });
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const name = body?.name?.trim() || null;
    const email = body?.email?.toLowerCase().trim();
    const password = body?.password;
    const role = body?.role || "user";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    if (!ALLOWED_ROLES.includes(role)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    await ensureIndexes();

    const now = new Date();
    const user = {
      _id: new ObjectId(),
      name,
      email,
      emailVerified: null,
      image: null,
      role,
      status: "active",
      hashedPassword: await hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    const result = await withTransaction(async ({ session, db }) => {
      const existing = await db.collection("users").findOne({ email }, { session });
      if (existing) {
        return { conflict: true };
      }
      await db.collection("users").insertOne(user, { session });
      return { userId: user._id.toString() };
    });

    if (result?.conflict) {
      return NextResponse.json({ error: "Email already in use." }, { status: 409 });
    }

    return NextResponse.json({ ok: true, userId: result.userId });
  } catch (error) {
    return NextResponse.json({ error: "Unable to create user." }, { status: 500 });
  }
}
