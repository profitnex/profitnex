import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

const ALLOWED_ROLES = ["user", "manager", "admin"];

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function PATCH(request) {
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const role = body?.role;
  const ids = Array.isArray(body?.ids) ? body.ids : [];

  if (!ALLOWED_ROLES.includes(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  if (token.role === "manager" && role === "admin") {
    return NextResponse.json({ error: "Managers cannot assign admin role." }, { status: 403 });
  }

  const objectIds = ids.map(toObjectId).filter(Boolean);
  if (!objectIds.length) {
    return NextResponse.json({ error: "No users selected." }, { status: 400 });
  }

  const db = await getDb();
  const users = db.collection("users");

  const targets = await users.find({ _id: { $in: objectIds } }).toArray();
  const now = new Date();

  const filteredTargets = targets.filter((user) => {
    if (token.role === "manager" && user.role === "admin") {
      return false;
    }
    return true;
  });

  const updateIds = filteredTargets.map((user) => user._id);
  if (!updateIds.length) {
    return NextResponse.json({ error: "No eligible users to update." }, { status: 400 });
  }

  await users.updateMany({ _id: { $in: updateIds } }, { $set: { role, updatedAt: now } });

  const auditEntries = filteredTargets.map((user) => ({
    userId: user._id,
    action: "role_updated",
    from: user.role || "user",
    to: role,
    note: "Bulk role update",
    createdAt: now,
    by: { id: token.id || null, email: token.email || null, role: token.role || null },
  }));

  if (auditEntries.length) {
    await db.collection("user_audit").insertMany(auditEntries);
  }

  return NextResponse.json({ ok: true, updated: updateIds.length });
}
