import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { RoleName } from "@prisma/client";
import { writeAuditLog } from "./permissions";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: RoleName;
      roleLabel: string;
    } & DefaultSession["user"];
  }

  interface User {
    role: RoleName;
    roleLabel: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const rl = checkRateLimit(`login:email:${parsed.data.email}`, 10, 5 * 60_000);
        if (!rl.allowed) {
          await writeAuditLog({
            action: "USER_LOGIN_RATE_LIMITED",
            entityType: "Session",
            details: { email: parsed.data.email },
          });
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { role: true },
        });

        if (!user || user.deletedAt || !user.isActive || !user.passwordHash) {
          await writeAuditLog({
            action: "USER_LOGIN_FAILED",
            entityType: "Session",
            details: { email: parsed.data.email, reason: "inactive_or_missing" },
          });
          return null;
        }

        const isValidPassword = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash
        );
        if (!isValidPassword) {
          await writeAuditLog({
            userId: user.id,
            action: "USER_LOGIN_FAILED",
            entityType: "Session",
            entityId: user.id,
            details: { email: parsed.data.email, reason: "invalid_password" },
          });
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role.name,
          roleLabel: user.role.label,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.role = user.role;
        token.roleLabel = user.roleLabel;
        token.revoked = false;
        return token;
      }

      if (token.sub && typeof process !== "undefined" && process.env.DATABASE_URL) {
        try {
          const liveUser = await prisma.user.findUnique({
            where: { id: token.sub },
            select: {
              isActive: true,
              deletedAt: true,
              role: { select: { name: true, label: true } },
            },
          });
          if (!liveUser || liveUser.deletedAt || !liveUser.isActive) {
            return null;
          }
          token.role = liveUser.role.name;
          token.roleLabel = liveUser.role.label;
          token.revoked = false;
        } catch {
          // Keep token intact on transient DB hiccup so valid sessions don't randomly drop
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (!token || !token.sub || token.revoked) {
        return { ...session, user: undefined as never };
      }
      if (session.user && token.sub) {
        session.user.id = token.sub;
        session.user.role = (token.role as RoleName) ?? RoleName.ATTENDEE;
        session.user.roleLabel = (token.roleLabel as string) ?? "Attendee";
      }
      return session;
    },
  },
  events: {
    async signIn({ user }) {
      await writeAuditLog({
        userId: user.id ?? null,
        action: "USER_LOGIN",
        entityType: "Session",
        entityId: user.id ?? null,
        details: { email: user.email, role: user.role },
      });
    },
    async signOut(message) {
      const sub = "token" in message ? message.token?.sub : undefined;
      await writeAuditLog({
        userId: sub ?? null,
        action: "USER_LOGOUT",
        entityType: "Session",
        entityId: sub ?? null,
      });
    },
  },
});

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { role: true, attendeeProfile: true },
  });

  if (!user || user.deletedAt || !user.isActive) return null;
  return user;
}
