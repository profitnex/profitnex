import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";
import { DEFAULT_DASHBOARD_SETTINGS, createGatewayRates, createReserveMethods } from "@/lib/exchangeDefaults";

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
}

function mergeSettings(payload = {}) {
  return {
    ...DEFAULT_DASHBOARD_SETTINGS,
    ...payload,
    content: {
      ...DEFAULT_DASHBOARD_SETTINGS.content,
      ...(payload.content || {}),
    },
    exchangeRules: {
      ...DEFAULT_DASHBOARD_SETTINGS.exchangeRules,
      ...(payload.exchangeRules || {}),
      betting: {
        ...DEFAULT_DASHBOARD_SETTINGS.exchangeRules.betting,
        ...(payload.exchangeRules?.betting || {}),
      },
      crypto: {
        ...DEFAULT_DASHBOARD_SETTINGS.exchangeRules.crypto,
        ...(payload.exchangeRules?.crypto || {}),
      },
    },
    exchangeCategories: payload.exchangeCategories || DEFAULT_DASHBOARD_SETTINGS.exchangeCategories,
    payoutMethods: payload.payoutMethods || DEFAULT_DASHBOARD_SETTINGS.payoutMethods,
    processSteps: payload.processSteps || DEFAULT_DASHBOARD_SETTINGS.processSteps,
    supportLinks: payload.supportLinks || DEFAULT_DASHBOARD_SETTINGS.supportLinks,
    reserveBoard: payload.reserveBoard || DEFAULT_DASHBOARD_SETTINGS.reserveBoard,
    gatewayBoard: payload.gatewayBoard || DEFAULT_DASHBOARD_SETTINGS.gatewayBoard,
  };
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();
  const usersCollection = db.collection("users");
  const transactionsCollection = db.collection("transactions");
  const ratesCollection = db.collection("rates");
  const settingsCollection = db.collection("dashboard_settings");
  const offersCollection = db.collection("offers");

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    txBuckets,
    pendingTransactions,
    activeRates,
    recentUsers,
    settingsDoc,
    dailyBuckets,
    statusBuckets,
    categoryBuckets,
    userStatusBuckets,
    totalReserveBucket,
    offersCount,
  ] = await Promise.all([
    usersCollection.countDocuments({}),
    transactionsCollection.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
          feeIncome: { $sum: { $multiply: [{ $ifNull: ["$amount", 0] }, { $divide: [{ $ifNull: ["$fee", 0] }, 100] }] } },
        },
      },
    ]).toArray(),
    transactionsCollection.find({ status: "Pending" }).sort({ createdAt: -1, _id: -1 }).limit(6).toArray(),
    ratesCollection.find({ active: true }).sort({ updatedAt: -1, _id: -1 }).limit(12).toArray(),
    usersCollection.find({}).sort({ createdAt: -1, _id: -1 }).limit(6).toArray(),
    settingsCollection.findOne({ key: "user-dashboard" }),
    transactionsCollection.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: {
            y: { $year: "$createdAt" },
            m: { $month: "$createdAt" },
            d: { $dayOfMonth: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
    ]).toArray(),
    transactionsCollection.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]).toArray(),
    transactionsCollection.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]).toArray(),
    usersCollection.aggregate([{ $group: { _id: { $ifNull: ["$status", "Active"] }, count: { $sum: 1 } } }]).toArray(),
    transactionsCollection.aggregate([{ $group: { _id: null, totalReserve: { $sum: { $cond: [{ $eq: ["$status", "Pending"] }, { $ifNull: ["$receive", 0] }, 0] } } } }]).toArray(),
    offersCollection.countDocuments({}),
  ]);

  const stats = { totalUsers, totalTransactions: 0, profit: 0, pending: 0 };
  for (const bucket of txBuckets) {
    stats.totalTransactions += bucket.count || 0;
    stats.profit += Number(bucket.feeIncome || 0);
    if (bucket._id === "Pending") {
      stats.pending = bucket.count || 0;
    }
  }

  const settings = mergeSettings(settingsDoc?.payload || {});
  const totalReserve = Number(totalReserveBucket?.[0]?.totalReserve || 0);
  const reserveMethods = createReserveMethods(settings.payoutMethods, totalReserve || 1);
  const gatewayRates = createGatewayRates(settings.exchangeCategories);

  const bucketMap = new Map(
    dailyBuckets.map((item) => [
      `${item._id.y}-${String(item._id.m).padStart(2, "0")}-${String(item._id.d).padStart(2, "0")}`,
      item.count,
    ])
  );
  const dailyTransactions = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(sevenDaysAgo);
    day.setDate(sevenDaysAgo.getDate() + index);
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    return {
      label: day.toLocaleDateString("en-US", { weekday: "short" }),
      value: bucketMap.get(key) || 0,
    };
  });

  const statusMap = Object.fromEntries(statusBuckets.map((item) => [item._id || "Unknown", item.count]));
  const categoryMap = Object.fromEntries(categoryBuckets.map((item) => [item._id || "Unknown", item.count]));
  const userStatusMap = Object.fromEntries(userStatusBuckets.map((item) => [String(item._id || "Active"), item.count]));

  const controlCards = [
    { id: "methods", label: "Payment Methods", detail: "User exchange payment methods", value: String(settings.payoutMethods?.length || 0) },
    { id: "platforms", label: "Gateway Platforms", detail: "Betting + crypto services", value: String((settings.exchangeCategories || []).reduce((sum, item) => sum + (item.platforms?.length || 0), 0)) },
    { id: "support", label: "Support Links", detail: "Shown on user dashboard", value: String(settings.supportLinks?.length || 0) },
    { id: "offers", label: "Offers", detail: "Published offer collection", value: String(offersCount || 0) },
    { id: "betting-fee", label: "Betting Charge", detail: "Deposit / withdraw fee", value: `${settings.exchangeRules?.betting?.depositFee || 0}% / ${settings.exchangeRules?.betting?.withdrawFee || 0}%` },
    { id: "crypto-fee", label: "Crypto Charge", detail: "Buy / sell fee", value: `${settings.exchangeRules?.crypto?.buyFee || 0}% / ${settings.exchangeRules?.crypto?.sellFee || 0}%` },
  ];

  const queue = pendingTransactions.map((item) => ({
    id: item._id?.toString(),
    recordId: item._id?.toString(),
    referenceId: item.referenceId || item._id?.toString(),
    title: item.referenceId || item.platform || "Pending order",
    meta: `${item.from || item.platform || "Unknown"} -> ${item.to || item.localMethod || "Unknown"} | ${formatMoney(item.amount)} ${item.currency || "USD"}`,
    status: item.status || "Pending",
    from: item.from || item.platform || "Unknown",
    to: item.to || item.localMethod || "Unknown",
    amount: Number(item.amount || 0),
    currency: item.currency || "USD",
    transactionId: item.transactionId || "",
    screenshotUrl: item.screenshotUrl || "",
    createdAt: item.createdAt ? new Date(item.createdAt).toISOString() : null,
  }));

  const users = recentUsers.map((item) => ({
    id: item._id?.toString(),
    name: item.name || "User",
    status: String(item.status || "active").toLowerCase(),
    role: item.role || "user",
    email: item.email || "",
  }));

  const rates = activeRates.map((rate) => ({
    id: rate._id?.toString(),
    pair: rate.pair,
    rate: rate.rate,
    fee: rate.fee || 0,
  }));

  return NextResponse.json({
    currentUser: {
      id: token.id || null,
      role: token.role || "user",
      name: token.name || "",
      email: token.email || "",
    },
    stats: {
      totalUsers: stats.totalUsers,
      totalTransactions: stats.totalTransactions,
      profit: Number(stats.profit.toFixed(2)),
      pending: stats.pending,
    },
    dailyTransactions,
    rates,
    controlCards,
    queue,
    users,
    reserveMethods,
    gatewayRates,
    orderStats: {
      all: stats.totalTransactions,
      pending: statusMap.Pending || 0,
      completed: statusMap.Completed || 0,
      failed: statusMap.Failed || 0,
      betting: categoryMap.betting || 0,
      crypto: categoryMap.crypto || 0,
    },
    userStats: {
      active: userStatusMap.Active || 0,
      blocked: userStatusMap.Blocked || 0,
      pending: userStatusMap.Pending || 0,
    },
    settingsSummary: {
      reserveTotal: totalReserve,
      paymentMethods: settings.payoutMethods?.length || 0,
      gateways: gatewayRates.length,
      supportLinks: settings.supportLinks?.length || 0,
    },
  });
}



