import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  CalendarDays,
  ChevronLeft,
  Download,
  Eye,
  FileText,
  Music,
  Pencil,
  User,
} from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { InstrumentTile, INSTRUMENT_META } from "@/components/instrument-icon";
import { DeletePartituraButton } from "@/components/delete-partitura-button";
import { PdfPreview } from "@/components/pdf-preview";
import { dificultadLabel, formatBytes } from "@/lib/utils";

export default async function PartituraDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/");
  const { id } = await params;

  const partitura = await prisma.partitura.findUnique({
    where: { id },
    include: {
      uploadedBy: { select: { name: true } },
      _count: { select: { descargas: true } },
    },
  });
  if (!partitura) notFound();

  const meta =
    INSTRUMENT_META[partitura.instrumento] ?? INSTRUMENT_META.OTRO;
  const isAdmin = session.user.role === "ADMIN";
  const previewUrl = `/api/partituras/${partitura.id}/preview`;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        Volver a la biblioteca
      </Link>

      {/* Hero */}
      <Card className="paper overflow-hidden">
        <div className="grid gap-8 p-8 md:grid-cols-[auto,1fr]">
          <div className="flex flex-col items-center gap-3">
            <InstrumentTile instrumento={partitura.instrumento} />
            <Badge variant="gold">{meta.label}</Badge>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-muted-foreground">
                Partitura
              </div>
              <h1 className="mt-1 font-serif text-4xl leading-tight tracking-tight text-balance">
                {partitura.titulo}
              </h1>
              {partitura.compositor && (
                <p className="mt-2 text-lg text-muted-foreground">
                  {partitura.compositor}
                  {partitura.arreglista &&
                    ` · Arreglo: ${partitura.arreglista}`}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {partitura.tonalidad && (
                <Badge variant="outline">Tonalidad: {partitura.tonalidad}</Badge>
              )}
              {partitura.tempo && (
                <Badge variant="outline">Tempo: {partitura.tempo}</Badge>
              )}
              <Badge variant="secondary">
                {dificultadLabel(partitura.dificultad)}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a href={`/api/partituras/${partitura.id}/download`}>
                <Button variant="gold" size="lg">
                  <Download className="h-4 w-4" />
                  Descargar PDF
                </Button>
              </a>
              {isAdmin && (
                <>
                  <Link href={`/dashboard/partituras/${partitura.id}/editar`}>
                    <Button variant="outline" size="lg">
                      <Pencil className="h-4 w-4" />
                      Editar
                    </Button>
                  </Link>
                  <DeletePartituraButton
                    id={partitura.id}
                    titulo={partitura.titulo}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Visor PDF */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
            <Eye className="h-3.5 w-3.5" />
            Vista previa
          </div>
          <div className="text-xs text-muted-foreground">
            {formatBytes(partitura.tamanio)}
            {partitura.paginas ? ` · ${partitura.paginas} páginas` : ""}
          </div>
        </div>
        <PdfPreview src={previewUrl} title={partitura.titulo} />
      </section>

      {/* Metadatos */}
      <div className="grid gap-6 md:grid-cols-3">
        <InfoCard icon={FileText} label="Archivo">
          <div className="truncate text-sm font-medium">
            {partitura.archivoOriginal}
          </div>
          <div className="text-xs text-muted-foreground">
            {formatBytes(partitura.tamanio)}
            {partitura.paginas ? ` · ${partitura.paginas} páginas` : ""}
          </div>
        </InfoCard>
        <InfoCard icon={User} label="Subido por">
          <div className="text-sm font-medium">
            {partitura.uploadedBy.name}
          </div>
          {isAdmin && (
            <div className="text-xs text-muted-foreground">
              {partitura._count.descargas}{" "}
              {partitura._count.descargas === 1 ? "descarga" : "descargas"}
            </div>
          )}
        </InfoCard>
        <InfoCard icon={CalendarDays} label="Fecha">
          <div className="text-sm font-medium capitalize">
            {format(partitura.createdAt, "d 'de' MMMM yyyy", { locale: es })}
          </div>
          <div className="text-xs text-muted-foreground">
            {format(partitura.createdAt, "HH:mm")}
          </div>
        </InfoCard>
      </div>

      {partitura.descripcion && (
        <Card className="p-8">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
            <Music className="h-3.5 w-3.5" />
            Notas
          </div>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-foreground/90">
            {partitura.descripcion}
          </p>
        </Card>
      )}
    </div>
  );
}

function InfoCard({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-3">{children}</div>
    </Card>
  );
}
