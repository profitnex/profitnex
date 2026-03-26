import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";
import {
  DEFAULT_DASHBOARD_SETTINGS,
  DEFAULT_RATES,
  createGatewayRates,
  createRateCards,
  createReserveMethods,
} from "@/lib/exchangeDefaults";
import { ensureUserPublicId } from "@/lib/userPublicId";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function formatMoney(value) {
  return Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

function mapTransaction(doc) {
  const fromProvider = doc.from?.provider || doc.from || doc.source || "Unknown";
  const toProvider = doc.to?.provider || doc.to || doc.destination || "Unknown";
  const amount = Number(doc.amount || 0);
  const receive = Number(doc.receive || doc.payout || 0);
  return {
    id: doc.referenceId || doc.id || doc._id?.toString(),
    referenceId: doc.referenceId || doc.id || doc._id?.toString(),
    category: doc.category || "betting",
    platform: doc.platform || fromProvider,
    from: fromProvider,
    to: toProvider,
    localMethod: doc.localMethod || toProvider,
    amount,
    currency: doc.currency || "USD",
    receive,
    rate: Number(doc.rate || 0),
    fee: Number(doc.fee || 0),
    status: doc.status || "Pending",
    transactionId: doc.transactionId || "",
    screenshotUrl: doc.screenshotUrl || "",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    approvedBy: doc.approvedBy?.name || doc.reviewedBy?.name || doc.reviewedBy?.email || "Operations",
    note: doc.note || "",
  };
}

function createOverviewCards({ balance, totalTransactions, totalExchange, totalDeposit, totalWithdraw, pendingOrders, successRate }) {
  return [
    { label: "Available Balance", value: `${formatMoney(balance)}`, note: "Current balance", trend: [10, 12, 15, 19, 21, 23, 27], accent: "from-blue-600 to-sky-500", highlight: true },
    { label: "Total Exchange", value: `${formatMoney(totalExchange)}`, note: `${totalTransactions} orders`, trend: [18, 22, 24, 29, 35, 38, 44], accent: "from-slate-700 to-slate-500" },
    { label: "Total Deposit", value: `${formatMoney(totalDeposit)}`, note: "Deposit and buy", trend: [8, 11, 13, 17, 18, 20, 24], accent: "from-emerald-600 to-teal-500" },
    { label: "Total Withdraw", value: `${formatMoney(totalWithdraw)}`, note: "Withdraw and sell", trend: [7, 9, 10, 12, 15, 16, 19], accent: "from-amber-500 to-orange-500" },
    { label: "Pending Orders", value: String(pendingOrders || 0), note: "Waiting for review", trend: [3, 4, 5, 5, 6, 7, 8], accent: "from-violet-600 to-fuchsia-500" },
    { label: "Success Rate", value: `${successRate || 0}%`, note: "Completed performance", trend: [72, 75, 78, 82, 86, 91, 95], accent: "from-cyan-600 to-blue-500" },
  ];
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
  const rawUserId = token?.id || token?.sub;
  if (!rawUserId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = toObjectId(rawUserId);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user" }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection("users");
  const transactions = db.collection("transactions");
  const rates = db.collection("rates");
  const settingsCollection = db.collection("dashboard_settings");

  const user = await users.findOne({ _id: userId });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const publicUserId = await ensureUserPublicId(db, user);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [recent, aggregates, directionBuckets, rateDocs, settingsDoc, dailyBuckets] = await Promise.all([
    transactions.find({ userId }).sort({ createdAt: -1, _id: -1 }).limit(6).toArray(),
    transactions.aggregate([
      { $match: { userId } },
      { $group: { _id: "$status", count: { $sum: 1 }, receive: { $sum: "$receive" }, amount: { $sum: "$amount" } } },
    ]).toArray(),
    transactions.aggregate([
      { $match: { userId } },
      { $group: { _id: "$direction", amount: { $sum: "$amount" }, receive: { $sum: "$receive" } } },
    ]).toArray(),
    rates.find({ active: true }).sort({ updatedAt: -1, _id: -1 }).limit(6).toArray(),
    settingsCollection.findOne({ key: "user-dashboard" }),
    transactions.aggregate([
      { $match: { userId, createdAt: { $gte: sevenDaysAgo } } },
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
  ]);

  const summary = { Completed: 0, Pending: 0, Failed: 0 };
  const volumeSummary = { Completed: 0, Pending: 0, Total: 0 };
  let totalTransactions = 0;

  for (const bucket of aggregates) {
    totalTransactions += bucket.count || 0;
    volumeSummary.Total += Number(bucket.receive || 0);
    if (bucket._id === "Completed") {
      summary.Completed = bucket.count || 0;
      volumeSummary.Completed = Number(bucket.receive || 0);
    }
    if (bucket._id === "Pending") {
      summary.Pending = bucket.count || 0;
      volumeSummary.Pending = Number(bucket.receive || 0);
    }
    if (bucket._id === "Failed") {
      summary.Failed = bucket.count || 0;
    }
  }

  const directionSummary = { deposit: 0, withdraw: 0 };
  for (const bucket of directionBuckets) {
    if (bucket._id === "deposit" || bucket._id === "buy") {
      directionSummary.deposit += Number(bucket.amount || 0);
    }
    if (bucket._id === "withdraw" || bucket._id === "sell") {
      directionSummary.withdraw += Number(bucket.amount || 0);
    }
  }

  const bonusRate = Number(user.bonusRate || 2.5);
  const balance = Number(user.balance ?? volumeSummary.Completed ?? 0);
  const reserved = Number(user.reserved ?? volumeSummary.Pending ?? 0);
  const bonus = Number(user.bonus ?? Math.round(balance * (bonusRate / 100)));
  const successRate = totalTransactions ? Math.round((summary.Completed / totalTransactions) * 100) : 100;
  const avgTicket = totalTransactions ? volumeSummary.Total / totalTransactions : 0;
  const activeRates = rateDocs?.length ? rateDocs : DEFAULT_RATES;
  const todayRates = createRateCards(activeRates);
  const exchangeSettings = mergeSettings(settingsDoc?.payload || {});
  const bonusCards = [
    {
      title: "Active Bonus",
      description: `${bonusRate}% bonus is applied on eligible approved transactions.`,
      status: "Live",
      image: "",
      ctaLabel: "Deposit",
      ctaHref: "/dashboard/deposit",
    },
    {
      title: "Fast Reserve Release",
      description: "Pending reserve is tracked live so you can follow release activity from your dashboard.",
      status: summary.Pending ? "Pending" : "Ready",
      image: "",
      ctaLabel: "Withdraw",
      ctaHref: "/dashboard/withdraw",
    },
    {
      title: "User Transfer",
      description: "Send balance request to any logged-in user with their unique user ID and wait for admin approval.",
      status: "Updated",
      image: "",
      ctaLabel: "Send Money",
      ctaHref: "/dashboard/send-money",
    },
  ];

  const recentTransactions = recent.map(mapTransaction);
  const lastTransaction = recentTransactions[0] || null;
  const reserveMethods = exchangeSettings.reserveBoard?.length
    ? exchangeSettings.reserveBoard
    : createReserveMethods(exchangeSettings.payoutMethods, reserved || 1);
  const gatewayRates = exchangeSettings.gatewayBoard?.length
    ? exchangeSettings.gatewayBoard
    : createGatewayRates(exchangeSettings.exchangeCategories);
  const adminReserveTotal = reserveMethods.reduce((sum, item) => sum + Number(item.totalReserved || 0), 0);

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

  return NextResponse.json({
    user: {
      name: user.name || "Member",
      avatar: user.image || "/images/avatar.png",
      bonusRate,
      email: user.email || "",
      phone: user.phone || "",
      country: user.country || "Bangladesh",
      joinedAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
      tier: user.tier || "User",
      publicUserId,
      bkashNumber: user.bkashNumber || "",
      nagadNumber: user.nagadNumber || "",
      profileCompletion: Math.min(100, Math.round(([user.name, user.email, user.phone, user.country, publicUserId, user.bkashNumber, user.nagadNumber].filter(Boolean).length / 7) * 100)),
      verificationStatus: ([user.name, user.email, user.phone, user.country, publicUserId, user.bkashNumber, user.nagadNumber].filter(Boolean).length === 7) ? "Verified" : "Unverified",
    },
    hero: {
      greeting: `Welcome ${String(user.name || "Member")}`,
      title: "Dashboard",
      subtitle: "User money panel",
      approvedBy: summary.Completed,
      transactionCount: totalTransactions,
      successRate,
      welcomePrefix: exchangeSettings.content.welcomePrefix,
      verifiedMessage: exchangeSettings.content.verifiedMessage,
      sponsorTitle: exchangeSettings.content.sponsorTitle,
      sponsorDescription: exchangeSettings.content.sponsorDescription,
      introTitle: exchangeSettings.content.introTitle,
      introDescription: exchangeSettings.content.introDescription,
    },
    todayRates,
    dailyTransactions,
    exchangeConfig: {
      categories: exchangeSettings.exchangeCategories,
      payoutMethods: exchangeSettings.payoutMethods,
      processSteps: exchangeSettings.processSteps,
      supportLinks: exchangeSettings.supportLinks,
      reserveMethods,
      gatewayRates,
      rateRules: exchangeSettings.exchangeRules,
    },
    stats: {
      balance,
      transactions: totalTransactions,
      reserved,
      bonus,
      approved: summary.Completed,
      pending: summary.Pending,
      failed: summary.Failed,
      successRate,
      avgTicket,
      totalExchange: volumeSummary.Total,
    },
    overviewCards: createOverviewCards({ balance, totalTransactions, totalExchange: volumeSummary.Total, totalDeposit: directionSummary.deposit, totalWithdraw: directionSummary.withdraw, pendingOrders: summary.Pending, successRate }),
    reserveSummary: {
      total: adminReserveTotal,
      userReserved: reserved,
      pendingOrders: summary.Pending,
      releaseWindow: summary.Pending ? "Pending manual release" : "No pending reserve",
      methods: reserveMethods,
      history: recentTransactions.slice(0, 4).map((item) => ({ id: item.id, label: item.referenceId, amount: item.status === "Pending" ? item.receive : item.amount, status: item.status })),
    },
    bonusCenter: {
      activeBonus: bonusRate,
      availableBonus: bonus,
      lifetimeBonus: Math.round(bonus * 1.6),
      cards: bonusCards,
    },
    profileSummary: {
      completion: Math.min(100, Math.round(([user.name, user.email, user.phone, user.country, publicUserId, user.bkashNumber, user.nagadNumber].filter(Boolean).length / 7) * 100)),
      supportTier: user.supportTier || "Normal",
      verification: ([user.name, user.email, user.phone, user.country, publicUserId, user.bkashNumber, user.nagadNumber].filter(Boolean).length === 7) ? "Verified" : "Unverified",
    },
    supportCenter: {
      links: exchangeSettings.supportLinks,
      responseTime: "3-10 min",
      status: "Online",
    },
    recentTransactions,
    spotlight: {
      title: "Verified exchange support",
      description: exchangeSettings.content.introDescription,
      fee: `From ${exchangeSettings.exchangeRules?.betting?.withdrawFee || 1.5}%`,
      partnerTitle: "iCash Bangladesh",
    },
    timeline: [
      { label: "Last approved", value: lastTransaction ? lastTransaction.referenceId : "No order", meta: lastTransaction?.createdAt ? new Date(lastTransaction.createdAt).toLocaleString("en-US") : "Create exchange" },
      { label: "Average ticket", value: `$${formatMoney(avgTicket)}`, meta: "User history" },
      { label: "Your user ID", value: publicUserId, meta: "Use this for send money" },
    ],
  });
}

