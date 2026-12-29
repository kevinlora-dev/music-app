"use client";

import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { libraryRequest, type Score } from "@/lib/supabase";
import { scoreInstruments } from "@/lib/instruments";
import { InstrumentSelector } from "@/components/instrument-selector";
import { toast } from "sonner";
import {
  FileText,
  Loader2,
  RefreshCw,
  Save,
  UploadCloud,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { DIFICULTADES, formatBytes } from "@/lib/utils";

export function ScoreForm({ initial }: { initial?: Score }) {
  const navigate = useNavigate();
  const isEdit = !!initial;
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [instruments, setInstruments] = useState<string[]>(initial ? scoreInstruments(initial) : ["PIANO"]);

  function handleFile(f: File | null | undefined) {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith(".pdf") && !f.type.includes("pdf")) {
      toast.error("Solo se aceptan archivos PDF");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("El archivo supera los 10 MB");
      return;
    }
    setFile(f);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (instruments.length === 0) {
      toast.error("Selecciona al menos un instrumento");
      return;
    }
    if (!isEdit && !file) {
      toast.error("Adjunta un archivo PDF");
      return;
    }
    const fd = new FormData(e.currentTarget);
    if (file) fd.set("archivo", file);
    else fd.delete("archivo");

    setLoading(true);
    try {
      if (isEdit) fd.set("id", initial!.id);
      await libraryRequest(fd, isEdit ? "PATCH" : "POST");
      toast.success(isEdit ? "Partitura actualizada" : "Partitura subida con éxito");
      if (isEdit) {
        navigate(`/dashboard/partituras/${initial!.id}`);
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Error al guardar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-4xl space-y-6">
      <header><p className="text-xs uppercase tracking-widest text-gold-700 dark:text-gold-300">Administración</p><h1 className="mt-2 font-serif text-4xl">{isEdit ? "Editar partitura" : "Subir partitura"}</h1><p className="mt-2 text-sm text-muted-foreground">Completa los datos de la canción y adjunta el PDF. Máximo 10 MB por archivo.</p></header>
      {/* Dropzone / archivo actual */}
      <Card className="p-6">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <Label className="text-base">Archivo PDF</Label>
            <p className="mt-1 text-xs text-muted-foreground">
              {isEdit
                ? "Deja vacío para conservar el archivo actual, o sube uno nuevo para reemplazarlo."
                : "Arrastra el archivo o haz clic para seleccionarlo."}
            </p>
          </div>
        </div>

        {/* Archivo actual (solo en edición y si no se eligió uno nuevo) */}
        {isEdit && !file && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border bg-muted/30 p-4">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">
                {initial!.archivoOriginal}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatBytes(initial!.tamanio)} · archivo actual
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => fileRef.current?.click()}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reemplazar
            </Button>
          </div>
        )}

        {/* Dropzone (crear, o edit cuando no hay archivo nuevo elegido) */}
        {!isEdit && !file && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={`mt-4 flex w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 transition-all ${
              dragOver
                ? "border-gold-400 bg-gold-50/60 dark:bg-gold-900/10"
                : "border-border hover:border-gold-300 hover:bg-muted/30"
            }`}
          >
            <div className="grid h-12 w-12 place-items-center rounded-full bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-200">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div className="text-center">
              <div className="font-medium">Selecciona un archivo PDF</div>
              <div className="mt-1 text-xs text-muted-foreground">
                o arrástralo aquí · máx. 10 MB
              </div>
            </div>
          </button>
        )}

        {/* Archivo nuevo elegido (en cualquier modo) */}
        {file && (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-gold-300 bg-gold-50/60 p-4 dark:border-gold-700 dark:bg-gold-900/10">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{file.name}</div>
              <div className="text-xs text-muted-foreground">
                {formatBytes(file.size)}
                {isEdit && " · reemplazará al archivo actual"}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={() => setFile(null)}
              title="Quitar"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {handleFile(e.target.files?.[0]); e.target.value = "";}}
        />
      </Card>

      {/* Metadata */}
      <Card className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Título" required>
            <Input
              name="titulo"
              required
              maxLength={200}
              defaultValue={initial?.titulo ?? ""}
              placeholder="Cordero de Dios"
            />
          </Field>
          <InstrumentSelector value={instruments} onChange={setInstruments} />
          <Field label="Número de himno">
            <Input name="numeroHimno" maxLength={20} defaultValue={initial?.numeroHimno ?? ""} placeholder="Ej. 34 (opcional)" />
          </Field>
          <Field label="Compás">
            <Input name="compas" maxLength={20} defaultValue={initial?.compas ?? ""} placeholder="Ej. 4/4" />
          </Field>
          <Field label="Compositor">
            <Input
              name="compositor"
              maxLength={200}
              defaultValue={initial?.compositor ?? ""}
              placeholder="J. S. Bach"
            />
          </Field>
          <Field label="Arreglista">
            <Input
              name="arreglista"
              maxLength={200}
              defaultValue={initial?.arreglista ?? ""}
            />
          </Field>
          <Field label="Tonalidad">
            <Input
              name="tonalidad"
              maxLength={20}
              defaultValue={initial?.tonalidad ?? ""}
              placeholder="Re mayor"
            />
          </Field>
          <Field label="Tempo">
            <Input
              name="tempo"
              maxLength={50}
              defaultValue={initial?.tempo ?? ""}
              placeholder="Andante · ♩=72"
            />
          </Field>
          <Field label="Dificultad">
            <Select
              name="dificultad"
              defaultValue={initial?.dificultad ?? "INTERMEDIO"}
            >
              {DIFICULTADES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Páginas">
            <Input
              name="paginas"
              type="number"
              min={1}
              max={500}
              defaultValue={initial?.paginas ?? ""}
              placeholder="4"
            />
          </Field>
        </div>

        <Field label="Notas">
          <Textarea
            name="descripcion"
            rows={3}
            maxLength={2000}
            defaultValue={initial?.descripcion ?? ""}
            placeholder="Indicaciones de interpretación, ocasión, etc."
          />
        </Field>
      </Card>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            navigate(
              isEdit ? `/dashboard/partituras/${initial!.id}` : "/dashboard"
            )
          }
        >
          Cancelar
        </Button>
        <Button type="submit" variant="gold" size="lg" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Guardando…
            </>
          ) : isEdit ? (
            <>
              <Save className="h-4 w-4" />
              Guardar cambios
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4" />
              Publicar partitura
            </>
          )}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">
        {label}
        {required && <span className="ml-0.5 text-gold-600">*</span>}
      </span>
      {children}
    </label>
  );
}
