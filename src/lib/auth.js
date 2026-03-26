import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { clientPromise, getDb } from "@/lib/db";
import { verifyPassword } from "@/lib/passwords";
import { ensureUserPublicId } from "@/lib/userPublicId";

async function hydrateTokenUser(db, token, user) {
  const lookup = user?.id
    ? { _id: user.id }
    : token?.id
      ? { _id: token.id }
      : token?.sub
        ? { _id: token.sub }
      : token?.email
        ? { email: token.email }
        : null;

  if (!lookup) {
    return { token, dbUser: null };
  }

  const query = lookup._id ? { _id: typeof lookup._id === "string" ? lookup._id : lookup._id } : { email: lookup.email };
  let dbUser = null;

  if (query._id) {
    const { ObjectId } = await import("mongodb");
    try {
      dbUser = await db.collection("users").findOne({ _id: new ObjectId(query._id) });
    } catch {
      dbUser = null;
    }
  } else {
    dbUser = await db.collection("users").findOne({ email: query.email });
  }

  if (!dbUser) {
    return { token, dbUser: null };
  }

  const publicUserId = await ensureUserPublicId(db, dbUser);

  token.id = dbUser._id.toString();
  token.role = dbUser.role || user?.role || "user";
  token.publicUserId = publicUserId;

  return { token, dbUser: { ...dbUser, publicUserId } };
}

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise, {
    databaseName: process.env.MONGODB_DB,
  }),
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase().trim();
        const password = credentials?.password;
        const remember = Boolean(credentials?.remember);

        if (!email || !password) {
          return null;
        }

        const db = await getDb();
        const user = await db.collection("users").findOne({ email });
        if (!user?.hashedPassword) {
          return null;
        }

        const valid = await verifyPassword(password, user.hashedPassword);
        if (!valid) {
          return null;
        }

        const publicUserId = await ensureUserPublicId(db, user);

        return {
          id: user._id.toString(),
          name: user.name || null,
          email: user.email || null,
          image: user.image || null,
          role: user.role || "user",
          publicUserId,
          remember,
        };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn() {
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "user";
        token.publicUserId = user.publicUserId || token.publicUserId;
        token.remember = Boolean(user.remember);
      }

      const db = await getDb();
      const hydrated = await hydrateTokenUser(db, token, user);
      return hydrated.token;
    },
    async session({ session, token }) {
      if (session.user && token?.id) {
        session.user.id = token.id;
      }
      if (session.user && token?.role) {
        session.user.role = token.role;
      }
      if (session.user && token?.publicUserId) {
        session.user.publicUserId = token.publicUserId;
      }
      return session;
    },
  },
};

export default NextAuth(authOptions);
