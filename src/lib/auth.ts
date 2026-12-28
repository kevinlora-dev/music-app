import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import {
  findFixedAccount, FIXED_ACCOUNTS, FIXED_ACCOUNTS_VERSION, getFixedPasswordHash,
} from "@/lib/fixed-accounts";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/" },
  providers: [
    CredentialsProvider({
      name: "Usuario y contraseña",
      credentials: {
        username: { label: "Usuario", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null;
        const account = findFixedAccount(credentials.username);
        if (!account) return null;
        const user = await prisma.user.findUnique({ where: { email: account.email } });
        if (!user || !user.active || user.role !== account.role ||
            user.password !== getFixedPasswordHash()) return null;
        if (!(await bcrypt.compare(credentials.password, user.password))) return null;
        return { id: user.id, name: account.username, role: account.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.fixedAccountsVersion = FIXED_ACCOUNTS_VERSION;
      }
      // Reject sessions from the old email login, including old administrators.
      if (token.fixedAccountsVersion !== FIXED_ACCOUNTS_VERSION || !token.id) {
        throw new Error("Sesión anterior: vuelve a iniciar sesión");
      }
      const current = await prisma.user.findUnique({ where: { id: token.id } });
      const account = FIXED_ACCOUNTS.find((item) => item.email === current?.email);
      if (!current?.active || !account || current.role !== account.role ||
          current.password !== getFixedPasswordHash()) {
        throw new Error("Acceso no disponible");
      }
      token.name = account.username;
      token.role = account.role;
      delete token.email;
      return token;
    },
    async session({ session, token }) {
      session.user = { id: token.id, name: token.name!, role: token.role };
      return session;
    },
  },
};
