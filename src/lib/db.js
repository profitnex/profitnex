import { MongoClient } from "mongodb";

const uri = process.env.DATABASE_URL;
if (!uri) {
  throw new Error("DATABASE_URL is not set");
}

const globalForMongo = globalThis;

const client = globalForMongo.mongoClient || new MongoClient(uri);
const clientPromise = globalForMongo.mongoClientPromise || client.connect();

if (process.env.NODE_ENV !== "production") {
  globalForMongo.mongoClient = client;
  globalForMongo.mongoClientPromise = clientPromise;
}

export { clientPromise };

export async function getDb() {
  const connectedClient = await clientPromise;
  const dbName = process.env.MONGODB_DB;
  return dbName ? connectedClient.db(dbName) : connectedClient.db();
}

export async function ensureIndexes() {
  if (globalForMongo.mongoIndexesPromise) {
    return globalForMongo.mongoIndexesPromise;
  }

  const promise = (async () => {
    const db = await getDb();
    await db.collection("users").createIndex({ email: 1 }, { unique: true, sparse: true });
    await db.collection("users").createIndex({ publicUserId: 1 }, { unique: true, sparse: true });
    await db.collection("accounts").createIndex(
      { provider: 1, providerAccountId: 1 },
      { unique: true }
    );
    await db.collection("sessions").createIndex({ sessionToken: 1 }, { unique: true });
    await db.collection("verification_tokens").createIndex(
      { identifier: 1, token: 1 },
      { unique: true }
    );
    await db.collection("transactions").createIndex({ userId: 1, createdAt: -1 });
    await db.collection("transactions").createIndex({ userId: 1, status: 1, createdAt: -1 });
    await db.collection("transactions").createIndex({ referenceId: 1 });
    await db.collection("rates").createIndex({ pair: 1 }, { unique: true });
    await db.collection("rates").createIndex({ active: 1, updatedAt: -1 });
    await db.collection("rates_history").createIndex({ rateId: 1, createdAt: -1 });
    await db.collection("user_audit").createIndex({ createdAt: -1 });
    await db.collection("user_audit").createIndex({ userId: 1, createdAt: -1 });
  })();

  if (process.env.NODE_ENV !== "production") {
    globalForMongo.mongoIndexesPromise = promise;
  }

  return promise;
}

export async function withTransaction(work) {
  const connectedClient = await clientPromise;
  const session = connectedClient.startSession();

  try {
    let result;
    await session.withTransaction(async () => {
      const db = await getDb();
      result = await work({ session, db });
    });
    return result;
  } finally {
    await session.endSession();
  }
}
