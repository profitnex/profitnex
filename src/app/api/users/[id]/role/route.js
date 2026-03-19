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

const ALLOWED_ROLES = ["user", "manager", "admin"];

export async function PATCH(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const userId = toObjectId(resolvedParams?.id);
  if (!userId) {
    return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
  }

  const body = await request.json();
  const role = body?.role;

  if (!ALLOWED_ROLES.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  if (token.role === "manager" && role === "admin") {
    return NextResponse.json({ error: "Managers cannot assign admin role." }, { status: 403 });
  }

  const db = await getDb();
  const users = db.collection("users");
  const target = await users.findOne({ _id: userId });

  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (token.role === "manager" && target.role === "admin") {
    return NextResponse.json({ error: "Managers cannot change admin users." }, { status: 403 });
  }

  await users.updateOne(
    { _id: userId },
    { $set: { role, updatedAt: new Date() } }
  );

  await db.collection("user_audit").insertOne({
    userId,
    action: "role_updated",
    from: target.role || "user",
    to: role,
    note: "Role update",
    createdAt: new Date(),
    by: { id: token.id || null, email: token.email || null, role: token.role || null },
  });

  return NextResponse.json({ ok: true });
}
