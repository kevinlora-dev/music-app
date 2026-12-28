// Server-side account definitions. The email column is only an internal key
// retained for compatibility with the existing database, never a login field.
export const FIXED_ACCOUNTS_VERSION = 1;
export function getFixedPasswordHash() {
  const configured = process.env.MUSIC_APP_PASSWORD_HASH;
  // Base64 avoids dotenv expansion of the dollar signs in bcrypt hashes.
  const hash = configured?.startsWith("$2")
    ? configured
    : Buffer.from(configured ?? "", "base64").toString("utf8");
  if (!hash || !/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)) {
    throw new Error("Configura MUSIC_APP_PASSWORD_HASH en el entorno del servidor");
  }
  return hash;
}
export const FIXED_ACCOUNTS = [
  { username: "Admin", email: "admin@music-app.local", role: "ADMIN" },
  { username: "Músico", email: "musico@music-app.local", role: "MIEMBRO" },
] as const;

export function findFixedAccount(username: string) {
  const normalized = username.trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase();
  return FIXED_ACCOUNTS.find((account) =>
    account.username.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase() === normalized
  );
}
