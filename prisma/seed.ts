import { PrismaClient } from "@prisma/client";
import { FIXED_ACCOUNTS, getFixedPasswordHash } from "../src/lib/fixed-accounts";

const prisma = new PrismaClient();

async function main() {
  await prisma.$transaction(async (tx) => {
    const accounts = [];
    for (const account of FIXED_ACCOUNTS) {
      const data = {
        name: account.username,
        role: account.role,
        active: true,
        password: getFixedPasswordHash(),
      };
      accounts.push(await tx.user.upsert({
        where: { email: account.email },
        update: data,
        create: { ...data, email: account.email },
      }));
    }
    const [admin, musician] = accounts;
    const obsolete = { notIn: accounts.map((account) => account.id) };
    // Preserve existing PDFs and download history before removing old accounts.
    await tx.partitura.updateMany({
      where: { uploadedById: obsolete }, data: { uploadedById: admin.id },
    });
    await tx.descarga.updateMany({
      where: { userId: obsolete }, data: { userId: musician.id },
    });
    await tx.user.deleteMany({ where: { id: obsolete } });
  });
  console.log("Accesos configurados: Admin (administrador) y Músico (consulta).");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
}).finally(() => prisma.$disconnect());
