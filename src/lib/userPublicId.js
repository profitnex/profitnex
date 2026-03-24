const USER_PUBLIC_ID_PREFIX = "USR";

export function createUserPublicIdCandidate() {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${USER_PUBLIC_ID_PREFIX}-${Date.now().toString(36).toUpperCase()}-${randomPart}`;
}

export async function ensureUserPublicId(db, user) {
  if (!user?._id) return null;
  if (user.publicUserId) return user.publicUserId;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = createUserPublicIdCandidate();
    const existing = await db.collection("users").findOne({ publicUserId: candidate }, { projection: { _id: 1 } });
    if (existing) {
      continue;
    }

    await db.collection("users").updateOne(
      { _id: user._id, publicUserId: { $exists: false } },
      { $set: { publicUserId: candidate, updatedAt: new Date() } }
    );

    return candidate;
  }

  throw new Error("Unable to generate public user ID.");
}
