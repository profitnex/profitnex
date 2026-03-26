import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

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

    return NextResponse.json({ exists: true });
  } catch (error) {
    return NextResponse.json({ error: "Unable to process request." }, { status: 500 });
  }
}

