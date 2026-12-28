import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { Prisma } from "@prisma/client";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveUpload, deleteUpload } from "@/lib/storage";

const INSTRUMENTOS = ["VIOLIN", "GUITARRA", "PIANO", "VOZ", "OTRO"] as const;
const DIFICULTADES = ["PRINCIPIANTE", "INTERMEDIO", "AVANZADO"] as const;

const schema = z.object({
  titulo: z.string().trim().min(1, "Título requerido").max(200),
  compositor: z.string().trim().max(200).optional().nullable(),
  arreglista: z.string().trim().max(200).optional().nullable(),
  instrumento: z.enum(INSTRUMENTOS),
  tonalidad: z.string().trim().max(20).optional().nullable(),
  tempo: z.string().trim().max(50).optional().nullable(),
  dificultad: z.enum(DIFICULTADES),
  descripcion: z.string().trim().max(2000).optional().nullable(),
  paginas: z.number().int().positive().optional().nullable(),
});

const MAX_BYTES = 20 * 1024 * 1024;

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("archivo");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Adjunta un archivo PDF" },
      { status: 400 }
    );
  }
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

  const paginasRaw = form.get("paginas");
  const parsed = schema.safeParse({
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

  const { storedName, size } = await saveUpload(file);

  try {
    const created = await prisma.partitura.create({
      data: {
        ...parsed.data,
        archivo: storedName,
        archivoOriginal: file.name,
        tamanio: size,
        uploadedById: session.user.id,
      },
    });
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err) {
    // El archivo ya está en disco; si la BD falla, lo borramos para no dejar huérfanos
    await deleteUpload(storedName).catch(() => {});
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2003"
    ) {
      return NextResponse.json(
        {
          error:
            "Tu sesión apunta a un usuario que ya no existe. Cierra sesión y vuelve a entrar.",
        },
        { status: 401 }
      );
    }
    console.error("Error creando partitura:", err);
    return NextResponse.json(
      { error: "Error al guardar la partitura" },
      { status: 500 }
    );
  }
}
