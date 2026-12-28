"use client";

import { useEffect, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  src: string;            // URL del endpoint /preview
  title: string;
};

export function PdfPreview({ src, title }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setIsMobile(/iPhone|iPad|iPod|Android/i.test(ua));
  }, []);

  useEffect(() => {
    document.body.style.overflow = fullscreen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullscreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fullscreen) setFullscreen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  // Construye URL con anclas del visor nativo para zoom inicial
  const viewerSrc = `${src}#view=FitH&zoom=${zoom}&toolbar=1&navpanes=0`;

  // Móvil: el visor de PDF dentro de iframe es inconsistente (sobre todo iOS Safari).
  // Mostramos una tarjeta con botón para abrir en pestaña nativa.
  if (isMobile) {
    return (
      <div className="rounded-xl border bg-gradient-to-br from-muted/50 to-muted/20 p-8 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-200">
          <ExternalLink className="h-6 w-6" />
        </div>
        <h3 className="mt-4 font-serif text-lg">Vista previa</h3>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          En el celular se ve mejor con el visor nativo. Toca el botón para
          abrirla.
        </p>
        <a
          href={src}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-block"
        >
          <Button variant="gold">
            <ExternalLink className="h-4 w-4" />
            Ver partitura
          </Button>
        </a>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border bg-card shadow-sm",
        fullscreen && "fixed inset-0 z-50 rounded-none border-0"
      )}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 border-b bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="hidden truncate text-xs font-medium text-muted-foreground sm:inline">
            {title}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom((z) => Math.max(50, z - 25))}
            title="Reducir"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums text-muted-foreground">
            {zoom}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setZoom((z) => Math.min(200, z + 25))}
            title="Aumentar"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <span className="mx-1 h-5 w-px bg-border" />
          <a href={src} target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="icon" title="Abrir en nueva pestaña">
              <ExternalLink className="h-4 w-4" />
            </Button>
          </a>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setFullscreen((v) => !v)}
            title={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          >
            {fullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Visor */}
      <div
        className={cn(
          "relative bg-muted/30",
          fullscreen ? "h-[calc(100vh-3rem)]" : "h-[78vh] min-h-[640px]"
        )}
      >
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Cargando partitura…
          </div>
        )}
        <iframe
          key={zoom}
          src={viewerSrc}
          title={`Vista previa: ${title}`}
          onLoad={() => setLoaded(true)}
          className={cn(
            "h-full w-full transition-opacity",
            loaded ? "opacity-100" : "opacity-0"
          )}
        />
      </div>
    </div>
  );
}
