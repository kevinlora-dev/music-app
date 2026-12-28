import Link from "next/link";
import { FileText } from "lucide-react";
import { formatBytes, dificultadLabel } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { InstrumentTile, INSTRUMENT_META } from "@/components/instrument-icon";

type Props = {
  partitura: {
    id: string;
    titulo: string;
    compositor: string | null;
    instrumento: string;
    tonalidad: string | null;
    dificultad: string;
    tamanio: number;
    paginas: number | null;
  };
};

export function PartituraCard({ partitura }: Props) {
  const meta = INSTRUMENT_META[partitura.instrumento] ?? INSTRUMENT_META.OTRO;
  return (
    <Link
      href={`/dashboard/partituras/${partitura.id}`}
      className="group block animate-fade-in"
    >
      <article className="paper relative h-full overflow-hidden rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-gold-300 hover:shadow-lg">
        <div className="flex items-start gap-4">
          <InstrumentTile instrumento={partitura.instrumento} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-serif text-lg leading-tight group-hover:text-gold-700 dark:group-hover:text-gold-300">
              {partitura.titulo}
            </h3>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {partitura.compositor ?? "Compositor desconocido"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge variant="gold">{meta.label}</Badge>
          {partitura.tonalidad && (
            <Badge variant="outline">Tonalidad {partitura.tonalidad}</Badge>
          )}
          <Badge variant="secondary">{dificultadLabel(partitura.dificultad)}</Badge>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" />
            PDF · {formatBytes(partitura.tamanio)}
            {partitura.paginas ? ` · ${partitura.paginas} pág.` : ""}
          </span>
          <span className="font-medium text-gold-700 opacity-0 transition-opacity group-hover:opacity-100 dark:text-gold-300">
            Ver detalle →
          </span>
        </div>
      </article>
    </Link>
  );
}
