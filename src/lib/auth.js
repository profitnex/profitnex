import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import { clientPromise, getDb } from "@/lib/db";
import { verifyPassword } from "@/lib/passwords";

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

        return {
          id: user._id.toString(),
          name: user.name || null,
          email: user.email || null,
          image: user.image || null,
          role: user.role || "user",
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
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role || "user";
      }

      if (!token.role && token.email) {
        const db = await getDb();
        const dbUser = await db.collection("users").findOne({ email: token.email });
        token.role = dbUser?.role || "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token?.id) {
        session.user.id = token.id;
      }
      if (session.user && token?.role) {
        session.user.role = token.role;
      }
      return session;
    },
  },
};

export default NextAuth(authOptions);


