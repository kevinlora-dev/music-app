import Link from "next/link";
import { getServerSession } from "next-auth";
import { Library, Music, UploadCloud, Users } from "lucide-react";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PartituraCard } from "@/components/partitura-card";
import { PartiturasFilters } from "@/components/partituras-filters";

type Search = { q?: string; instrumento?: string };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const session = await getServerSession(authOptions);
  const isAdmin = session?.user?.role === "ADMIN";

  const where: any = {};
  if (sp.instrumento && sp.instrumento !== "TODOS") {
    where.instrumento = sp.instrumento;
  }
  if (sp.q) {
    where.OR = [
      { titulo: { contains: sp.q } },
      { compositor: { contains: sp.q } },
    ];
  }

  const [partituras, totals] = await Promise.all([
    prisma.partitura.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.$transaction([
      prisma.partitura.count(),
      prisma.partitura.count({ where: { instrumento: "VIOLIN" } }),
      prisma.partitura.count({ where: { instrumento: "GUITARRA" } }),
      prisma.partitura.count({ where: { instrumento: "PIANO" } }),
      prisma.user.count({ where: { active: true } }),
    ]),
  ]);
  const [tTotal, tViolin, tGuitarra, tPiano, tUsers] = totals;

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-stage p-8 text-white sm:p-12">
        <div className="bg-ornament absolute inset-0 opacity-40" />
        <div className="relative z-10 max-w-2xl">
          <div className="text-xs uppercase tracking-[0.3em] text-gold-300">
            Biblioteca · {tTotal} {tTotal === 1 ? "partitura" : "partituras"}
          </div>
          <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
            Buenas {greeting()}, {session?.user.name.split(" ")[0]}.
          </h1>
          <p className="mt-3 max-w-xl text-white/70">
            Aquí encontrarás todas las partituras del ministerio. Filtra por
            instrumento, descarga lo que necesites y prepara el próximo culto.
          </p>
          {isAdmin && (
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/dashboard/partituras/nueva">
                <Button variant="gold" size="lg">
                  <UploadCloud className="h-4 w-4" />
                  Subir partitura
                </Button>
              </Link>
              <Link href="/dashboard/usuarios">
                <Button
                  variant="outline"
                  size="lg"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Users className="h-4 w-4" />
                  Ver accesos
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Total" value={tTotal} icon={Library} />
        <Stat label="Violín" value={tViolin} icon={Music} />
        <Stat label="Guitarra" value={tGuitarra} icon={Music} />
        <Stat label="Piano" value={tPiano} icon={Music} />
      </section>

      {/* Filters */}
      <section>
        <PartiturasFilters />
      </section>

      {/* Grid */}
      <section>
        {partituras.length === 0 ? (
          <EmptyState
            icon={Library}
            title={sp.q || sp.instrumento ? "No hay resultados" : "Aún no hay partituras"}
            description={
              isAdmin
                ? "Sube la primera partitura para que el equipo pueda descargarla."
                : "El administrador aún no ha subido partituras. Vuelve pronto."
            }
            action={
              isAdmin && (
                <Link href="/dashboard/partituras/nueva">
                  <Button variant="gold">
                    <UploadCloud className="h-4 w-4" />
                    Subir partitura
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {partituras.map((p) => (
              <PartituraCard key={p.id} partitura={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-2 font-serif text-3xl tracking-tight">{value}</div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "días";
  if (h < 19) return "tardes";
  return "noches";
}
