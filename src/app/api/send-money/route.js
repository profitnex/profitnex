import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getToken } from "next-auth/jwt";
import { ensureIndexes, getDb, withTransaction } from "@/lib/db";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function createTransferReference() {
  return `TR-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
}

async function executeTransfer({ db, senderId, recipientPublicUserId, amount, note, session }) {
  const users = db.collection("users");
  const transactions = db.collection("transactions");

  const [sender, recipient] = await Promise.all([
    users.findOne({ _id: senderId }, session ? { session } : undefined),
    users.findOne({ publicUserId: recipientPublicUserId }, session ? { session } : undefined),
  ]);

  if (!sender) {
    throw new Error("Sender account not found.");
  }

  if (!recipient) {
    throw new Error("Recipient user ID was not found.");
  }

  if (String(sender._id) === String(recipient._id)) {
    throw new Error("You cannot send money to your own account.");
  }

  const senderBalance = Number(sender.balance || 0);
  if (senderBalance < amount) {
    throw new Error("Insufficient balance.");
  }

  const referenceId = createTransferReference();
  const now = new Date();

  await Promise.all([
    users.updateOne(
      { _id: sender._id },
      { $inc: { balance: -amount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    ),
    users.updateOne(
      { _id: recipient._id },
      { $inc: { balance: amount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    ),
    transactions.insertMany(
      [
        {
          referenceId,
          userId: sender._id,
          category: "send_money",
          direction: "send",
          platform: "Send Money",
          from: sender.publicUserId || sender.email || "Sender",
          to: recipient.publicUserId,
          localMethod: recipient.name || recipient.publicUserId,
          amount,
          currency: "USD",
          rate: 1,
          fee: 0,
          receive: amount,
          payoutNumber: recipient.publicUserId,
          transactionId: referenceId,
          note,
          status: "Completed",
          createdAt: now,
          updatedAt: now,
        },
        {
          referenceId: `${referenceId}-IN`,
          userId: recipient._id,
          category: "send_money",
          direction: "receive",
          platform: "Send Money",
          from: sender.publicUserId || sender.email || "Sender",
          to: recipient.publicUserId,
          localMethod: sender.name || sender.publicUserId || "Sender",
          amount,
          currency: "USD",
          rate: 1,
          fee: 0,
          receive: amount,
          payoutNumber: sender.publicUserId || "",
          transactionId: referenceId,
          note: note || `Received from ${sender.publicUserId || sender.email || "user"}`,
          status: "Completed",
          createdAt: now,
          updatedAt: now,
        },
      ],
      session ? { session } : undefined
    ),
  ]);

  return {
    referenceId,
    recipientName: recipient.name || "User",
    recipientPublicUserId: recipient.publicUserId,
  };
}

export async function POST(request) {
  const token = await getToken({ req: request });
  if (!token?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const senderId = toObjectId(token.id);
  if (!senderId) {
    return NextResponse.json({ error: "Invalid user." }, { status: 400 });
  }

  const body = await request.json();
  const recipientPublicUserId = String(body?.recipientPublicUserId || "").trim().toUpperCase();
  const note = String(body?.note || "").trim();
  const amount = Number(body?.amount || 0);

  if (!recipientPublicUserId) {
    return NextResponse.json({ error: "Recipient user ID is required." }, { status: 400 });
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Enter a valid amount." }, { status: 400 });
  }

  await ensureIndexes();

  try {
    const result = await withTransaction(async ({ db, session }) => executeTransfer({
      db,
      senderId,
      recipientPublicUserId,
      amount,
      note,
      session,
    }));

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error?.message || "Unable to send money.";
    if (
      message === "Sender account not found." ||
      message === "Recipient user ID was not found." ||
      message === "You cannot send money to your own account." ||
      message === "Insufficient balance."
    ) {
      return NextResponse.json({ error: message }, { status: 400 });
    }

    try {
      const db = await getDb();
      const result = await executeTransfer({
        db,
        senderId,
        recipientPublicUserId,
        amount,
        note,
      });

      return NextResponse.json({ ok: true, ...result });
    } catch (fallbackError) {
      return NextResponse.json({ error: fallbackError?.message || "Unable to send money." }, { status: 400 });
    }
  }
}
