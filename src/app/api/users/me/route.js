import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function PATCH(request) {
  const token = await getToken({ req: request });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = toObjectId(token.id);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user" }, { status: 400 });
  }

  const body = await request.json();
  const name = body?.name?.trim() || null;
  const phone = body?.phone?.trim() || null;
  const country = body?.country?.trim() || null;
  const bkashNumber = body?.bkashNumber?.trim() || null;
  const nagadNumber = body?.nagadNumber?.trim() || null;

  if (name && name.length > 120) {
    return NextResponse.json({ error: "Name is too long." }, { status: 400 });
  }
  if (phone && phone.length > 40) {
    return NextResponse.json({ error: "Phone is too long." }, { status: 400 });
  }
  if (country && country.length > 80) {
    return NextResponse.json({ error: "Country is too long." }, { status: 400 });
  }
  if (bkashNumber && bkashNumber.length > 40) {
    return NextResponse.json({ error: "bKash number is too long." }, { status: 400 });
  }
  if (nagadNumber && nagadNumber.length > 40) {
    return NextResponse.json({ error: "Nagad number is too long." }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection("users");

  const update = {
    ...(name !== null ? { name } : {}),
    ...(phone !== null ? { phone } : {}),
    ...(country !== null ? { country } : {}),
    ...(bkashNumber !== null ? { bkashNumber } : {}),
    ...(nagadNumber !== null ? { nagadNumber } : {}),
    updatedAt: new Date(),
  };

  await users.updateOne({ _id: userId }, { $set: update });

  return NextResponse.json({ ok: true });
}
