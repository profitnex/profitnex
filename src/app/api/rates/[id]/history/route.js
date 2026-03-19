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

export async function GET(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rateId = toObjectId(resolvedParams?.id);
  if (!rateId) {
    return NextResponse.json({ error: "Invalid rate id" }, { status: 400 });
  }

  const db = await getDb();
  const items = await db
    .collection("rates_history")
    .find({ rateId })
    .sort({ createdAt: -1 })
    .limit(20)
    .toArray();

  return NextResponse.json({ items });
}
