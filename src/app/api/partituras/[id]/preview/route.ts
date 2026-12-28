import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readUpload } from "@/lib/storage";

// Sirve el PDF inline para previsualizar dentro de la app.
// Cualquier usuario autenticado puede ver; la descarga (attachment) la
// gestiona /api/partituras/[id]/download, disponible para Admin y Músico.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const partitura = await prisma.partitura.findUnique({ where: { id } });
  if (!partitura) {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }

  let buffer: Buffer;
  try {
    buffer = await readUpload(partitura.archivo);
  } catch {
    return NextResponse.json(
      { error: "Archivo no disponible" },
      { status: 404 }
    );
  }

  const filename = encodeURIComponent(partitura.archivoOriginal);
  const body = new Uint8Array(buffer);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(buffer.byteLength),
      "Content-Disposition": `inline; filename*=UTF-8''${filename}`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
