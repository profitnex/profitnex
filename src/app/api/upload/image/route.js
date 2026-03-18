import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export const runtime = "nodejs";

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.IMGBB_ID;
  if (!apiKey) {
    return NextResponse.json({ error: "IMGBB is not configured." }, { status: 500 });
  }

  const formData = await request.formData();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  if (file.size > 5_000_000) {
    return NextResponse.json({ error: "Image must be under 5MB." }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const base64 = Buffer.from(arrayBuffer).toString("base64");
  const payload = new FormData();
  payload.append("image", base64);
  payload.append("name", file.name || `proof-${Date.now()}`);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: payload,
  });

  const data = await response.json();
  if (!response.ok || !data?.success) {
    return NextResponse.json({ error: data?.error?.message || "Image upload failed." }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    url: data.data.url,
    displayUrl: data.data.display_url,
    deleteUrl: data.data.delete_url,
    thumbUrl: data.data.thumb?.url || "",
    title: data.data.title || file.name || "proof",
  });
}
