import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUpload, saveUpload } from "@/lib/storage";

const INSTRUMENTOS = ["VIOLIN", "GUITARRA", "PIANO", "VOZ", "OTRO"] as const;
const DIFICULTADES = ["PRINCIPIANTE", "INTERMEDIO", "AVANZADO"] as const;

const patchSchema = z.object({
  titulo: z.string().trim().min(1, "Título requerido").max(200),
  compositor: z.string().trim().max(200).nullable().optional(),
  arreglista: z.string().trim().max(200).nullable().optional(),
  instrumento: z.enum(INSTRUMENTOS),
  tonalidad: z.string().trim().max(20).nullable().optional(),
  tempo: z.string().trim().max(50).nullable().optional(),
  dificultad: z.enum(DIFICULTADES),
  descripcion: z.string().trim().max(2000).nullable().optional(),
  paginas: z.number().int().positive().nullable().optional(),
});

const MAX_BYTES = 20 * 1024 * 1024;

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const { id } = await params;
  const existing = await prisma.partitura.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }

  const form = await req.formData();
  const paginasRaw = form.get("paginas");
  const parsed = patchSchema.safeParse({
    titulo: form.get("titulo"),
    compositor: form.get("compositor") || null,
    arreglista: form.get("arreglista") || null,
    instrumento: form.get("instrumento"),
    tonalidad: form.get("tonalidad") || null,
    tempo: form.get("tempo") || null,
    dificultad: form.get("dificultad") || "INTERMEDIO",
    descripcion: form.get("descripcion") || null,
    paginas: paginasRaw ? Number(paginasRaw) : null,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 }
    );
  }

  // Reemplazo opcional de PDF
  const data: any = { ...parsed.data };
  let oldFileToDelete: string | null = null;
  const file = form.get("archivo");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "El archivo supera los 20 MB" },
        { status: 400 }
      );
    }
    if (
      !file.type.includes("pdf") &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Solo se aceptan archivos PDF" },
        { status: 400 }
      );
    }
    const saved = await saveUpload(file);
    data.archivo = saved.storedName;
    data.archivoOriginal = file.name;
    data.tamanio = saved.size;
    oldFileToDelete = existing.archivo;
  }

  await prisma.partitura.update({ where: { id }, data });
  if (oldFileToDelete) await deleteUpload(oldFileToDelete);

  return NextResponse.json({ id });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }
  const { id } = await params;
  const partitura = await prisma.partitura.findUnique({ where: { id } });
  if (!partitura) {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }
  await prisma.partitura.delete({ where: { id } });
  await deleteUpload(partitura.archivo);
  return NextResponse.json({ ok: true });
}
