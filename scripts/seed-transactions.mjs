import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.DATABASE_URL;
if (!uri) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const dbName = process.env.MONGODB_DB;

const PROVIDERS_FROM = ["Skrill", "Neteller", "Payoneer", "MoneyGo"];
const PROVIDERS_TO = ["bKash", "Nagad", "Rocket", "Bank"];
const STATUSES = ["Completed", "Pending", "Failed"];
const REVIEW_TAGS = ["Fast", "Secure", "Great rate", "Friendly support", "Smooth process"];

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomDateWithin(days) {
  const now = new Date();
  const offset = randomInt(0, days);
  const date = new Date(now);
  date.setDate(now.getDate() - offset);
  date.setHours(randomInt(0, 23), randomInt(0, 59), randomInt(0, 59), 0);
  return date;
}

function buildReview() {
  const rating = randomInt(4, 5);
  const tags = [randomItem(REVIEW_TAGS)];
  if (Math.random() > 0.6) tags.push(randomItem(REVIEW_TAGS));
  return {
    rating,
    tags,
    comment: "Smooth and secure transaction.",
    createdAt: new Date(),
  };
}

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = dbName ? client.db(dbName) : client.db();

  const usersCol = db.collection("users");
  const transactionsCol = db.collection("transactions");
  const ratesCol = db.collection("rates");

  let users = await usersCol.find({ role: "user" }).limit(3).toArray();

  if (users.length === 0) {
    const hashedPassword = await bcrypt.hash("Demo1234!", 10);
    const now = new Date();
    const demoUser = {
      _id: new ObjectId(),
      name: "Demo User",
      email: "demo@exonpay.com",
      role: "user",
      status: "active",
      hashedPassword,
      bonusRate: 2.5,
      balance: 0,
      reserved: 0,
      bonus: 0,
      createdAt: now,
      updatedAt: now,
    };

    await usersCol.insertOne(demoUser);
    users = [demoUser];
    console.log("Created demo user: demo@exonpay.com / Demo1234!");
  }

  await usersCol.updateMany(
    { _id: { $in: users.map((user) => user._id) } },
    {
      $set: {
        bonusRate: 2.5,
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    }
  );

  const rateCount = await ratesCol.countDocuments();
  if (rateCount === 0) {
    const now = new Date();
    await ratesCol.insertMany([
      { pair: "USD/BDT", rate: 117.6, fee: 2.0, active: true, createdAt: now, updatedAt: now },
      { pair: "USD/INR", rate: 82.5, fee: 1.8, active: true, createdAt: now, updatedAt: now },
      { pair: "USD/PKR", rate: 303.5, fee: 2.2, active: true, createdAt: now, updatedAt: now },
    ]);
    console.log("Seeded default rates.");
  }

  const seedCount = 60;
  const transactions = [];

  for (let i = 0; i < seedCount; i += 1) {
    const amount = randomInt(20, 500);
    const rate = randomInt(1100, 1230) / 10;
    const status = randomItem(STATUSES);
    const createdAt = randomDateWithin(30);
    const user = randomItem(users);
    const referenceId = `TX-${1000 + i}`;

    const tx = {
      _id: new ObjectId(),
      referenceId,
      userId: user._id,
      from: { provider: randomItem(PROVIDERS_FROM) },
      to: { provider: randomItem(PROVIDERS_TO) },
      amount,
      currency: "USD",
      receive: Math.round(amount * rate),
      status,
      createdAt,
      updatedAt: createdAt,
    };

    if (status === "Completed" && Math.random() > 0.6) {
      tx.review = buildReview();
    }

    transactions.push(tx);
  }

  await transactionsCol.insertMany(transactions);

  const summary = await transactionsCol
    .aggregate([
      { $match: { userId: { $in: users.map((user) => user._id) } } },
      {
        $group: {
          _id: "$userId",
          completed: {
            $sum: {
              $cond: [{ $eq: ["$status", "Completed"] }, "$receive", 0],
            },
          },
          pending: {
            $sum: {
              $cond: [{ $eq: ["$status", "Pending"] }, "$receive", 0],
            },
          },
        },
      },
    ])
    .toArray();

  for (const item of summary) {
    const balance = Number(item.completed || 0);
    const reserved = Number(item.pending || 0);
    const bonus = Math.round(balance * 0.025);
    await usersCol.updateOne(
      { _id: item._id },
      {
        $set: {
          balance,
          reserved,
          bonus,
          updatedAt: new Date(),
        },
      }
    );
  }

  await transactionsCol.createIndex({ userId: 1, createdAt: -1 });
  await transactionsCol.createIndex({ userId: 1, status: 1, createdAt: -1 });
  await transactionsCol.createIndex({ referenceId: 1 });

  console.log(`Inserted ${transactions.length} transactions.`);
  await client.close();
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
