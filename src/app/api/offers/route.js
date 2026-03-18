import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { getDb } from "@/lib/db";

function mapOffer(doc) {
  return {
    id: doc._id?.toString(),
    title: doc.title || "",
    description: doc.description || "",
    badge: doc.badge || "",
    image: doc.image || "",
    ctaLabel: doc.ctaLabel || "",
    ctaHref: doc.ctaHref || "",
    status: doc.status || "draft",
    order: Number(doc.order || 0),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}

function normalizeOffer(body = {}) {
  return {
    title: String(body.title || "").trim(),
    description: String(body.description || "").trim(),
    badge: String(body.badge || "").trim(),
    image: String(body.image || "").trim(),
    ctaLabel: String(body.ctaLabel || "").trim(),
    ctaHref: String(body.ctaHref || "").trim(),
    status: String(body.status || "draft").trim().toLowerCase() === "published" ? "published" : "draft",
    order: Number(body.order || 0),
  };
}

export async function GET(request) {
  const token = await getToken({ req: request });
  const isPrivileged = token && ["admin", "manager"].includes(token.role);

  const db = await getDb();
  const filter = isPrivileged ? {} : { status: "published" };
  const items = await db.collection("offers").find(filter).sort({ order: 1, updatedAt: -1, _id: -1 }).toArray();
  return NextResponse.json({ items: items.map(mapOffer) });
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const offer = normalizeOffer(body);
  if (!offer.title || !offer.description) {
    return NextResponse.json({ error: "Title and description are required." }, { status: 400 });
  }

  const now = new Date();
  const db = await getDb();
  const doc = {
    ...offer,
    createdAt: now,
    updatedAt: now,
    createdBy: { id: token.id || null, email: token.email || null },
  };
  const result = await db.collection("offers").insertOne(doc);
  return NextResponse.json({ ok: true, item: mapOffer({ ...doc, _id: result.insertedId }) });
}
