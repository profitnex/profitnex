import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { withTransaction } from "@/lib/db";
import { approvePendingTransaction } from "@/lib/transactionApproval";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

export async function POST(request, { params }) {
  const resolvedParams = await params;
  const token = await getToken({ req: request });
  if (!token || !["admin", "manager"].includes(token.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const recordId = toObjectId(resolvedParams?.id);
  if (!recordId) {
    return NextResponse.json({ error: "Invalid transaction id" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const note = body?.note?.trim() || "";

  try {
    await withTransaction(async ({ db, session }) =>
      approvePendingTransaction({
        db,
        recordId,
        note,
        actor: {
          id: token.id,
          role: token.role,
          email: token.email,
        },
        session,
      })
    );
  } catch (error) {
    const message = error?.message || "Unable to approve transaction.";
    if (
      message === "Transaction not found or not pending." ||
      message === "User does not have enough available balance." ||
      message === "Sender does not have enough available balance." ||
      message === "Send money request is missing user information." ||
      message === "Sender or recipient account was not found." ||
      message === "Transaction user is invalid." ||
      message === "Transaction user not found."
    ) {
      return NextResponse.json({ error: message }, { status: 409 });
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
