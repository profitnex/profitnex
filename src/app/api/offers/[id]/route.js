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

export async function PATCH(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const offerId = toObjectId((await params).id);
  if (!offerId) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  const body = await request.json();
  const offer = normalizeOffer(body);
  if (!offer.title || !offer.description) {
    return NextResponse.json({ error: "Title and description are required." }, { status: 400 });
  }

  const db = await getDb();
  const now = new Date();
  await db.collection("offers").updateOne(
    { _id: offerId },
    {
      $set: {
        ...offer,
        updatedAt: now,
        updatedBy: { id: token.id || null, email: token.email || null },
      },
    }
  );

  const doc = await db.collection("offers").findOne({ _id: offerId });
  return NextResponse.json({ ok: true, item: mapOffer(doc) });
}

export async function DELETE(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || token.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const offerId = toObjectId((await params).id);
  if (!offerId) {
    return NextResponse.json({ error: "Invalid offer id." }, { status: 400 });
  }

  const db = await getDb();
  await db.collection("offers").deleteOne({ _id: offerId });
  return NextResponse.json({ ok: true });
}
