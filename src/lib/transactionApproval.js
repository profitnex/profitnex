import { ObjectId } from "mongodb";

function toObjectId(value) {
  try {
    return new ObjectId(value);
  } catch {
    return null;
  }
}

function resolveBalanceDelta(transaction) {
  const amount = Number(transaction?.amount || 0);
  const receive = Number(transaction?.receive || 0);
  const category = String(transaction?.category || "").toLowerCase();
  const direction = String(transaction?.direction || "").toLowerCase();

  if (category === "send_money" || direction === "send") {
    return { amount, mode: "send_money" };
  }

  if (direction === "deposit" || direction === "buy") {
    return { amount: receive || amount, mode: "credit" };
  }

  if (direction === "withdraw" || direction === "sell") {
    return { amount: receive || amount, mode: "debit" };
  }

  return { amount: receive || amount, mode: "credit" };
}

export async function approvePendingTransaction({
  db,
  recordId,
  note = "",
  actor,
  session,
}) {
  const transactions = db.collection("transactions");
  const users = db.collection("users");
  const now = new Date();

  const transaction = await transactions.findOne(
    { _id: recordId, status: "Pending" },
    session ? { session } : undefined
  );

  if (!transaction) {
    throw new Error("Transaction not found or not pending.");
  }

  const actorInfo = {
    id: actor?.id || null,
    role: actor?.role || "admin",
    email: actor?.email || null,
  };

  if (transaction.category === "send_money") {
    const senderId = toObjectId(transaction.sendMoneyMeta?.senderUserId || transaction.userId);
    const recipientId = toObjectId(transaction.sendMoneyMeta?.recipientUserId);

    if (!senderId || !recipientId) {
      throw new Error("Send money request is missing user information.");
    }

    const [sender, recipient] = await Promise.all([
      users.findOne({ _id: senderId }, session ? { session } : undefined),
      users.findOne({ _id: recipientId }, session ? { session } : undefined),
    ]);

    if (!sender || !recipient) {
      throw new Error("Sender or recipient account was not found.");
    }

    const transferAmount = Number(transaction.amount || 0);
    if (Number(sender.balance || 0) < transferAmount) {
      throw new Error("Sender does not have enough available balance.");
    }

    const senderResult = await users.updateOne(
      { _id: sender._id, balance: { $gte: transferAmount } },
      { $inc: { balance: -transferAmount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    );

    if (!senderResult.matchedCount) {
      throw new Error("Sender does not have enough available balance.");
    }

    await users.updateOne(
      { _id: recipient._id },
      { $inc: { balance: transferAmount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    );

    await transactions.updateOne(
      { _id: recordId, status: "Pending" },
      {
        $set: {
          status: "Completed",
          approvedAt: now,
          updatedAt: now,
          approvedBy: actorInfo,
        },
        $push: {
          audit: {
            action: "approved",
            note,
            by: actorInfo,
            at: now,
          },
        },
      },
      session ? { session } : undefined
    );

    await transactions.insertOne(
      {
        referenceId: `${transaction.referenceId}-IN`,
        relatedReferenceId: transaction.referenceId,
        userId: recipient._id,
        category: "send_money",
        direction: "receive",
        platform: "Send Money",
        from: sender.publicUserId || sender.email || "Sender",
        to: recipient.publicUserId || transaction.to || "Recipient",
        localMethod: sender.name || sender.publicUserId || "Sender",
        amount: transferAmount,
        currency: transaction.currency || "USD",
        rate: 1,
        fee: 0,
        receive: transferAmount,
        payoutNumber: sender.publicUserId || "",
        transactionId: transaction.transactionId || transaction.referenceId,
        note: transaction.note || `Received from ${sender.publicUserId || sender.email || "user"}`,
        status: "Completed",
        approvedAt: now,
        approvedBy: actorInfo,
        createdAt: now,
        updatedAt: now,
      },
      session ? { session } : undefined
    );

    return { transaction };
  }

  const userId = toObjectId(transaction.userId);
  if (!userId) {
    throw new Error("Transaction user is invalid.");
  }

  const user = await users.findOne({ _id: userId }, session ? { session } : undefined);
  if (!user) {
    throw new Error("Transaction user not found.");
  }

  const balanceEffect = resolveBalanceDelta(transaction);

  if (balanceEffect.mode === "debit") {
    const debitResult = await users.updateOne(
      { _id: userId, balance: { $gte: balanceEffect.amount } },
      { $inc: { balance: -balanceEffect.amount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    );

    if (!debitResult.matchedCount) {
      throw new Error("User does not have enough available balance.");
    }
  } else {
    await users.updateOne(
      { _id: userId },
      { $inc: { balance: balanceEffect.amount }, $set: { updatedAt: now } },
      session ? { session } : undefined
    );
  }

  const result = await transactions.updateOne(
    { _id: recordId, status: "Pending" },
    {
      $set: {
        status: "Completed",
        approvedAt: now,
        updatedAt: now,
        approvedBy: actorInfo,
        balanceEffect,
      },
      $push: {
        audit: {
          action: "approved",
          note,
          by: actorInfo,
          at: now,
        },
      },
    },
    session ? { session } : undefined
  );

  if (!result.matchedCount) {
    throw new Error("Transaction not found or not pending.");
  }

  return { transaction };
}
