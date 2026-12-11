import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { prisma } from "@/src/lib/prisma";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",

      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        try {
          if (
            !credentials?.email ||
            !credentials?.password
          ) {
            throw new Error(
              "Email and password are required"
            );
          }

          const user =
            await prisma.user.findUnique({
              where: {
                email:
                  credentials.email.trim().toLowerCase(),
              },
            });

          if (!user) {
            throw new Error(
              "User not found"
            );
          }

          const validPassword =
            await bcrypt.compare(
              credentials.password,
              user.passwordHash
            );

          if (!validPassword) {
            throw new Error(
              "Invalid email or password"
            );
          }

          // Email must be verified
          if (!user.emailVerified) {
            throw new Error(
              "Please verify your email first"
            );
          }

          // Admin approval required
          if (
            user.status !== "APPROVED"
          ) {
            throw new Error(
              "Your account is pending admin approval"
            );
          }

          // Account must be active
          if (!user.isActive) {
            throw new Error(
              "Account has been disabled"
            );
          }

          return {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
            role: user.role,
          };
        } catch (error) {
          console.error(
            "AUTH ERROR:",
            error
          );

          throw error;
        }
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({
      token,
      user,
    }) {
      if (user) {
        token.id = user.id;

        (token as any).role =
          (user as any).role;

        token.name = user.name;
      }

      return token;
    },

    async session({
      session,
      token,
    }) {
      if (session.user) {
        (session.user as any).id =
          token.id;

        (session.user as any).role =
          (token as any).role;

        session.user.name =
          token.name;
      }

      return session;
    },
  },

  pages: {
    signIn: "/login",
  },

  secret: process.env.NEXTAUTH_SECRET,
};