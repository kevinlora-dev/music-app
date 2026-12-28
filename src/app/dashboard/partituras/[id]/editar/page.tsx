import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ChevronLeft } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PartituraForm } from "@/components/partitura-form";

export default async function EditarPartituraPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  if (session.user.role !== "ADMIN") redirect("/dashboard");

  const { id } = await params;
  const partitura = await prisma.partitura.findUnique({ where: { id } });
  if (!partitura) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={`/dashboard/partituras/${id}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Volver a la partitura
      </Link>

      <header>
        <div className="text-xs uppercase tracking-[0.25em] text-gold-700 dark:text-gold-300">
          Editar partitura
        </div>
        <h1 className="mt-2 font-serif text-4xl leading-tight tracking-tight">
          {partitura.titulo}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Modifica los datos o reemplaza el archivo PDF. Si dejas el archivo
          vacío, se conserva el actual.
        </p>
      </header>

      <PartituraForm
        initial={{
          id: partitura.id,
          titulo: partitura.titulo,
          compositor: partitura.compositor,
          arreglista: partitura.arreglista,
          instrumento: partitura.instrumento,
          tonalidad: partitura.tonalidad,
          tempo: partitura.tempo,
          dificultad: partitura.dificultad,
          descripcion: partitura.descripcion,
          paginas: partitura.paginas,
          archivoOriginal: partitura.archivoOriginal,
          tamanio: partitura.tamanio,
        }}
      />
    </div>
  );
}
