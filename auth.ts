import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { database } from "./app/lib/database";
import { authSchema } from "./app/lib/auth-schema";

const ADMIN_EMAIL = "eduvanta03@gmail.com";
const ADMIN_SESSION_MAX_AGE = 90 * 24 * 60 * 60;
const STUDENT_SESSION_MAX_AGE = 30 * 24 * 60 * 60;

const drizzleAdapter = DrizzleAdapter(database, authSchema);

// Keep the normal 30-day student session while giving the one verified
// administrator a 90-day rolling session. The email is checked server-side
// against the database user; a typed email address alone grants no access.
const adapter = {
  ...drizzleAdapter,
  async createSession(data: { sessionToken: string; userId: string; expires: Date }) {
    const user = await drizzleAdapter.getUser?.(data.userId);
    const isAdmin = user?.email?.trim().toLowerCase() === ADMIN_EMAIL;
    const maxAge = isAdmin ? ADMIN_SESSION_MAX_AGE : STUDENT_SESSION_MAX_AGE;
    return drizzleAdapter.createSession!({
      ...data,
      expires: new Date(Date.now() + maxAge * 1000),
    });
  },
  async updateSession(data: { sessionToken: string; expires?: Date; userId?: string }) {
    const current = await drizzleAdapter.getSessionAndUser?.(data.sessionToken);
    if (!current) return drizzleAdapter.updateSession!(data);
    const isAdmin = current.user.email?.trim().toLowerCase() === ADMIN_EMAIL;
    const maxAge = isAdmin ? ADMIN_SESSION_MAX_AGE : STUDENT_SESSION_MAX_AGE;
    return drizzleAdapter.updateSession!({
      ...data,
      expires: new Date(Date.now() + maxAge * 1000),
    });
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      // Always let users choose which Google account to use, especially
      // when switching accounts inside an installed EduVanta PWA.
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "database",
    // The adapter above enforces the shorter student expiry and longer
    // administrator expiry independently.
    maxAge: ADMIN_SESSION_MAX_AGE,
    updateAge: 24 * 60 * 60,
  },
  callbacks: {
    // Auth.js does not expose the database user ID on the default session.
    // EduVanta's private student features need this ID to scope each student's data.
    session({ session, user }) {
      if (session.user) session.user.id = user.id;
      return session;
    },
  },
  trustHost: true,
});
