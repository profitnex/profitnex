import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { DEFAULT_DASHBOARD_SETTINGS, DEFAULT_RATES, createGatewayRates, createRateCards, createReserveMethods } from "@/lib/exchangeDefaults";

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

export async function GET() {
  const db = await getDb();
  const [settingsDoc, rateDocs] = await Promise.all([
    db.collection("dashboard_settings").findOne({ key: "user-dashboard" }),
    db.collection("rates").find({ active: true }).sort({ updatedAt: -1, _id: -1 }).limit(12).toArray(),
  ]);

  const settings = mergeSettings(settingsDoc?.payload || {});
  const reserveBoard = settings.reserveBoard?.length ? settings.reserveBoard : createReserveMethods(settings.payoutMethods, 1);
  const gatewayBoard = settings.gatewayBoard?.length ? settings.gatewayBoard : createGatewayRates(settings.exchangeCategories);
  const liveRates = createRateCards(rateDocs?.length ? rateDocs : DEFAULT_RATES);

  return NextResponse.json({
    content: settings.content,
    exchangeRules: settings.exchangeRules,
    payoutMethods: settings.payoutMethods,
    exchangeCategories: settings.exchangeCategories,
    reserveBoard,
    gatewayBoard,
    liveRates,
  });
}
