import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";
import { DEFAULT_DASHBOARD_SETTINGS } from "@/lib/exchangeDefaults";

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
    offers: payload.offers || DEFAULT_DASHBOARD_SETTINGS.offers,
  };
}

export async function GET(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const db = await getDb();
  const doc = await db.collection("dashboard_settings").findOne({ key: "user-dashboard" });
  return NextResponse.json({
    item: {
      key: "user-dashboard",
      payload: mergeSettings(doc?.payload || {}),
      updatedAt: doc?.updatedAt || null,
      updatedBy: doc?.updatedBy || null,
    },
  });
}

export async function PATCH(request) {
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const payload = mergeSettings(body?.payload || {});
  const now = new Date();

  const db = await getDb();
  await db.collection("dashboard_settings").updateOne(
    { key: "user-dashboard" },
    {
      $set: {
        key: "user-dashboard",
        payload,
        updatedAt: now,
        updatedBy: { id: token.id || null, email: token.email || null },
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  );

  return NextResponse.json({ ok: true, item: { key: "user-dashboard", payload, updatedAt: now } });
}


