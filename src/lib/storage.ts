import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

export async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export function uploadsPath(filename: string) {
  return path.join(UPLOADS_DIR, filename);
}

export async function saveUpload(file: File): Promise<{
  storedName: string;
  size: number;
}> {
  await ensureUploadsDir();
  const ext = path.extname(file.name) || ".pdf";
  const safe = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(uploadsPath(safe), buffer);
  return { storedName: safe, size: buffer.byteLength };
}

export async function deleteUpload(storedName: string) {
  try {
    await fs.unlink(uploadsPath(storedName));
  } catch (e: any) {
    if (e?.code !== "ENOENT") throw e;
  }
}

export async function readUpload(storedName: string): Promise<Buffer> {
  return fs.readFile(uploadsPath(storedName));
}
