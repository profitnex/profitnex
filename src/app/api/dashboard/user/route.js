import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

const DEFAULT_RATES = [
  { pair: "USD/BDT", rate: 117.6 },
  { pair: "USD/INR", rate: 82.3 },
  { pair: "USD/PKR", rate: 305.5 },
];

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function mapTransaction(doc) {
  return {
    id: doc.referenceId || doc.id || doc._id?.toString(),
    from: doc.from?.provider || doc.from || doc.source || "Unknown",
    to: doc.to?.provider || doc.to || doc.destination || "Unknown",
    amount: Number(doc.amount || 0),
    currency: doc.currency || "USD",
    receive: Number(doc.receive || doc.payout || 0),
    status: doc.status || "Pending",
  };
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = toObjectId(token.id);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user" }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection("users");
  const transactions = db.collection("transactions");
  const rates = db.collection("rates");

  const user = await users.findOne({ _id: userId });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const [recent, aggregates, rateDocs] = await Promise.all([
    transactions
      .find({ userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(5)
      .toArray(),
    transactions
      .aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            receive: { $sum: "$receive" },
          },
        },
      ])
      .toArray(),
    rates.find({}).sort({ createdAt: -1 }).limit(3).toArray(),
  ]);

  const summary = { Completed: 0, Pending: 0, Failed: 0 };
  const receiveSummary = { Completed: 0, Pending: 0 };
  let totalTransactions = 0;

  for (const bucket of aggregates) {
    totalTransactions += bucket.count || 0;
    if (bucket._id === "Completed") {
      summary.Completed = bucket.count || 0;
      receiveSummary.Completed = Number(bucket.receive || 0);
    }
    if (bucket._id === "Pending") {
      summary.Pending = bucket.count || 0;
      receiveSummary.Pending = Number(bucket.receive || 0);
    }
    if (bucket._id === "Failed") {
      summary.Failed = bucket.count || 0;
    }
  }

  const bonusRate = Number(user.bonusRate || 2.5);
  const balance = user.balance ?? receiveSummary.Completed ?? 0;
  const reserved = user.reserved ?? receiveSummary.Pending ?? 0;
  const bonus = user.bonus ?? Math.round(balance * (bonusRate / 100));

  const todayRates = rateDocs?.length
    ? rateDocs.map((rate) => ({
        pair: rate.pair || rate.symbol || "USD/BDT",
        rate: Number(rate.rate || rate.value || 0),
      }))
    : DEFAULT_RATES;

  const payload = {
    user: {
      name: user.name || "Member",
      avatar: user.image || "/images/avatar.png",
      bonusRate,
      email: user.email || "",
      phone: user.phone || "",
      country: user.country || "",
    },
    todayRates,
    stats: {
      balance,
      transactions: totalTransactions,
      reserved,
      bonus,
    },
    recentTransactions: recent.map(mapTransaction),
  };

  return NextResponse.json(payload);
}

