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

function createOverviewCards({ balance, reserved, bonus, totalTransactions, completedCount, totalReceived }) {
  return [
    { label: "Total Exchange", value: `$${formatMoney(totalReceived)}`, note: `${totalTransactions} orders`, trend: [18, 22, 24, 29, 35, 38, 44], accent: "from-slate-700 to-slate-500" },
    { label: "Balance", value: `$${formatMoney(balance)}`, note: "Available", trend: [10, 12, 15, 19, 21, 23, 27], accent: "from-slate-700 to-slate-500" },
    { label: "Reserve", value: `$${formatMoney(reserved)}`, note: "Pending release", trend: [9, 8, 12, 11, 13, 12, 14], accent: "from-slate-700 to-slate-500" },
    { label: "Bonus", value: `$${formatMoney(bonus)}`, note: "Available", trend: [2, 3, 4, 5, 7, 8, 10], accent: "from-slate-700 to-slate-500" },
    { label: "Approved", value: String(completedCount), note: "Completed", trend: [4, 6, 8, 9, 10, 12, 13], accent: "from-slate-700 to-slate-500" },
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
  const settingsCollection = db.collection("dashboard_settings");
  const offersCollection = db.collection("offers");

  const user = await users.findOne({ _id: userId });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [recent, aggregates, rateDocs, settingsDoc, dailyBuckets, offerDocs] = await Promise.all([
    transactions.find({ userId }).sort({ createdAt: -1, _id: -1 }).limit(6).toArray(),
    transactions.aggregate([
      { $match: { userId } },
      { $group: { _id: "$status", count: { $sum: 1 }, receive: { $sum: "$receive" }, amount: { $sum: "$amount" } } },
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
    offersCollection.find({ status: "published" }).sort({ order: 1, updatedAt: -1, _id: -1 }).limit(6).toArray(),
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

  const bonusRate = Number(user.bonusRate || 2.5);
  const balance = Number(user.balance ?? volumeSummary.Completed ?? 0);
  const reserved = Number(user.reserved ?? volumeSummary.Pending ?? 0);
  const bonus = Number(user.bonus ?? Math.round(balance * (bonusRate / 100)));
  const successRate = totalTransactions ? Math.round((summary.Completed / totalTransactions) * 100) : 100;
  const avgTicket = totalTransactions ? volumeSummary.Total / totalTransactions : 0;
  const activeRates = rateDocs?.length ? rateDocs : DEFAULT_RATES;
  const todayRates = createRateCards(activeRates);
  const exchangeSettings = mergeSettings(settingsDoc?.payload || {});
  const offers = offerDocs.length
    ? offerDocs.map((item) => ({
        id: item._id?.toString(),
        title: item.title || "",
        description: item.description || "",
        badge: item.badge || "",
        image: item.image || "",
        ctaLabel: item.ctaLabel || "",
        ctaHref: item.ctaHref || "",
        status: item.status || "published",
        order: Number(item.order || 0),
      }))
    : DEFAULT_DASHBOARD_SETTINGS.offers;

  const recentTransactions = recent.map(mapTransaction);
  const lastTransaction = recentTransactions[0] || null;
  const reserveMethods = createReserveMethods(exchangeSettings.payoutMethods, reserved || 1);
  const gatewayRates = createGatewayRates(exchangeSettings.exchangeCategories);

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
    },
    hero: {
      greeting: `Welcome ${String(user.name || "Member")}`,
      title: "Dashboard",
      subtitle: "User exchange panel",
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
    offers,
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
    overviewCards: createOverviewCards({ balance, reserved, bonus, totalTransactions, completedCount: summary.Completed, totalReceived: volumeSummary.Total }),
    reserveSummary: {
      total: reserved,
      pendingOrders: summary.Pending,
      releaseWindow: summary.Pending ? "Pending manual release" : "No pending reserve",
      methods: reserveMethods,
      history: recentTransactions.slice(0, 4).map((item) => ({ id: item.id, label: item.referenceId, amount: item.status === "Pending" ? item.receive : item.amount, status: item.status })),
    },
    bonusCenter: {
      activeBonus: bonusRate,
      availableBonus: bonus,
      lifetimeBonus: Math.round(bonus * 1.6),
      cards: offers.map((item) => ({
        title: item.title,
        description: item.description,
        status: item.badge || (item.status === "published" ? "Live" : "Draft"),
        image: item.image || "",
        ctaLabel: item.ctaLabel || "",
        ctaHref: item.ctaHref || "",
      })),
    },
    profileSummary: {
      completion: [user.name, user.email, user.phone, user.country].filter(Boolean).length * 25,
      supportTier: user.supportTier || "Normal",
      verification: user.verified === false ? "Pending" : "Verified",
    },
    supportCenter: {
      links: exchangeSettings.supportLinks,
      responseTime: "3-10 min",
      status: "Online",
    },
    recentTransactions,
    spotlight: {
      title: offers?.[0]?.title || "Deposit bonus 2.5%",
      description: offers?.[0]?.description || exchangeSettings.content.introDescription,
      fee: `From ${exchangeSettings.exchangeRules?.betting?.withdrawFee || 1.5}%`,
      partnerTitle: "iCash Bangladesh",
    },
    timeline: [
      { label: "Last approved", value: lastTransaction ? lastTransaction.referenceId : "No order", meta: lastTransaction?.createdAt ? new Date(lastTransaction.createdAt).toLocaleString("en-US") : "Create exchange" },
      { label: "Average ticket", value: `$${formatMoney(avgTicket)}`, meta: "User history" },
      { label: "Approval desk", value: `${summary.Completed}`, meta: "Completed approvals" },
    ],
  });
}


