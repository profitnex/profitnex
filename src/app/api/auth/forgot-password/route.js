import { NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, ensureIndexes } from "@/lib/db";

export async function POST(request) {
  try {
    const body = await request.json();
    const email = body?.email?.toLowerCase().trim();

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    const db = await getDb();
    const user = await db.collection("users").findOne({ email }, { projection: { _id: 1 } });

    if (!user) {
      return NextResponse.json({ error: "This email is not registered." }, { status: 404 });
    }

    await ensureIndexes();

    const resetToken = crypto.randomBytes(32).toString("hex");
    const now = new Date();
    // Keep reset links short-lived.
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    // Invalidate previous tokens for the same email (password reset only).
    await db.collection("verification_tokens").deleteMany({ identifier: email, type: "password-reset" });

    await db.collection("verification_tokens").insertOne({
      identifier: email,
      token: resetToken,
      type: "password-reset",
      createdAt: now,
      expiresAt,
    });

    // Without an SMTP provider, we still generate a working reset URL for the UI.
    const baseUrl =
      process.env.NEXTAUTH_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      new URL(request.url).origin;

    const resetUrl = new URL("/reset-password", baseUrl);
    resetUrl.searchParams.set("token", resetToken);
    resetUrl.searchParams.set("email", email);

    return NextResponse.json({ ok: true, resetUrl: resetUrl.toString() });
  } catch (error) {
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}
