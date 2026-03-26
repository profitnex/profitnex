import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { ensureIndexes, withTransaction } from "@/lib/db";
import { hashPassword } from "@/lib/passwords";
import { createUserPublicIdCandidate } from "@/lib/userPublicId";

const ALLOWED_ROLES = ["user", "manager", "admin"];

export async function POST(request) {
  try {
    const body = await request.json();
    const name = body?.name?.trim();
    const email = body?.email?.toLowerCase().trim();
    const password = body?.password;
    const termsAccepted = Boolean(body?.termsAccepted);
    const requestedRole = body?.role;
    const setupKey = body?.setupKey || request.headers.get("x-admin-setup-key");

    const canSetRole =
      Boolean(process.env.ADMIN_SETUP_KEY) && setupKey === process.env.ADMIN_SETUP_KEY;

    if (!termsAccepted) {
      return NextResponse.json({ error: "You must accept the Terms of Service and Privacy Policy." }, { status: 400 });
    }

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    if (requestedRole && !canSetRole) {
      return NextResponse.json({ error: "Not allowed to set role." }, { status: 403 });
    }

    if (requestedRole && !ALLOWED_ROLES.includes(requestedRole)) {
      return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    }

    await ensureIndexes();

    const now = new Date();
    const user = {
      _id: new ObjectId(),
      name: name || null,
      email,
      emailVerified: null,
      image: null,
      role: requestedRole && canSetRole ? requestedRole : "user",
      status: "active",
      publicUserId: createUserPublicIdCandidate(),
      hashedPassword: await hashPassword(password),
      createdAt: now,
      updatedAt: now,
    };

    let result;
    try {
      result = await withTransaction(async ({ session, db }) => {
        const existing = await db.collection("users").findOne({ email }, { session });
        if (existing) {
          return { conflict: true };
        }

        await db.collection("users").insertOne(user, { session });
        return { userId: user._id.toString(), publicUserId: user.publicUserId };
      });
    } catch (txError) {
      const { getDb } = await import("@/lib/db");
      const db = await getDb();
      const existing = await db.collection("users").findOne({ email });
      if (existing) {
        result = { conflict: true };
      } else {
        try {
          await db.collection("users").insertOne(user);
          result = { userId: user._id.toString(), publicUserId: user.publicUserId };
        } catch (insertError) {
          if (insertError?.code === 11000) {
            result = { conflict: true };
          } else {
            throw insertError;
          }
        }
      }
    }

    if (result?.conflict) {
      return NextResponse.json({ error: "Email already in use." }, { status: 409 });
    }

    return NextResponse.json({ ok: true, userId: result.userId, publicUserId: result.publicUserId });
  } catch (error) {
    return NextResponse.json({ error: "Unable to register." }, { status: 500 });
  }
}
