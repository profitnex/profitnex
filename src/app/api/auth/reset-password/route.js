import { NextResponse } from "next/server";
import crypto from "crypto";
import { getDb, ensureIndexes } from "@/lib/db";
import { hashPassword } from "@/lib/passwords";

export async function POST(request) {
  try {
    const body = await request.json();
    const token = body?.token;
    const email = body?.email?.toLowerCase().trim();
    const newPassword = body?.newPassword;

    if (!token || !email || !newPassword) {
      return NextResponse.json({ error: "Token, email, and new password are required." }, { status: 400 });
    }
    if (newPassword.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    // Only accept hex tokens produced by our generator.
    if (!/^[a-f0-9]{64}$/i.test(String(token))) {
      return NextResponse.json({ error: "Invalid reset token." }, { status: 400 });
    }

    await ensureIndexes();

    const db = await getDb();
    const now = new Date();

    const resetDoc = await db.collection("verification_tokens").findOne({
      identifier: email,
      token: String(token),
      type: "password-reset",
    });

    if (!resetDoc) {
      return NextResponse.json({ error: "Invalid or expired reset token." }, { status: 400 });
    }

    if (resetDoc.expiresAt && new Date(resetDoc.expiresAt).getTime() < now.getTime()) {
      await db.collection("verification_tokens").deleteOne({
        identifier: email,
        token: String(token),
      });
      return NextResponse.json({ error: "Reset token expired. Please request a new one." }, { status: 400 });
    }

    const hashedPassword = await hashPassword(newPassword);

    const userRes = await db.collection("users").updateOne(
      { email },
      { $set: { hashedPassword, updatedAt: new Date() } }
    );

    if (!userRes.matchedCount) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    await db.collection("verification_tokens").deleteOne({
      identifier: email,
      token: String(token),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: "Unable to reset password." }, { status: 500 });
  }
}

